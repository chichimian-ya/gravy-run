// paint.js — the small drawing vocabulary every renderer shares: rounded boxes, ellipses,
// feather and flame shapes, and colour mixing, so no renderer needs its own geometry code.

export function rr(ctx, x, y, w, h, r = 8) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function ell(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
}

export function polygon(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

function toRgb(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

export function mix(a, b, t) {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const channel = (x, y) => Math.round(x + (y - x) * k).toString(16).padStart(2, '0');
  return `#${channel(r1, r2)}${channel(g1, g2)}${channel(b1, b2)}`;
}

export function shade(hex, amount) {
  return amount >= 0 ? mix(hex, '#ffffff', amount) : mix(hex, '#1a0b06', -amount);
}

export function alpha(hex, a) {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** A teardrop feather: base at (x, y), pointing along `angle`, `len` long. */
export function feather(ctx, x, y, len, wid, angle, color, tipColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(wid * 0.9, -len * 0.18, wid * 0.7, -len * 0.78, 0, -len);
  ctx.bezierCurveTo(-wid * 0.7, -len * 0.78, -wid * 0.9, -len * 0.18, 0, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (tipColor) {
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.bezierCurveTo(wid * 0.34, -len * 0.9, wid * 0.38, -len * 0.82, 0, -len * 0.78);
    ctx.bezierCurveTo(-wid * 0.38, -len * 0.82, -wid * 0.34, -len * 0.9, 0, -len);
    ctx.closePath();
    ctx.fillStyle = tipColor;
    ctx.fill();
  }
  ctx.restore();
}

/** A flame tongue: base width `w`, height `h`, leaning by `lean`. */
export function flame(ctx, x, y, w, h, lean, inner) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.62, y - h * 0.4, x + lean * w * 0.5, y - h * 0.62, x + lean * w * 0.82, y - h);
  ctx.bezierCurveTo(x + lean * w * 0.2 + w * 0.35, y - h * 0.6, x + w * 0.62, y - h * 0.35, x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = inner;
  ctx.fill();
}

/** A soft round glow, drawn with a radial gradient. */
export function glow(ctx, x, y, r, color, strength = 0.6) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(color, strength));
  g.addColorStop(1, alpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function shadow(ctx, x, y, rx, ry, a = 0.28) {
  ctx.save();
  ctx.globalAlpha = a;
  ell(ctx, x, y, rx, ry);
  ctx.fillStyle = '#2a1207';
  ctx.fill();
  ctx.restore();
}
