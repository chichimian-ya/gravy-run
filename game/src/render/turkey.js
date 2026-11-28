// render/turkey.js — the bird. Fan tail, snood, spindly legs: drawn from shapes only, in a
// local frame whose origin is the point between its feet, and inked so it reads at a glance.

import { feather, ell, polygon, shade, alpha, shadow } from '../paint.js';

const INK = '#3a1a12';
const BODY = '#a95c33';
const BODY_LIGHT = '#c9824c';
const BODY_DARK = '#7a4025';
const FAN_BACK = ['#8f3524', '#a8442a', '#b8532f', '#c9663a'];
const FAN_FRONT = ['#cf5f31', '#dd7f3e', '#e89a4c', '#f2b96f', '#e89a4c'];
const LEG = '#e8963f';
const LEG_DARK = '#b96a25';

function ink(ctx, width = 2.6, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/**
 * Draws the turkey. `pose` is the player, or a plain object for the menus:
 * { y, onGround, sliding, vy, runPhase, dashing, staggerT, invulnT, tilt }
 */
export function drawTurkey(ctx, x, feetY, pose, time = 0, options = {}) {
  const scale = options.scale ?? 1;
  const facing = options.facing ?? 1;
  const sliding = !!pose.sliding;
  const airborne = pose.onGround === false;
  const phase = pose.runPhase ?? 0;
  const blink = pose.invulnT > 0 && Math.floor(time * 18) % 2 === 0;

  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale * facing, scale);
  ctx.globalAlpha = blink ? 0.55 : 1;

  if (!options.noShadow) shadow(ctx, 0, 3, 46, 10, airborne ? 0.14 : 0.3);

  ctx.rotate((sliding ? 0 : (pose.tilt ?? 0)) * 0.5);

  if (sliding) drawSliding(ctx, time);
  else if (airborne) drawAirborne(ctx, pose, phase, time);
  else drawRunning(ctx, pose, phase, time);

  ctx.restore();
}

function leg(ctx, hipX, hipY, phase, offset, stride = 15, lift = 13) {
  const swing = Math.sin(phase + offset) * stride;
  const rise = Math.max(0, Math.cos(phase + offset)) * lift;
  const kneeX = hipX + swing * 0.5;
  const kneeY = hipY + 14 - rise * 0.4;
  const footX = hipX + swing;
  const footY = -rise * 0.3;

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
  ctx.strokeStyle = LEG;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = LEG_DARK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // three toes, splayed where they land
  ctx.strokeStyle = LEG_DARK;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let t = -1; t <= 1; t += 1) {
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 11 + Math.abs(t) * 2, footY - 1 + t * 3);
    ctx.stroke();
  }
}

function fanTail(ctx, spread = 1, time = 0) {
  const sway = Math.sin(time * 2.2) * 0.05;
  // a darker row behind, for depth
  FAN_BACK.forEach((color, i) => {
    const angle = -2.86 + i * 0.32 * spread + sway;
    feather(ctx, -18, -56, 66 + (i % 2) * 6, 21, angle, color);
  });
  // the bright row in front
  FAN_FRONT.forEach((color, i) => {
    const angle = -2.7 + i * 0.3 * spread + sway;
    const len = 78 + (i === 2 ? 12 : i === 1 || i === 3 ? 6 : 0);
    feather(ctx, -16, -54, len, 19, angle, color, shade(color, 0.34));
  });
  // a small dark cluster where the quills meet the body
  for (let i = 0; i < 3; i += 1) {
    feather(ctx, -14, -52, 26, 12, -2.4 + i * 0.36, BODY_DARK);
  }
}

function body(ctx, cx, cy, rx, ry, rot, squash = 1) {
  ell(ctx, cx, cy, rx, ry * squash, rot);
  const gradient = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
  gradient.addColorStop(0, BODY_LIGHT);
  gradient.addColorStop(0.65, BODY);
  gradient.addColorStop(1, BODY_DARK);
  ctx.fillStyle = gradient;
  ctx.fill();
  ink(ctx, 2.8);
  // breast highlight
  ctx.save();
  ctx.globalAlpha = 0.28;
  ell(ctx, cx + rx * 0.32, cy - ry * 0.1, rx * 0.42, ry * 0.55, rot);
  ctx.fillStyle = '#f0c393';
  ctx.fill();
  ctx.restore();
  // a warm rim along the back, so the bird separates from the fields behind it
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#ffd9a0';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry * squash, rot, Math.PI * 0.82, Math.PI * 1.52);
  ctx.stroke();
  ctx.restore();
}

