// Gobble Dash — farmyard and barnyard scenery.
// Sky gradient, sun, clouds, birds, a distant barn silhouette and drifting
// leaves fill the sky band (the cover must never show a big empty gradient),
// then rolling hills, fences, pumpkins and the dirt track the turkey runs on.

import { GROUND_Y, PALETTE, VIEW_H, VIEW_W, stageSky } from './config.js';

export function makeScenery(rng) {
  const clouds = [];
  for (let i = 0; i < 4; i += 1) {
    clouds.push({ x: rng.range(0, 1), y: rng.range(40, 170), s: rng.range(0.7, 1.3) });
  }
  const birds = [];
  for (let i = 0; i < 3; i += 1) {
    birds.push({ x: rng.range(0, 1), y: rng.range(70, 200), speed: rng.range(12, 26) });
  }
  const hills = [];
  for (let i = 0; i < 5; i += 1) {
    hills.push({ x: i * 320 + rng.range(-40, 40), r: rng.range(150, 240) });
  }
  return { clouds, birds, hills, leafTimer: 0 };
}

export function drawSky(ctx, stage, scenery, time, worldX) {
  const sky = stageSky(stage);
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.55, sky.mid);
  g.addColorStop(1, sky.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  // Sun with rays, top right.
  const sx = VIEW_W - 150;
  const sy = 86;
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(sx, sy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 240, 176, 0.8)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 52, sy + Math.sin(a) * 52);
    ctx.lineTo(sx + Math.cos(a) * 66, sy + Math.sin(a) * 66);
    ctx.stroke();
  }

  // Clouds drift slowly with the world.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.92)';
  for (const c of scenery.clouds) {
    const cx = (((c.x * VIEW_W + time * 6 - worldX * 0.02) % (VIEW_W + 260)) + VIEW_W + 260) % (VIEW_W + 260) - 130;
    const cy = c.y;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58 * c.s, 18 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * c.s, cy + 6, 40 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36 * c.s, cy + 7, 36 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds cross the sky.
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 2.5;
  for (const b of scenery.birds) {
    const bx = ((b.x * VIEW_W + time * b.speed) % (VIEW_W + 80)) - 40;
    const flap = Math.sin(time * 6 + b.x * 9) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, b.y + flap);
    ctx.quadraticCurveTo(bx, b.y - 5, bx + 9, b.y + flap);
    ctx.stroke();
  }

  // Distant barn silhouette on the horizon, left of centre.
  const barnX = 180 - ((worldX * 0.08) % 900);
  ctx.fillStyle = '#a34d1f';
  ctx.fillRect(barnX, 330, 150, 90);
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 332);
  ctx.lineTo(barnX + 75, 282);
  ctx.lineTo(barnX + 162, 332);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7c3312';
  ctx.fillRect(barnX + 60, 372, 30, 48);
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(barnX + 20, 352, 18, 18);
  ctx.fillRect(barnX + 112, 352, 18, 18);

  // Rolling hills.
  ctx.fillStyle = '#6f9a3e';
  for (const h of scenery.hills) {
    const hx = ((h.x - worldX * 0.15) % (VIEW_W + 480) + VIEW_W + 480) % (VIEW_W + 480) - 240;
    ctx.beginPath();
    ctx.arc(hx, GROUND_Y + 40, h.r, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGround(ctx, stage, worldX, time) {
  // Dirt track with a grass strip on top.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, GROUND_Y - 6, VIEW_W, 8);

  // Scuff marks scrolling past, seeded by world position.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  const step = 90;
  const start = Math.floor(worldX / step) * step;
  for (let wx = start; wx < worldX + VIEW_W + step; wx += step) {
    const sx = wx - worldX;
    const seed = (wx * 2654435761) % 1000;
    ctx.beginPath();
    ctx.ellipse(sx + (seed % 50), GROUND_Y + 34 + (seed % 60), 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stage-2 barnyard: fence posts and pumpkins along the track.
  if (stage >= 1) {
    ctx.fillStyle = '#7a5230';
    for (let i = 0; i < 6; i += 1) {
      const fx = ((i * 260 - worldX * 0.9) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 40;
      ctx.fillRect(fx, GROUND_Y - 44, 8, 44);
    }
    ctx.fillStyle = '#8a5a2b';
    for (let i = 0; i < 6; i += 1) {
      const fx = ((i * 260 - worldX * 0.9) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 40;
      ctx.fillRect(fx - 30, GROUND_Y - 38, 68, 6);
      ctx.fillRect(fx - 30, GROUND_Y - 22, 68, 6);
    }
  }
}

export function drawHaystack(ctx, sx, baseY, hiddenTurkey) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(sx - 58, baseY);
  ctx.quadraticCurveTo(sx - 52, baseY - 86, sx, baseY - 96);
  ctx.quadraticCurveTo(sx + 52, baseY - 86, sx + 58, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b57e22';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + i * 16, baseY - 88 + Math.abs(i) * 10);
    ctx.lineTo(sx + i * 20, baseY - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAY — HOLD H TO HIDE', sx, baseY - 104);
  if (hiddenTurkey) {
    ctx.fillStyle = 'rgba(255, 243, 214, 0.9)';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('HIDDEN!', sx, baseY - 122);
  }
}

export function drawFence(ctx, sx, baseY) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(sx - 34, baseY - 62, 8, 62);
  ctx.fillRect(sx + 26, baseY - 62, 8, 62);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(sx - 40, baseY - 56, 80, 8);
  ctx.fillRect(sx - 40, baseY - 32, 80, 8);
}

export function drawBale(ctx, sx, baseY, rolling, time) {
  ctx.save();
  ctx.translate(sx, baseY - 27);
  if (rolling) ctx.rotate(time * 6);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57e22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, sx, y, bob) {
  ctx.save();
  ctx.translate(sx, y + bob);
  ctx.fillStyle = '#2f7d32';
  ctx.beginPath();
  ctx.ellipse(-6, -14, 5, 12, -0.5, 0, Math.PI * 2);
  ctx.ellipse(6, -14, 5, 12, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b800';
  for (let r = -1; r <= 1; r += 1) {
    ctx.fillRect(-8, r * 8, 16, 2);
  }
  ctx.restore();
}

export function drawPumpkin(ctx, sx, y, bob) {
  ctx.save();
  ctx.translate(sx, y + bob);
  ctx.fillStyle = '#e86a17';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(-10, 0, 10, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(10, 0, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f7d32';
  ctx.fillRect(-3, -22, 6, 8);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-3, -4);
  ctx.lineTo(-5, 1);
  ctx.closePath();
  ctx.moveTo(4, -4);
  ctx.lineTo(9, -4);
  ctx.lineTo(6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, 5);
  ctx.quadraticCurveTo(0, 11, 7, 5);
  ctx.lineTo(7, 8);
  ctx.quadraticCurveTo(0, 14, -7, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
