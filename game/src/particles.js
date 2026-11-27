// Gobble Dash — lightweight particle effects: feathers, dust, leaves,
// sparks, sparkles and landing puffs. Pure canvas shapes, no images.

export function createParticles() {
  const list = [];

  function add(p) {
    if (list.length < 240) list.push(p);
  }

  return {
    update(dt) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.grav || 0) * dt;
        p.rot += p.spin * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'leaf') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
    },
    feathers(x, y, n) {
      for (let i = 0; i < (n || 10); i += 1) {
        add({
          x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 180 - 40,
          grav: 320, life: 0.9, maxLife: 0.9, size: 5 + Math.random() * 5,
          rot: Math.random() * 6, spin: (Math.random() - 0.5) * 12,
          color: Math.random() < 0.5 ? '#6b4423' : '#8a5a2b', shape: 'leaf',
        });
      }
    },
    dust(x, y) {
      add({
        x, y, vx: -40 - Math.random() * 40, vy: -20 - Math.random() * 30,
        grav: -40, life: 0.45, maxLife: 0.45, size: 4 + Math.random() * 4,
        rot: 0, spin: 0, color: '#d9b380', shape: 'circle',
      });
    },
    leaves(x, y) {
      const colors = ['#e8912d', '#d93a2b', '#e8c33c', '#a35a1e'];
      add({
        x, y, vx: -30 - Math.random() * 50, vy: 24 + Math.random() * 30,
        grav: 12, life: 3.2, maxLife: 3.2, size: 5 + Math.random() * 5,
        rot: Math.random() * 6, spin: (Math.random() - 0.5) * 4,
        color: colors[Math.floor(Math.random() * colors.length)], shape: 'leaf',
      });
    },
    sparks(x, y, color) {
      for (let i = 0; i < 8; i += 1) {
        add({
          x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 160,
          grav: 260, life: 0.5, maxLife: 0.5, size: 2 + Math.random() * 3,
          rot: 0, spin: 0, color: color || '#ffb347', shape: 'circle',
        });
      }
    },
    sparkle(x, y) {
      for (let i = 0; i < 6; i += 1) {
        add({
          x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50,
          grav: 0, life: 0.6, maxLife: 0.6, size: 2 + Math.random() * 3,
          rot: 0, spin: 0, color: '#ffd94d', shape: 'circle',
        });
      }
    },
    puff(x, y) {
      for (let i = 0; i < 6; i += 1) {
        add({
          x: x + (Math.random() - 0.5) * 30, y: y - Math.random() * 6,
          vx: (Math.random() - 0.5) * 90, vy: -10 - Math.random() * 30,
          grav: 60, life: 0.4, maxLife: 0.4, size: 3 + Math.random() * 4,
          rot: 0, spin: 0, color: '#c9a06a', shape: 'circle',
        });
      }
    },
  };
}
