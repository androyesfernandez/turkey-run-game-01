// Gobble Dash — game entrypoint (game/src/main.js).
//
// Wires the modules together: a seeded world, keyboard/pointer input, the
// synthesised sound bank, and the renderer, driven by one animation frame
// loop. Two modes, picked by the URL:
//
//   - Normal play (no query): title screen → Enter/click starts a run →
//     caught or escaped end screen → Enter/click runs again. P pauses,
//     M mutes, and hiding the tab pauses the run.
//   - Staged shots (?shot=cover|title|kitchen|escaped[&seed=N]): the shot
//     stager plays the real rules forward from a seeded world, this file
//     draws exactly one frame of it and raises window.__shotReady so a
//     screenshot tool knows the frame is final. No loop runs in this mode,
//     so the staged frame cannot drift after it is drawn.

import { VIEW_H, VIEW_W } from "./config.js";
import { createWorld, startRun, stepWorld } from "./world.js";
import {
  render,
  SCREEN_CAUGHT,
  SCREEN_ESCAPED,
  SCREEN_PAUSE,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from "./render.js";
import { createInput } from "./input.js";
import { createSoundBank } from "./audio.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const statusLine = document.getElementById("status");
const params = new URLSearchParams(window.location.search);
const shotName = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") || "", 10);

// A staged shot always uses its seed (7 when none is given) so the frame
// is reproducible; a normal run rolls a fresh seed each page load.
const seed = Number.isFinite(seedParam)
  ? seedParam
  : shotName
    ? 7
    : Math.floor(Math.random() * 1000000);

const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const world = createWorld(seed);
const sound = createSoundBank();
const input = createInput(canvas, () => sound.unlock());

let lastStatus = "";
function announce() {
  if (world.status !== lastStatus) {
    lastStatus = world.status;
    statusLine.textContent = world.status;
  }
}

function drawFrame() {
  render(ctx, world);
  announce();
}

// Staged screenshot mode: one frame, then signal readiness.
if (shotName) {
  const known = ["cover", "title", "kitchen", "escaped", "caught"];
  stageShot(known.includes(shotName) ? shotName : "title", world, sound);
  drawFrame();
  window.__shotReady = true;
} else {
  // Normal play: the frame loop. dt is clamped so a hidden tab or a
  // slow frame never teleports the turkey through a fence.
  let last = performance.now();
  let frames = 0;

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    frames += 1;

    if (input.wasPressed("KeyM")) sound.toggleMute();

    if (world.screen === SCREEN_TITLE) {
      if (input.wasPressed("Enter") || input.wasPressed("Space") || input.takeClick()) {
        startRun(world, sound);
      }
    } else if (world.screen === SCREEN_PLAY) {
      if (input.wasPressed("KeyP")) {
        world.screen = SCREEN_PAUSE;
      } else {
        stepWorld(world, dt, input, sound);
      }
    } else if (world.screen === SCREEN_PAUSE) {
      if (input.wasPressed("KeyP") || input.takeClick()) {
        world.screen = SCREEN_PLAY;
      }
    } else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) {
      if (input.wasPressed("Enter") || input.wasPressed("Space") || input.takeClick()) {
        startRun(world, sound);
      }
    }

    drawFrame();
    input.endFrame();
    if (frames === 1) window.__shotReady = true;
    requestAnimationFrame(frame);
  }

  // Pausing when the tab hides keeps the farmer from catching a turkey
  // whose player looked away.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && world.screen === SCREEN_PLAY) {
      world.screen = SCREEN_PAUSE;
    }
  });

  requestAnimationFrame(frame);
}
