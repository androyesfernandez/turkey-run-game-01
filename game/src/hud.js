// Gobble Dash — the HUD: score, distance and best on dark chips (never bare
// text on the sky), lives as hearts, stage progress, a stamina bar and a
// farmer-proximity meter. Bar fills are drawn on dark chips so they read in
// every stage — no orange-on-orange, no green-on-brown.

import { GATE_M, LIVES_START, PALETTE, STAGE_NAMES, VIEW_W } from './config.js';
import { worldScore } from './world.js';

function chip(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.darkChip;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, fw, h, 6);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();
  if (label) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 8, y + h / 2 + 0.5);
  }
}

export function drawHud(ctx, w) {
  const score = worldScore(w);
  const dist = Math.floor(w.distance);

  // Top-left chips: score, distance, best — all on the same dark panel.
  chip(ctx, 16, 14, 300, 64);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SCORE', 30, 34);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(score).padStart(6, '0'), 30, 62);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DISTANCE', 168, 34);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(dist + ' m', 168, 62);

  chip(ctx, 328, 14, 190, 64);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('BEST', 342, 34);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(Math.max(w.best, dist) + ' m', 342, 62);

  // Top-right: lives as hearts.
  chip(ctx, VIEW_W - 216, 14, 200, 64);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LIVES', VIEW_W - 202, 34);
  for (let i = 0; i < LIVES_START; i += 1) {
    const hx = VIEW_W - 196 + i * 52;
    const hy = 58;
    ctx.fillStyle = i < w.lives ? '#d93a2b' : 'rgba(255, 243, 214, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 4, hx - 8, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 8, hy - 16, hx + 16, hy - 4, hx, hy + 10);
    ctx.fill();
  }

  // Stage progress bar under the top chips.
  const progX = 16;
  const progY = 90;
  const progW = 500;
  chip(ctx, progX - 6, progY - 6, progW + 12, 40);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(STAGE_NAMES[w.stage] + ' — REACH THE WOODS GATE →', progX + 4, progY + 11);
  bar(ctx, progX, progY + 16, progW, 9, w.distance / GATE_M, '#58b368', '');

  // Bottom-left: stamina (sprint) bar on a dark chip.
  chip(ctx, 16, 646, 300, 56);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SPRINT  (hold SHIFT)', 30, 666);
  bar(ctx, 30, 674, 272, 14, w.stamina / 100, '#58b368', '');

  // Bottom-right: farmer proximity meter on a dark chip.
  chip(ctx, VIEW_W - 316, 646, 300, 56);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  const prox = 1 - w.farmer.gap / 14;
  const proxLabel = w.farmer.mode === 'search' ? 'FARMER SEARCHING…' : w.farmer.gap < 3.2 ? 'FARMER RIGHT BEHIND YOU!' : 'FARMER ' + Math.round(w.farmer.gap) + ' m BACK';
  ctx.fillText('🐔 ' + proxLabel, VIEW_W - 302, 666);
  bar(ctx, VIEW_W - 302, 674, 272, 14, prox, prox > 0.75 ? '#d93a2b' : prox > 0.5 ? '#e8912d' : '#58b368', '');
}

// Big centre banner: gold text on a dark panel, used for stage changes,
// knife telegraphs, near-misses and hits.
export function drawBanner(ctx, w) {
  if (!w.banner || w.bannerT <= 0) return;
  const alpha = Math.min(1, w.bannerT / 0.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  const text = w.banner.text;
  const sub = w.banner.sub;
  ctx.font = 'bold 34px sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = Math.max(560, tw + 90);
  const bh = sub ? 96 : 66;
  const bx = (VIEW_W - bw) / 2;
  const by = 150;
  ctx.fillStyle = PALETTE.darkPanel;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, by + (sub ? 32 : bh / 2));
  if (sub) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(sub, VIEW_W / 2, by + 68);
  }
  ctx.restore();
}
