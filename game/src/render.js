// Gobble Dash — screen rendering: title, pause, caught and escaped screens
// plus the in-play world. The escaped screen paints a woods background with
// the WOODS gate sign fully legible and the turkey clear of the stats panel
// (panel left, gate right). All prompts are gold on a dark chip.

import {
  GATE_M, GROUND_Y, PALETTE, STAGE_NAMES, VIEW_H, VIEW_W,
} from './config.js';
import { drawBanner, drawHud } from './hud.js';
import { drawBale, drawCorn, drawFence, drawGround, drawHaystack, drawPumpkin, drawSky } from './farmyard.js';
import { drawKitchenGround, drawKitchenRoom, drawKnife, drawOven } from './kitchen.js';
import { drawFarmer, farmerScreenX } from './farmer.js';
import { drawTurkey, turkeyWorldX } from './turkey.js';
import { worldScore } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'playing';
export const SCREEN_PAUSE = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function goldPrompt(ctx, text, y) {
  ctx.font = 'bold 24px sans-serif';
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = PALETTE.darkChip;
  ctx.beginPath();
  ctx.roundRect((VIEW_W - tw) / 2 - 22, y - 30, tw + 44, 46, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_W / 2, y - 6);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.darkPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawWoods(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d4a2a');
  g.addColorStop(0.6, '#2c6b3a');
  g.addColorStop(1, '#173d22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Moon and stars.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1120, 90, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 24; i += 1) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 97) % 240;
    ctx.globalAlpha = 0.5 + ((i * 7) % 10) / 20;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;
  // Pine trees, two depths.
  for (let layer = 0; layer < 2; layer += 1) {
    const base = layer === 0 ? '#12351d' : '#1d5a2a';
    const y0 = layer === 0 ? 470 : 560;
    ctx.fillStyle = base;
    for (let i = 0; i < 9; i += 1) {
      const tx = i * 160 + (layer === 0 ? 40 : 110);
      const th = layer === 0 ? 260 : 190;
      ctx.beginPath();
      ctx.moveTo(tx - 55, y0);
      ctx.lineTo(tx, y0 - th);
      ctx.lineTo(tx + 55, y0);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 8, y0 - 6, 16, 40);
    }
  }
  ctx.fillStyle = '#0f2f18';
  ctx.fillRect(0, 640, VIEW_W, 80);
}

function drawGate(ctx, x, y) {
  // The WOODS gate: two posts, a plank sign, fully legible.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x - 90, y - 130, 16, 190);
  ctx.fillRect(x + 74, y - 130, 16, 190);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.roundRect(x - 104, y - 176, 208, 56, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WOODS', x, y - 148);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('— SAFE AT LAST —', x, y - 122);
  ctx.fillStyle = '#6f9a3e';
  ctx.beginPath();
  ctx.ellipse(x - 60, y + 62, 40, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 60, y + 62, 40, 14, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorld(ctx, w) {
  const twx = turkeyWorldX(w.distance, 16);
  const shakeX = w.shake > 0 ? (Math.random() - 0.5) * w.shake : 0;
  const shakeY = w.shake > 0 ? (Math.random() - 0.5) * w.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  if (w.stage === 2) {
    drawKitchenRoom(ctx, twx, w.time);
    drawKitchenGround(ctx);
  } else {
    drawSky(ctx, w.stage, w.scenery, w.time, twx);
    drawGround(ctx, w.stage, twx, w.time);
  }

  // Haystacks (behind the turkey when hidden).
  for (const h of w.haystacks) {
    const sx = 300 + (h.wx - twx);
    if (sx < -160 || sx > VIEW_W + 160) continue;
    drawHaystack(ctx, sx, GROUND_Y, w.turkey.hidden && Math.abs(h.wx - twx) < 130);
  }

  // Pickups.
  for (const pk of w.pickups) {
    if (pk.taken) continue;
    const sx = 300 + (pk.wx - twx);
    if (sx < -60 || sx > VIEW_W + 60) continue;
    const bob = Math.sin(w.time * 4 + pk.wx * 0.01) * 4;
    const py = GROUND_Y - pk.y - 20;
    if (pk.kind === 'corn') drawCorn(ctx, sx, py, bob);
    else drawPumpkin(ctx, sx, py, bob);
  }

  // Obstacles.
  for (const o of w.obstacles) {
    const sx = 300 + (o.wx - twx);
    if (sx < -160 || sx > VIEW_W + 160) continue;
    if (o.kind === 'fence') drawFence(ctx, sx, GROUND_Y);
    else if (o.kind === 'oven') drawOven(ctx, sx, GROUND_Y, w.time);
    else drawBale(ctx, sx, GROUND_Y, o.kind === 'rolling', w.time);
  }

  // Knives.
  for (const k of w.knives) {
    const sx = 300 + (k.wx - twx);
    if (sx < -160 || sx > VIEW_W + 160) continue;
    drawKnife(ctx, sx, k.y, w.time);
  }

  // Farmer behind, turkey in front.
  drawFarmer(ctx, w.farmer, w.time);
  if (!w.turkey.hidden) drawTurkey(ctx, w.turkey, w.time);

  w.particles.draw(ctx);
  ctx.restore();

  // Red flash on a hit.
  if (w.flash > 0) {
    ctx.fillStyle = 'rgba(217, 58, 43, ' + Math.min(0.35, w.flash) + ')';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

function drawTitle(ctx, w) {
  drawSky(ctx, 0, w.scenery, w.time, 0);
  drawGround(ctx, 0, 0, w.time);
  // Big friendly turkey on the title.
  const demo = { ...w.turkey, x: 980, jumpH: 0, onGround: true, runPhase: w.time * 2 };
  drawTurkey(ctx, demo, w.time);
  drawHaystack(ctx, 220, GROUND_Y, false);

  panel(ctx, 90, 60, 700, 600);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('GOBBLE DASH', 130, 140);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('The turkey that refused to be dinner.', 130, 178);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('Escape the farm, outrun the farmer, dodge the oven', 130, 212);
  ctx.fillText('and the carving knife — reach the woods gate!', 130, 238);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('THE ESCAPE', 130, 288);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px sans-serif';
  ctx.fillText('Stage 1 Farmyard → Stage 2 Barnyard → Stage 3 The Kitchen', 130, 316);
  ctx.fillText('→ the woods gate at ' + GATE_M + ' m. Three lives. No second dinner.', 130, 342);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('THE FARMER', 130, 392);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px sans-serif';
  ctx.fillText('He chases, searches and lunges — hide in a haystack', 130, 420);
  ctx.fillText('to lose him. “!” means run. “!!” means JUMP.', 130, 446);

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CONTROLS', 130, 496);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px sans-serif';
  ctx.fillText('SPACE / ↑ — jump (twice in the air)     SHIFT — sprint', 130, 524);
  ctx.fillText('S / ↓ — duck the knife     H — hold to hide in hay', 130, 550);
  ctx.fillText('P — pause     M — mute     Corn +25 · Pumpkin +60', 130, 576);

  if (w.best > 0) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('BEST ESCAPE: ' + w.best + ' m', 130, 616);
  }
  goldPrompt(ctx, 'PRESS ENTER OR CLICK TO START', 640);
}

function drawEndPanel(ctx, w, title, titleColor, lines) {
  panel(ctx, 90, 130, 520, 400);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(title, 130, 205);
  let y = 258;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px sans-serif';
  for (const line of lines) {
    ctx.fillText(line, 130, y);
    y += 40;
  }
  if (w.newBest) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('★ NEW BEST! ★', 130, y + 8);
    y += 48;
  }
  goldPrompt(ctx, 'PRESS ENTER OR CLICK TO RUN AGAIN', 640);
}

export function render(ctx, w) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (w.screen === 'title') {
    drawTitle(ctx, w);
    return;
  }
  if (w.screen === 'caught') {
    drawWorld(ctx, w);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawEndPanel(ctx, w, '🍗 CAUGHT!', '#ff8a7a', [
      'Score: ' + worldScore(w),
      'Distance: ' + Math.floor(w.distance) + ' m',
      'Best: ' + w.best + ' m',
      'The farmer serves dinner tonight.',
    ]);
    return;
  }
  if (w.screen === 'escaped') {
    drawWoods(ctx, w.time);
    drawGate(ctx, 950, 560);
    // The turkey stands clear of the panel, beside the gate.
    const demo = { ...w.turkey, x: 800, jumpH: 0, onGround: true, runPhase: w.time * 2 };
    drawTurkey(ctx, demo, w.time);
    drawEndPanel(ctx, w, '🎉 ESCAPED!', '#8be28b', [
      'Score: ' + worldScore(w),
      'Distance: ' + Math.floor(w.distance) + ' m — the full run!',
      'Best: ' + w.best + ' m',
      'Free in the woods. Gobble gobble!',
    ]);
    return;
  }
  // Playing or paused.
  drawWorld(ctx, w);
  drawHud(ctx, w);
  drawBanner(ctx, w);
  if (w.screen === 'paused') {
    ctx.fillStyle = 'rgba(20, 10, 4, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 390, 260, 500, 200);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED', VIEW_W / 2, 330);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('The farmer waits. The turkey catches its breath.', VIEW_W / 2, 380);
    ctx.fillText('Press P or click to keep running.', VIEW_W / 2, 412);
  }
}
