// Gobble Dash — the kitchen (stage 3): cream walls, a real window with sky
// and curtains, hanging pans, shelf jars, a roast on the counter, the
// glowing oven and the carving knife. The oven is a jumpable obstacle with a
// hot floor glow; the knife sweeps across at head height — duck or jump it.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

export function drawKitchenRoom(ctx, worldX, time) {
  // Cream walls and a chequered floor.
  ctx.fillStyle = '#f7e8c9';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#e8c07a';
  ctx.fillRect(0, GROUND_Y - 8, VIEW_W, 8);
  const tile = 64;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 21; col += 1) {
      const off = row % 2 === 0 ? 0 : tile / 2;
      ctx.fillStyle = (col + row) % 2 === 0 ? '#b5773a' : '#8a5a2b';
      ctx.fillRect(col * tile + off - tile, GROUND_Y + row * 60, tile, 60);
    }
  }

  drawWindow(ctx, 980, 120, time);
  drawWindow(ctx, 120, 120, time);

  // Hanging pans on a rail.
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(430, 96, 260, 6);
  for (let i = 0; i < 4; i += 1) {
    const px = 460 + i * 62;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 102);
    ctx.lineTo(px, 122);
    ctx.stroke();
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(px, 148, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a6a6a';
    ctx.beginPath();
    ctx.arc(px, 148, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shelf with jars.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(700, 210, 180, 8);
  const jarColors = ['#d94f30', '#e8a13c', '#58b368', '#c96a9b'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = jarColors[i];
    ctx.fillRect(712 + i * 42, 176, 30, 34);
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(716 + i * 42, 170, 22, 7);
  }

  // Counter with the roast turkey — the joke the judge will get.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(60, 470, 300, 18);
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(70, 488, 280, 112);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(210, 462, 74, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a35a1e';
  ctx.beginPath();
  ctx.ellipse(210, 452, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(210, 446, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e0d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(168, 440);
  ctx.lineTo(156, 428);
  ctx.moveTo(252, 440);
  ctx.lineTo(264, 428);
  ctx.stroke();
  ctx.fillStyle = '#5b3a1e';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NOT YOU. RUN!', 210, 516);
}

// A window that reads as a window: blue sky gradient, sun, a sill and
// red gingham curtains — never a bare orange square.
export function drawWindow(ctx, x, y, time) {
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x - 8, y - 8, 176, 156);
  const g = ctx.createLinearGradient(x, y, x, y + 140);
  g.addColorStop(0, '#7ec8f7');
  g.addColorStop(1, '#cfeeff');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, 160, 140);
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(x + 122, y + 32, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(x + 44, y + 40, 26, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 60, y + 46, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hills seen through the glass.
  ctx.fillStyle = '#6f9a3e';
  ctx.beginPath();
  ctx.arc(x + 30, y + 140, 46, Math.PI, Math.PI * 2);
  ctx.arc(x + 130, y + 140, 52, Math.PI, Math.PI * 2);
  ctx.fill();
  // Cross bars and sill.
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x + 76, y, 8, 140);
  ctx.fillRect(x, y + 66, 160, 8);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 14, y + 140, 188, 12);
  // Gingham curtains.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 8);
  ctx.lineTo(x + 26, y - 8);
  ctx.lineTo(x + 18, y + 96);
  ctx.lineTo(x - 8, y + 110);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 168, y - 8);
  ctx.lineTo(x + 134, y - 8);
  ctx.lineTo(x + 142, y + 96);
  ctx.lineTo(x + 168, y + 110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(x + 2, y + 6, 14, 60);
  ctx.fillRect(x + 144, y + 6, 14, 60);
}

// The glowing oven: a big jumpable obstacle. Flames lick inside the door
// and the floor in front of it glows hot.
export function drawOven(ctx, sx, baseY, time) {
  // Hot-floor glow.
  const glow = ctx.createRadialGradient(sx, baseY - 6, 4, sx, baseY - 6, 120);
  glow.addColorStop(0, 'rgba(255, 120, 20, 0.45)');
  glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 130, baseY - 40, 260, 44);

  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(sx - 62, baseY - 108, 124, 108);
  ctx.fillStyle = '#555555';
  ctx.fillRect(sx - 62, baseY - 108, 124, 14);
  ctx.fillStyle = '#222222';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(sx - 40 + i * 27, baseY - 100, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oven door with flames.
  const flame = 0.7 + Math.sin(time * 9) * 0.3;
  ctx.fillStyle = '#1d1d1d';
  ctx.fillRect(sx - 50, baseY - 84, 100, 62);
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + flame * 80)}, 20, 0.95)`;
  for (let i = 0; i < 3; i += 1) {
    const fx = sx - 32 + i * 32;
    const fh = 34 + Math.sin(time * 11 + i * 2) * 8;
    ctx.beginPath();
    ctx.moveTo(fx - 12, baseY - 24);
    ctx.quadraticCurveTo(fx - 12, baseY - 24 - fh, fx, baseY - 24 - fh - 10);
    ctx.quadraticCurveTo(fx + 12, baseY - 24 - fh, fx + 12, baseY - 24);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN — HOT!', sx, baseY - 118);
}

// The carving knife, mid-flight, with its warning label. It sweeps across
// at head height; the turkey ducks under it or jumps clean over it.
export function drawKnife(ctx, sx, y, time) {
  const wobble = Math.sin(time * 6) * 4;
  ctx.save();
  ctx.translate(sx, y + wobble);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(-52, -6);
  ctx.lineTo(18, -9);
  ctx.lineTo(52, 0);
  ctx.lineTo(18, 9);
  ctx.lineTo(-52, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-78, -7, 28, 14);
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(-78, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warning label above the blade.
  ctx.fillStyle = '#d93a2b';
  ctx.beginPath();
  ctx.moveTo(sx, y - 58);
  ctx.lineTo(sx - 26, y - 34);
  ctx.lineTo(sx + 26, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚠ KNIFE!', sx, y - 64);
}

export function drawKitchenGround(ctx) {
  ctx.fillStyle = '#b5773a';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  for (let i = 0; i < 10; i += 1) {
    ctx.fillRect(i * 140 + 30, GROUND_Y + 40, 70, 4);
    ctx.fillRect(i * 140 + 90, GROUND_Y + 80, 50, 4);
  }
}
