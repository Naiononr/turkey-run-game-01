// particles.js — feathers, dust, corn sparkles and celebration bursts.

export function createParticles() {
  const list = [];

  function spawn(options) {
    list.push({
      x: options.x,
      y: options.y,
      vx: options.vx ?? 0,
      vy: options.vy ?? 0,
      life: options.life ?? 0.6,
      maxLife: options.life ?? 0.6,
      size: options.size ?? 6,
      color: options.color ?? '#ffffff',
      gravity: options.gravity ?? 500,
      shape: options.shape ?? 'circle',
      spin: options.spin ?? 0,
      angle: Math.random() * Math.PI * 2,
    });
  }

  return {
    burst(x, y, count, palette, speed = 260) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.3 + Math.random() * 0.9);
        spawn({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 120,
          life: 0.5 + Math.random() * 0.6,
          size: 3 + Math.random() * 6,
          color: palette[i % palette.length],
          shape: Math.random() < 0.5 ? 'feather' : 'circle',
          spin: (Math.random() - 0.5) * 10,
        });
      }
    },
    dust(x, y) {
      spawn({
        x: x + (Math.random() - 0.5) * 22,
        y,
        vx: -60 - Math.random() * 80,
        vy: -30 - Math.random() * 60,
        life: 0.35 + Math.random() * 0.25,
        size: 4 + Math.random() * 7,
        color: 'rgba(196,154,108,0.8)',
        gravity: -60,
        shape: 'circle',
      });
    },
    sparkle(x, y) {
      for (let i = 0; i < 8; i++) {
        spawn({
          x, y,
          vx: (Math.random() - 0.5) * 160,
          vy: -60 - Math.random() * 140,
          life: 0.4,
          size: 3 + Math.random() * 3,
          color: '#ffd94d',
          gravity: 220,
          shape: 'circle',
        });
      }
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) { list.splice(i, 1); continue; }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        if (p.shape === 'feather') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    clear() { list.length = 0; },
    get count() { return list.length; },
  };
}
