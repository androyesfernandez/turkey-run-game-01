// Gobble Dash — the world: run state, spawning, collisions, scoring and
// the farmer interaction. Distance is metres, the world scrolls in pixels,
// and the score is always floor(distance) + bonus points, so a staged HUD
// can never show a score below its distance.

import {
  CORN_POINTS, FARMER_START_GAP, GATE_M, GROUND_Y, HIDE_BONUS, HIDE_HOLD_SECONDS,
  LIVES_START, PX_PER_M, PUMPKIN_POINTS, RUN_SPEED, SPRINT_SPEED, STAGE_BONUS,
  STAGE_ENDS, STAMINA_DRAIN, STAMINA_MAX, STAMINA_REGEN,
} from './config.js';
import { createRng } from './rng.js';
import { createTurkey, turkeyBottomY, turkeyHeight, turkeyWorldX, updateTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { makeScenery } from './farmyard.js';
import { createParticles } from './particles.js';

export const EVENT_NONE = 0;
export const EVENT_OVER = 1;

export function worldScore(w) {
  return Math.floor(w.distance) + w.bonusPoints;
}

export function stageOf(distance) {
  if (distance >= STAGE_ENDS[1]) return 2;
  if (distance >= STAGE_ENDS[0]) return 1;
  return 0;
}

export function createWorld(seed) {
  const world = {
    seed: seed || 7,
    rng: createRng(seed || 7),
    scenery: null,
    particles: createParticles(),
    screen: 'title',
    time: 0,
    distance: 0,
    bonusPoints: 0,
    lives: LIVES_START,
    best: 0,
    newBest: false,
    stamina: STAMINA_MAX,
    sprinting: false,
    stage: 0,
    banner: null,
    bannerT: 0,
    shake: 0,
    flash: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: [],
    pickups: [],
    haystacks: [],
    knives: [],
    spawnAt: 60,
    knifeTimer: 6,
    hiddenTimer: 0,
    overReason: null,
    status: 'Title. Press Enter to run.',
  };
  world.scenery = makeScenery(world.rng);
  return world;
}

export function resetWorld(w, seed, keepBest) {
  const best = keepBest ? w.best : 0;
  const fresh = createWorld(seed || 7);
  fresh.best = best;
  Object.keys(fresh).forEach((k) => { w[k] = fresh[k]; });
  w.screen = 'title';
}

export function setBanner(w, text, sub, dur) {
  w.banner = { text, sub: sub || '' };
  w.bannerT = dur || 2.2;
}

// Move the run to a distance without playing: clears entities, re-seeds the
// spawner just ahead, and sets the stage. Used by screenshot staging.
export function teleportWorld(w, distanceM) {
  w.distance = distanceM;
  w.stage = stageOf(distanceM);
  w.obstacles = [];
  w.pickups = [];
  w.haystacks = [];
  w.knives = [];
  w.spawnAt = distanceM + 24;
  w.knifeTimer = 4;
  w.turkey.hidden = false;
  w.turkey.hideProgress = 0;
  w.turkey.jumpH = 0;
  w.turkey.vy = 0;
  w.turkey.onGround = true;
  w.turkey.invuln = 0;
}

function spawnPattern(w) {
  const at = w.spawnAt;
  const stage = w.stage;
  const r = w.rng;
  const wx = at * PX_PER_M;
  const roll = r.next();
  if (stage === 0) {
    if (roll < 0.45) {
      w.obstacles.push({ kind: 'fence', wx, w: 80, h: 62 });
      if (r.chance(0.5)) w.pickups.push({ kind: 'corn', wx: wx + 130, y: 0, taken: false });
    } else if (roll < 0.65) {
      w.obstacles.push({ kind: 'bale', wx, w: 56, h: 54 });
      w.pickups.push({ kind: 'corn', wx: wx + 40, y: 92, taken: false });
    } else if (roll < 0.85) {
      w.haystacks.push({ wx, w: 116 });
      w.pickups.push({ kind: 'corn', wx: wx + 150, y: 0, taken: false });
    } else {
      w.pickups.push({ kind: 'corn', wx, y: 0, taken: false });
      w.pickups.push({ kind: 'corn', wx: wx + 60, y: 0, taken: false });
      w.pickups.push({ kind: 'corn', wx: wx + 120, y: 92, taken: false });
    }
  } else if (stage === 1) {
    if (roll < 0.3) {
      w.obstacles.push({ kind: 'fence', wx, w: 80, h: 62 });
      w.obstacles.push({ kind: 'bale', wx: wx + 150, w: 56, h: 54 });
      w.pickups.push({ kind: 'pumpkin', wx: wx + 75, y: 92, taken: false });
    } else if (roll < 0.55) {
      w.obstacles.push({ kind: 'rolling', wx: wx + 260, w: 54, h: 54, vx: -130 });
      w.pickups.push({ kind: 'corn', wx: wx + 60, y: 0, taken: false });
    } else if (roll < 0.75) {
      w.haystacks.push({ wx, w: 116 });
      w.obstacles.push({ kind: 'bale', wx: wx + 190, w: 56, h: 54 });
    } else {
      w.pickups.push({ kind: 'pumpkin', wx, y: 0, taken: false });
      w.pickups.push({ kind: 'corn', wx: wx + 90, y: 92, taken: false });
    }
  } else {
    if (roll < 0.35) {
      w.obstacles.push({ kind: 'oven', wx, w: 124, h: 108 });
      w.pickups.push({ kind: 'corn', wx: wx + 170, y: 92, taken: false });
    } else if (roll < 0.55) {
      w.obstacles.push({ kind: 'fence', wx, w: 80, h: 62 });
      w.pickups.push({ kind: 'pumpkin', wx: wx + 110, y: 0, taken: false });
    } else if (roll < 0.75) {
      w.obstacles.push({ kind: 'bale', wx, w: 56, h: 54 });
      w.obstacles.push({ kind: 'bale', wx: wx + 130, w: 56, h: 54 });
      w.pickups.push({ kind: 'corn', wx: wx + 65, y: 92, taken: false });
    } else {
      w.haystacks.push({ wx, w: 116 });
      w.pickups.push({ kind: 'pumpkin', wx: wx + 150, y: 0, taken: false });
    }
  }
  w.spawnAt = at + r.range(72, 128);
}

function applyHit(w, sound, cause) {
  const t = w.turkey;
  if (t.invuln > 0 || w.screen !== 'playing') return;
  w.lives -= 1;
  t.invuln = 1.6;
  w.flash = 0.35;
  w.shake = 10;
  w.farmer.gap = Math.max(2.0, w.farmer.gap - 2.5);
  w.particles.feathers(t.x, turkeyBottomY(t) - 30, 12);
  if (sound) sound.hit();
  if (w.lives <= 0) {
    endGame(w, 'caught', sound);
  } else {
    setBanner(w, 'OUCH! ' + cause, w.lives + (w.lives === 1 ? ' life left — RUN!' : ' lives left'), 1.4);
    w.status = 'Hit. ' + w.lives + ' lives left.';
  }
}

export function endGame(w, reason, sound) {
  w.screen = reason === 'escaped' ? 'escaped' : 'caught';
  w.overReason = reason;
  const score = worldScore(w);
  w.newBest = score > w.best;
  if (w.newBest) w.best = score;
  if (sound) {
    if (reason === 'escaped') sound.escaped();
    else sound.caught();
  }
  w.status = reason === 'escaped'
    ? 'Escaped. Score ' + score + '. Best ' + w.best + '.'
    : 'Caught. Score ' + score + '. Best ' + w.best + '.';
}

export function startRun(w, sound) {
  resetWorld(w, w.seed, true);
  w.screen = 'playing';
  w.status = 'Playing. 3 lives. Jump the fences, sprint with Shift, hide with H.';
  setBanner(w, 'RUN, GOBBLE, RUN!', 'Stage 1 · The Farmyard — reach the woods gate!', 2.4);
  if (sound) sound.gobble();
}

export function stepWorld(w, dt, input, sound) {
  if (w.screen !== 'playing') return EVENT_NONE;
  w.time += dt;
  const t = w.turkey;
  const p = w.particles;

  if (w.bannerT > 0) w.bannerT -= dt;
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 26);
  if (w.flash > 0) w.flash -= dt;

  // Sprint drains stamina, resting restores it.
  const wantSprint = (input.isHeld('ShiftLeft') || input.isHeld('ShiftRight')) && w.stamina > 1 && !t.hidden;
  w.sprinting = wantSprint;
  if (wantSprint) w.stamina = Math.max(0, w.stamina - STAMINA_DRAIN * dt);
  else w.stamina = Math.min(STAMINA_MAX, w.stamina + STAMINA_REGEN * dt);

  // Hiding: hold H beside a haystack to vanish into it. While hidden the
  // turkey waits, the farmer searches, and the gap grows.
  const nearHay = w.haystacks.some((h) => Math.abs(h.wx - turkeyWorldX(w.distance, PX_PER_M)) < 130);
  if (!t.hidden && nearHay && input.isHeld('KeyH') && t.onGround) {
    t.hideProgress += dt / HIDE_HOLD_SECONDS;
    if (t.hideProgress >= 1) {
      t.hidden = true;
      t.hideProgress = 0;
      w.hiddenTimer = 0;
      w.bonusPoints += HIDE_BONUS;
      setBanner(w, 'HIDDEN IN THE HAY!', 'The farmer lost your trail. +' + HIDE_BONUS, 1.8);
      if (sound) sound.hide();
    }
  } else if (!t.hidden) {
    t.hideProgress = 0;
  }
  if (t.hidden) {
    w.hiddenTimer += dt;
    if (w.hiddenTimer > 2.4 || input.wasPressed('Space') || input.wasPressed('ArrowUp')) {
      t.hidden = false;
      w.hiddenTimer = 0;
      setBanner(w, 'BACK ON THE RUN!', '', 1.2);
    }
  }

  // Advance the run unless hidden.
  if (!t.hidden) {
    const speed = w.sprinting ? SPRINT_SPEED : RUN_SPEED;
    w.distance += (speed * dt) / PX_PER_M;
    if (w.distance >= GATE_M) {
      w.distance = GATE_M;
      w.bonusPoints += 0;
      endGame(w, 'escaped', sound);
      return EVENT_OVER;
    }
    const ns = stageOf(w.distance);
    if (ns !== w.stage) {
      w.stage = ns;
      w.bonusPoints += STAGE_BONUS;
      const names = ['THE BARNYARD', 'THE KITCHEN'];
      setBanner(w, 'STAGE ' + (ns + 1) + ' — ' + names[ns - 1] + '!', 'It gets hotter from here. +' + STAGE_BONUS, 2.4);
      if (sound) sound.stageClear();
    }
  }

  // Spawn ahead of the turkey.
  while (w.spawnAt < w.distance + 110) spawnPattern(w);

  // Kitchen knives: telegraphed sweeps at head height.
  if (w.stage === 2) {
    w.knifeTimer -= dt;
    if (w.knifeTimer <= 0) {
      w.knifeTimer = 4.2 + w.rng.range(0, 1.6);
      const wx = turkeyWorldX(w.distance, PX_PER_M) + 520;
      w.knives.push({ wx, y: GROUND_Y - 78, vx: -190, warned: false });
      if (sound) sound.knife();
      if (!w.knives.some((k) => k.warned)) {
        setBanner(w, '⚠ THE CARVING KNIFE! JUMP OR DODGE!', 'Duck with S or jump clean over it.', 2.0);
        w.knives[w.knives.length - 1].warned = true;
      }
    }
  }

  // Turkey physics.
  const jumpResult = updateTurkey(t, dt, input, !t.hidden);
  if (jumpResult === 'jump' && sound) sound.jump();
  if (jumpResult === 'double' && sound) sound.doubleJump();
  if (jumpResult === 'land') p.puff(t.x, GROUND_Y);
  if (t.onGround && !t.hidden && Math.floor(w.time * 12) !== Math.floor((w.time - dt) * 12)) {
    p.dust(t.x - 20, GROUND_Y - 2);
  }

  // Ambient leaves.
  w.scenery.leafTimer -= dt;
  if (w.scenery.leafTimer <= 0) {
    w.scenery.leafTimer = 0.5;
    p.leaves(1300, 60 + Math.random() * 200);
  }

  const twx = turkeyWorldX(w.distance, PX_PER_M);
  const tBottom = turkeyBottomY(t);
  const tH = turkeyHeight(t);
  const tTop = tBottom - tH;

  // Obstacles: rolling bales drift toward the turkey; collisions cost a life.
  for (const o of w.obstacles) {
    if (o.kind === 'rolling') o.wx += o.vx * dt;
    const dx = Math.abs(o.wx - twx);
    const overlapX = dx < o.w / 2 + 24;
    const oTop = GROUND_Y - o.h;
    if (overlapX && tBottom > oTop + 6 && !t.hidden && t.invuln <= 0) {
      const cause = o.kind === 'oven' ? 'THE OVEN GOT YOU!' : o.kind === 'rolling' ? 'ROLLED OVER!' : 'TRIPPED ON THE ' + o.kind.toUpperCase() + '!';
      applyHit(w, sound, cause);
      if (w.screen !== 'playing') return EVENT_OVER;
    }
  }

  // Knives: duck under or jump clean over; anything else costs a life.
  for (const k of w.knives) {
    k.wx += k.vx * dt;
    const dx = Math.abs(k.wx - twx);
    if (dx < 52 && !t.hidden && t.invuln <= 0) {
      const knifeTop = k.y - 12;
      const knifeBottom = k.y + 12;
      const bodyHits = knifeBottom > tTop && knifeTop < tBottom;
      if (bodyHits) {
        applyHit(w, sound, 'THE CARVING KNIFE GOT YOU!');
        if (w.screen !== 'playing') return EVENT_OVER;
      }
    }
  }

  // Pickups.
  for (const pk of w.pickups) {
    if (pk.taken) continue;
    const dx = Math.abs(pk.wx - twx);
    const py = GROUND_Y - pk.y - 20;
    if (dx < 46 && Math.abs(py - (tBottom - tH / 2)) < 52) {
      pk.taken = true;
      const pts = pk.kind === 'pumpkin' ? PUMPKIN_POINTS : CORN_POINTS;
      w.bonusPoints += pts;
      p.sparkle(pk.wx - twx + t.x, py);
      if (sound) {
        if (pk.kind === 'pumpkin') sound.pumpkin();
        else sound.pickup();
      }
    }
  }

  // The farmer: chase, search, lunge, stagger.
  const farmerEvent = updateFarmer(w.farmer, dt, w);
  if (farmerEvent === 'lunge' && sound) sound.lunge();
  if (farmerEvent === 'miss') {
    setBanner(w, 'CLOSE ONE! HE MISSED!', 'Keep running — he is winded.', 1.2);
    if (sound) sound.nearMiss();
  }
  if (farmerEvent === 'hit') {
    applyHit(w, sound, 'CAUGHT BY THE FARMER!');
    if (w.screen !== 'playing') return EVENT_OVER;
  }

  // Prune anything far behind.
  const cutoff = twx - 400;
  w.obstacles = w.obstacles.filter((o) => o.wx > cutoff);
  w.pickups = w.pickups.filter((pk) => !pk.taken && pk.wx > cutoff);
  w.haystacks = w.haystacks.filter((h) => h.wx > cutoff);
  w.knives = w.knives.filter((k) => k.wx > cutoff);

  p.update(dt);
  return EVENT_NONE;
}
