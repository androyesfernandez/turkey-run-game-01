// Gobble Dash — the farmer: chase / search / lunge / stagger AI and drawing.
// He runs behind the turkey, closes the gap while it dawdles, searches when
// it hides in a haystack, and lunges when he gets close: a "!" then "!!"
// telegraph, then a grab. A lunge at an airborne turkey misses — "CLOSE ONE!
// HE MISSED!" — and leaves him staggered and further behind.

import {
  FARMER_CLOSE_RATE, FARMER_GRAB_GAP, FARMER_LUNGE_GAP, FARMER_SEARCH_PUSH,
  FARMER_SPRINT_PUSH, FARMER_START_GAP, GROUND_Y, TURKEY_X,
} from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    mode: 'chase',
    modeTimer: 0,
    alert: '',
    runPhase: 0,
    stagger: 0,
  };
}

export function farmerScreenX(f) {
  return TURKEY_X - f.gap * 28;
}

// Returns 'hit' | 'miss' | 'lunge' | null. The world applies hits and
// near-miss banners; this file only decides the farmer's behaviour.
export function updateFarmer(f, dt, world) {
  const t = world.turkey;
  f.runPhase += dt * 12;
  if (f.stagger > 0) f.stagger -= dt;

  if (f.mode === 'stagger') {
    f.modeTimer -= dt;
    f.gap = Math.min(14, f.gap + 3.5 * dt);
    if (f.modeTimer <= 0) {
      f.mode = 'chase';
      f.alert = '';
    }
    return null;
  }

  if (t.hidden) {
    f.mode = 'search';
    f.alert = '?';
    f.gap = Math.min(14, f.gap + FARMER_SEARCH_PUSH * dt);
    return null;
  }

  if (f.mode === 'search') {
    f.mode = 'chase';
    f.alert = '';
  }

  if (f.mode === 'lunge') {
    f.modeTimer -= dt;
    f.alert = f.modeTimer > 0.35 ? '!' : '!!';
    if (f.modeTimer <= 0) {
      const dodged = !t.onGround || t.jumpH > 40 || t.ducking;
      if (dodged || f.gap > FARMER_LUNGE_GAP + 0.6) {
        f.mode = 'stagger';
        f.modeTimer = 1.6;
        f.stagger = 1.6;
        f.alert = '';
        f.gap = Math.min(14, f.gap + 5);
        return 'miss';
      }
      f.mode = 'chase';
      f.alert = '';
      return 'hit';
    }
    return null;
  }

  // Chase: the gap closes while the turkey runs normally, opens while it
  // sprints, and the farmer lunges once he is close enough to grab.
  if (world.sprinting) f.gap = Math.min(14, f.gap + FARMER_SPRINT_PUSH * dt);
  else f.gap = Math.max(0.4, f.gap - FARMER_CLOSE_RATE * dt);
  f.alert = f.gap < 5 ? '!' : '';

  if (f.gap <= FARMER_LUNGE_GAP) {
    f.mode = 'lunge';
    f.modeTimer = 0.8;
    f.alert = '!';
    return 'lunge';
  }
  if (f.gap <= FARMER_GRAB_GAP) return 'hit';
  return null;
}

export function drawFarmer(ctx, f, time) {
  const x = farmerScreenX(f);
  const bottom = GROUND_Y;
  const swing = Math.sin(f.runPhase) * 9;
  const lunging = f.mode === 'lunge';

  ctx.save();
  ctx.translate(x, bottom);
  if (lunging) ctx.translate(10, -4);

  // Legs: blue overalls.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Body: red shirt, overalls straps.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(0, -52, 22, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-14, -72, 6, 26);
  ctx.fillRect(8, -72, 6, 26);
  ctx.fillRect(-16, -48, 32, 10);

  // Arms: one reaching forward, one swinging a lantern.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -62);
  ctx.lineTo(30 + (lunging ? 14 : 0), -52 + Math.sin(f.runPhase) * 4);
  ctx.stroke();
  ctx.strokeStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(-12, -60);
  ctx.lineTo(-26, -40 + Math.sin(f.runPhase + 1) * 3);
  ctx.stroke();
  // Lantern.
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(-32, -40, 12, 14);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-33, -43, 14, 4);
  ctx.fillRect(-33, -26, 14, 3);

  // Head, beard, straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(2, -84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(4, -74, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(2, -94, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -99, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(8, -86, 2, 0, Math.PI * 2);
  ctx.fill();

  // Alert bubble: "!" when closing in, "!!" on the lunge, "?" while searching.
  if (f.alert) {
    const ay = -128 + Math.sin(time * 4) * 3;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(10, ay, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = f.alert === '?' ? '#2f4d8f' : '#d93a2b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.alert, 10, ay + 1);
  }
  ctx.restore();
}