function wing(ctx, x, y, rot, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ell(ctx, 0, 0, 19, 13, -0.25);
  ctx.fillStyle = '#b0613a';
  ctx.fill();
  ink(ctx, 2.2);
  ctx.strokeStyle = alpha('#5f2c19', 0.55);
  ctx.lineWidth = 1.8;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5 + 2, -5);
    ctx.quadraticCurveTo(i * 6 - 4, 2, i * 7 - 9, 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRunning(ctx, pose, phase, time) {
  const bob = Math.sin(phase * 2) * 2.2;
  fanTail(ctx, 1, time);
  leg(ctx, -1, -32, phase, 0);
  leg(ctx, 1, -32, phase, Math.PI);
  body(ctx, 2, -46 + bob, 29, 27, -0.12);
  wing(ctx, -4, -50 + bob, -0.32 + Math.sin(phase) * 0.26, 1);
  head(ctx, 24, -68 + bob, -0.06, time);
}

function drawAirborne(ctx, pose, phase, time) {
  const rising = (pose.vy ?? 0) < 0;
  fanTail(ctx, rising ? 1.12 : 0.92, time);

  // legs tucked, kicking once at the top of the arc
  ctx.strokeStyle = LEG;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  const tuck = rising ? 16 : 9;
  for (let i = 0; i < 2; i += 1) {
    const kick = Math.sin(phase * 2 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(-2, -32);
    ctx.quadraticCurveTo(4 + kick, -32 + tuck * 0.7, 12 + kick, -28 + tuck);
    ctx.stroke();
    ctx.strokeStyle = LEG_DARK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = LEG;
    ctx.lineWidth = 6.5;
  }

  body(ctx, 2, -46, 28, 26, -0.2, 0.98);

  // wings out wide: the flap that keeps it up
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(0, -50);
    ctx.rotate(side * (0.5 + Math.sin(time * 12) * 0.16));
    wing(ctx, 6, side * 4, side * 0.5, 1.05);
    ctx.restore();
  }

  head(ctx, 22, -66, -0.12, time);
}

function drawSliding(ctx, time) {
  ctx.save();
  ctx.rotate(0.1);
  fanTail(ctx, 0.68, time);

  ctx.strokeStyle = LEG;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.quadraticCurveTo(20, -16 - i * 4, 40, -12 - i * 5);
    ctx.stroke();
  }

  body(ctx, 2, -22, 30, 17, -0.04);
  wing(ctx, -4, -22, -0.1, 0.95);
  head(ctx, 30, -30, 0.22, time);
  ctx.restore();
}

