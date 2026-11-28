// fx.js — the run's small weather: feathers knocked loose, dust, embers, speed lines,
// screen shake and the red flash of a hit. Particles are plain objects in screen space.

import { VIEW } from './config.js';
import { alpha } from './paint.js';

export class Fx {
  constructor() {
    this.particles = [];
    this.shake = 0;
    this.flash = 0;
    this.flashColor = '#ff6a3d';
    this.speedLines = 0;
  }

  reset() {
    this.particles.length = 0;
    this.shake = 0;
    this.flash = 0;
    this.speedLines = 0;
  }

  spawn(particle) {
    this.particles.push({
      x: 0, y: 0, vx: 0, vy: 0, life: 1, maxLife: 1, size: 6, rot: 0, spin: 0,
      color: '#f2c078', kind: 'dot', gravity: 900, ...particle,
    });
    if (this.particles.length > 260) this.particles.shift();
  }

  feathers(x, y, count = 9, colors = ['#b8462e', '#e2a24a', '#f6e3bd']) {
    for (let i = 0; i < count; i += 1) {
      this.spawn({
        x, y, vx: -120 - Math.random() * 260, vy: -180 - Math.random() * 330,
        size: 9 + Math.random() * 13, life: 0.9 + Math.random() * 0.7, maxLife: 1.6,
        rot: Math.random() * 6.28, spin: -6 + Math.random() * 12, gravity: 620,
        color: colors[i % colors.length], kind: 'feather',
      });
    }
  }

  dust(x, y, count = 7, color = '#f0d3a0') {
    for (let i = 0; i < count; i += 1) {
      this.spawn({
        x, y, vx: -180 - Math.random() * 220, vy: -40 - Math.random() * 150,
        size: 8 + Math.random() * 16, life: 0.34 + Math.random() * 0.3, maxLife: 0.6,
        gravity: 140, color, kind: 'puff',
      });
    }
  }

  embers(x, y, count = 5) {
    for (let i = 0; i < count; i += 1) {
      this.spawn({
        x, y, vx: -90 - Math.random() * 160, vy: -160 - Math.random() * 260,
        size: 2 + Math.random() * 4, life: 0.5 + Math.random() * 0.5, maxLife: 1,
        gravity: -60, color: i % 3 === 0 ? '#ffd166' : '#ff7a3c', kind: 'dot',
      });
    }
  }

  sparkle(x, y, count = 6) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 220;
      this.spawn({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
        size: 3 + Math.random() * 4, life: 0.3 + Math.random() * 0.3, maxLife: 0.6,
        gravity: 500, color: '#ffe08a', kind: 'spark',
      });
    }
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 3.2);
    this.flash = Math.max(0, this.flash - dt * 2.4);
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.kind === 'puff') p.vx *= 1 - 2.2 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  get shakeOffset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    const amount = this.shake * 16;
    return { x: (Math.random() - 0.5) * amount, y: (Math.random() - 0.5) * amount };
  }

  draw(ctx) {
    for (const p of this.particles) {
      const fade = Math.max(0, Math.min(1, p.life / Math.min(0.6, p.maxLife)));
      ctx.save();
      ctx.globalAlpha = fade;
      if (p.kind === 'feather') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.34, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = alpha('#6b2a18', 0.35);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(0, p.size);
        ctx.stroke();
      } else if (p.kind === 'puff') {
        ctx.fillStyle = alpha(p.color, 0.5);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - fade), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawFlash(ctx) {
    if (this.flash <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.flash * 0.34;
    ctx.fillStyle = this.flashColor;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
}
