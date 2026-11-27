// Gobble Dash — the turkey: state, physics and drawing.
// The hero is a profile turkey: brown body, fanned tail, white head, red
// wattle and snood, with a squash-and-stretch run cycle. Jump physics are
// deliberately forgiving (0.9 s airtime plus a double jump) — the farmer,
// not the fences, is the threat.

import {
  GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_AIR_JUMPS, TURKEY_X,
} from './config.js';

export const TURKEY_W = 64;
export const TURKEY_H = 66;

export function createTurkey() {
  return {
    x: TURKEY_X,
    jumpH: 0,
    vy: 0,
    airJumps: 0,
    onGround: true,
    runPhase: 0,
    squash: 0,
    ducking: false,
    hidden: false,
    hideProgress: 0,
    invuln: 0,
    facing: 1,
  };
}

// World x of the turkey's centre, in pixels, from the run distance.
export function turkeyWorldX(distance, pxPerM) {
  return distance * pxPerM;
}

export function turkeyHeight(t) {
  return t.ducking ? TURKEY_H * 0.55 : TURKEY_H;
}

export function turkeyBottomY(t) {
  return GROUND_Y - t.jumpH;
}

export function updateTurkey(t, dt, input, canJump) {
  t.runPhase += dt * (t.onGround ? 11 : 4);
  if (t.squash > 0) t.squash -= dt * 3;
  if (t.invuln > 0) t.invuln -= dt;
  t.ducking = t.onGround && (input.isHeld('ArrowDown') || input.isHeld('KeyS'));

  if (canJump && input.wasPressed('Space') || canJump && input.wasPressed('ArrowUp') || canJump && input.wasPressed('KeyW')) {
    if (t.onGround) {
      t.vy = JUMP_VELOCITY;
      t.onGround = false;
      t.airJumps = 0;
      t.squash = -0.18;
      return 'jump';
    }
    if (t.airJumps < MAX_AIR_JUMPS) {
      t.airJumps += 1;
      t.vy = JUMP_VELOCITY * 0.92;
      t.squash = -0.12;
      return 'double';
    }
  }
  if (!t.onGround) {
    t.vy -= GRAVITY * dt;
    t.jumpH += t.vy * dt;
    if (t.jumpH <= 0) {
      t.jumpH = 0;
      t.vy = 0;
      t.onGround = true;
      t.squash = 0.22;
      return 'land';
    }
  }
  return null;
}

export function drawTurkey(ctx, t, time) {
  const bottom = turkeyBottomY(t);
  const h = turkeyHeight(t);
  const w = TURKEY_W;
  const cx = t.x;
  const bob = t.onGround ? Math.sin(t.runPhase) * 2 : 0;
  const stretch = 1 + t.squash;
  const squashX = 1 - t.squash * 0.6;

  ctx.save();
  ctx.translate(cx, bottom + bob);
  ctx.scale(squashX, stretch);
  if (t.invuln > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  const legSwing = t.onGround ? Math.sin(t.runPhase) * 10 : 6;
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Fanned tail feathers.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-w / 2 + 4, -h + 26);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.fillStyle = i === 0 ? '#8a5a2b' : '#6b4423';
    ctx.beginPath();
    ctx.ellipse(-14, -16, 7, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.arc(-14, -34, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, -h / 2 - 4, w / 2, h / 2 - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(2, -h / 2 - 2, w / 2 - 8, h / 2 - 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  const wingFlap = t.onGround ? Math.sin(t.runPhase) * 3 : -8;
  ctx.fillStyle = '#5d3a1c';
  ctx.beginPath();
  ctx.ellipse(-2, -h / 2 + wingFlap, 20, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head (white head, red wattle, orange beak, blue snood).
  ctx.fillStyle = '#f4ede0';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 2, -h + 6, 9, 16, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w / 2 + 8, -h - 6, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d93a2b';
  ctx.beginPath();
  ctx.ellipse(w / 2 + 10, -h + 6, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a6fd8';
  ctx.beginPath();
  ctx.ellipse(w / 2 + 12, -h - 12, 2.5, 6, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(w / 2 + 16, -h - 8);
  ctx.lineTo(w / 2 + 28, -h - 4);
  ctx.lineTo(w / 2 + 16, -h - 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(w / 2 + 11, -h - 9, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