function head(ctx, x, y, tilt = 0, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // neck
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.quadraticCurveTo(-3, 0, 0, -8);
  ctx.strokeStyle = BODY;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // head
  ell(ctx, 2, -11, 12.5, 12, -0.1);
  ctx.fillStyle = BODY_LIGHT;
  ctx.fill();
  ink(ctx, 2.6);

  // beak: two-tone, slightly open, because it is shouting
  polygon(ctx, [[12, -13], [26, -9.5], [12, -5]]);
  ctx.fillStyle = '#eda93f';
  ctx.fill();
  ink(ctx, 2);
  polygon(ctx, [[12, -6.5], [23, -4], [12, -1.5]]);
  ctx.fillStyle = '#c9802a';
  ctx.fill();
  ink(ctx, 1.6);

  // snood over the beak, wattle under the chin: the comic parts
  ctx.beginPath();
  ctx.moveTo(7, -19);
  ctx.quadraticCurveTo(16, -16, 12, -7);
  ctx.quadraticCurveTo(6, -9, 7, -19);
  ctx.fillStyle = '#cf3f31';
  ctx.fill();
  ink(ctx, 1.8);
  ctx.beginPath();
  ctx.ellipse(4, 2, 5.6, 7, 0.28 + Math.sin(time * 4) * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#c8392f';
  ctx.fill();
  ink(ctx, 1.8);

  // eye: wide, worried, and it blinks now and then
  const blink = Math.sin(time * 1.7) > 0.985 ? 0.16 : 1;
  ctx.beginPath();
  ctx.ellipse(6, -15, 4.8, 4.8 * blink, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fdf6e6';
  ctx.fill();
  ink(ctx, 1.5);
  ctx.fillStyle = '#241009';
  ctx.beginPath();
  ctx.ellipse(7.4, -15, 2.5, 2.5 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(6.2, -16.4, 1, 0, Math.PI * 2);
  ctx.fill();

  // brow: determined, not panicking
  ctx.strokeStyle = '#4a2113';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0.5, -21);
  ctx.lineTo(10, -18.8);
  ctx.stroke();

  ctx.restore();
}

/** The bird on a platter, for the caught screen: trussed, garnished, unimpressed. */
export function drawPlatteredTurkey(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);

  // platter with a rim
  ell(ctx, 0, 44, 150, 40);
  ctx.fillStyle = '#e8dcc4';
  ctx.fill();
  ink(ctx, 3, '#8a6a44');
  ell(ctx, 0, 40, 132, 31);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ink(ctx, 2, '#c9a878');

  // the bird: a trussed roast, legs up, wings tucked
  ctx.save();
  ctx.translate(0, 6);
  // body
  ell(ctx, 0, -12, 78, 52, 0);
  const roast = ctx.createLinearGradient(-60, -60, 60, 40);
  roast.addColorStop(0, '#d08b52');
  roast.addColorStop(0.55, '#b06a38');
  roast.addColorStop(1, '#8a4a26');
  ctx.fillStyle = roast;
  ctx.fill();
  ink(ctx, 3.4, '#4a2412');
  // crisp highlight
  ctx.save();
  ctx.globalAlpha = 0.35;
  ell(ctx, -16, -30, 34, 20, -0.2);
  ctx.fillStyle = '#f6d9a8';
  ctx.fill();
  ctx.restore();

  // drumsticks, pointing out and up from the sides, tied at the ankle
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 62, -20);
    ctx.rotate(side * 1.06);
    ell(ctx, 0, 0, 13, 32, 0);
    ctx.fillStyle = '#a85f31';
    ctx.fill();
    ink(ctx, 2.6, '#4a2412');
    ell(ctx, 0, -30, 7, 9, 0);
    ctx.fillStyle = '#f0e0c0';
    ctx.fill();
    ink(ctx, 2, '#8a6a44');
    ctx.restore();
  }

  // wings folded along the sides
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 52, -34);
    ctx.quadraticCurveTo(side * 84, -18, side * 74, 12);
    ctx.quadraticCurveTo(side * 50, 4, side * 44, -14);
    ctx.closePath();
    ctx.fillStyle = '#9c562b';
    ctx.fill();
    ink(ctx, 2.4, '#4a2412');
  }

  // trussing string
  ctx.strokeStyle = '#f6e3bd';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-52, -22 + i * 20);
    ctx.quadraticCurveTo(0, -12 + i * 20, 52, -26 + i * 20);
    ctx.stroke();
  }

  // the neck and head, poking out of the far end, still cross
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(58, -22);
  ctx.quadraticCurveTo(78, -30, 84, -14);
  ctx.strokeStyle = '#9c562b';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#4a2412';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.translate(84, -14);
  ctx.scale(0.9, 0.9);
  head(ctx, 0, 0, 0.42, time + 3);
  ctx.restore();
  ctx.restore();

  // garnishes: sprouts and cranberries round the rim
  for (let i = 0; i < 11; i += 1) {
    const angle = -0.2 + i * 0.29;
    const gx = Math.cos(angle) * 118;
    const gy = 34 + Math.sin(angle) * 24;
    if (i % 3 === 0) {
      ell(ctx, gx, gy, 8, 8, 0);
      ctx.fillStyle = '#a8281f';
      ctx.fill();
      ink(ctx, 1.6, '#5c1410');
    } else {
      ell(ctx, gx, gy, 11, 8, angle * 0.4);
      ctx.fillStyle = i % 2 ? '#6f9a3a' : '#88b04b';
      ctx.fill();
      ink(ctx, 1.6, '#38521d');
    }
  }

  ctx.restore();
}
