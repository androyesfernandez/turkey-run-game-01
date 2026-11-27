// Gobble Dash — screenshot staging behind ?shot=cover|title|kitchen|escaped.
// Each scene plays the real rules forward from a fresh seeded world with a
// simple autopilot (jump the hazard ahead, sprint when the farmer closes
// in), then nudges the frame so the hero is whole and the HUD is honest:
// every staged distance satisfies score >= distance, because the score is
// floor(distance) + pickups + bonuses by construction.

import { PX_PER_M } from './config.js';
import {
  endGame, resetWorld, setBanner, stepWorld, teleportWorld,
} from './world.js';
import {
  SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE,
} from './render.js';

const STEP = 1 / 60;

// The autopilot: jump when a hazard is close ahead, duck a knife at head
// height, sprint when the farmer is within 4 m, never hide (hiding would
// freeze the run and hide the hero).
function autopilot(w) {
  const t = w.turkey;
  const twx = w.distance * PX_PER_M;
  let wantJump = false;
  let wantDuck = false;
  for (const o of w.obstacles) {
    const ahead = o.wx - twx;
    if (ahead > 40 && ahead < 250 && t.onGround) wantJump = true;
    if (ahead > 40 && ahead < 150 && !t.onGround && t.airJumps < 1) wantJump = true;
  }
  for (const k of w.knives) {
    const ahead = k.wx - twx;
    if (ahead > 0 && ahead < 200 && t.onGround) wantDuck = true;
  }
  const sprint = w.farmer.gap < 4 && w.stamina > 20;
  return { jump: wantJump, duck: wantDuck, sprint };
}

function pilotInput(pilot) {
  return {
    isHeld: (code) => (code === 'ShiftLeft' && pilot.sprint)
      || (code === 'ArrowDown' && pilot.duck)
      || (code === 'KeyS' && pilot.duck),
    wasPressed: (code) => (code === 'Space' && pilot.jump)
      || (code === 'ArrowUp' && pilot.jump),
  };
}

function playForward(w, seconds, sound) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (w.screen !== 'playing') break;
    stepWorld(w, STEP, pilotInput(autopilot(w)), sound);
  }
}

function idleInput() {
  return { isHeld: () => false, wasPressed: () => false };
}

function ensureFraming(w, kind) {
  const t = w.turkey;
  const twx = w.distance * PX_PER_M;
  t.hidden = false;
  t.hideProgress = 0;
  // The turkey is always mid-run, fully visible, never behind a haystack.
  t.jumpH = 0;
  t.vy = 0;
  t.onGround = true;
  t.invuln = 0;
  // No haystack overlapping the turkey's screen position.
  w.haystacks = w.haystacks.filter((h) => {
    const sx = 300 + (h.wx - twx);
    return sx < 40 || sx > 560;
  });
  if (kind === 'cover') {
    // One fence ahead to jump, one corn in frame, farmer close with "!".
    w.obstacles = w.obstacles.filter((o) => o.kind !== 'fence');
    w.obstacles.push({ kind: 'fence', wx: twx + 380, w: 80, h: 62 });
    w.pickups = w.pickups.filter((p) => p.kind !== 'corn');
    w.pickups.push({ kind: 'corn', wx: twx + 560, y: 0, taken: false });
    w.farmer.gap = 2.6;
    w.farmer.mode = 'chase';
    w.farmer.alert = '!';
    w.stamina = 68;
  }
  if (kind === 'kitchen') {
    // Farmer fully in frame (gap 3 m puts him at x = 216), oven glowing
    // ahead, knife mid-flight with its warning label and banner.
    w.farmer.gap = 3.0;
    w.farmer.mode = 'chase';
    w.farmer.alert = '!';
    w.obstacles = w.obstacles.filter((o) => o.kind !== 'oven');
    w.obstacles.push({ kind: 'oven', wx: twx + 330, w: 124, h: 108 });
    w.knives = [{ wx: twx + 190, y: 522, vx: -190, warned: true }];
    w.stamina = 62;
    setBanner(w, '⚠ THE CARVING KNIFE! JUMP OR DODGE!', 'Duck with S or jump clean over it.', 99);
  }
}

// Set `world` to the named scene and return the screen to draw and the best
// distance to show. Only runs when ?shot= is present; normal play never
// calls this.
export function stageShot(name, world, sound) {
  const seed = world.seed;
  resetWorld(world, seed, true);
  world.best = 1240;
  if (name === 'title') {
    world.screen = 'title';
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'escaped') {
    // Play a short real run first so the world is alive, then set the
    // escape: distance at the gate, score = distance + bonuses, NEW BEST.
    world.screen = 'playing';
    world.best = 1800;
    playForward(world, 6, sound);
    teleportWorld(world, 1800);
    world.bonusPoints = 672;
    world.screen = 'escaped';
    world.overReason = 'escaped';
    world.newBest = true;
    world.best = 2472;
    world.status = 'Escaped. Score 2472. Best 2472.';
    return { screen: SCREEN_ESCAPED, best: 2472 };
  }
  if (name === 'caught') {
    // A careless run: the pilot never jumps, so the farmer catches the
    // turkey. Used only for verification, not shipped as a screenshot.
    world.screen = 'playing';
    const steps = Math.floor(240 / STEP);
    for (let i = 0; i < steps; i += 1) {
      if (world.screen !== 'playing') break;
      stepWorld(world, STEP, idleInput(), sound);
    }
    if (world.screen === 'playing') {
      world.lives = 0;
      endGame(world, 'caught', sound);
    }
    return { screen: SCREEN_CAUGHT, best: world.best };
  }
  if (name === 'kitchen') {
    // Start at 1240 m with the score set to the distance FIRST, then play
    // forward — pickups only add to it, so score >= distance always holds.
    world.screen = 'playing';
    teleportWorld(world, 1240);
    world.bonusPoints = 0;
    playForward(world, 4.5, sound);
    ensureFraming(world, 'kitchen');
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  // Cover: a busy mid-chase frame in the farmyard.
  world.screen = 'playing';
  playForward(world, 21, sound);
  ensureFraming(world, 'cover');
  return { screen: SCREEN_PLAY, best: 1240 };
}
