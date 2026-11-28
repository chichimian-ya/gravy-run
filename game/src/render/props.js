// render/props.js — the things in the way and the things worth grabbing: knives, cleavers,
// the oven and its fire, hay bales, fences and corn. Drawn in screen space from world hazards.

import { ell, rr, alpha, glow, flame, shade } from '../paint.js';

export function drawHazard(ctx, hazard, screenX, time, stage) {
  switch (hazard.kind) {
    case 'knife': return drawKnife(ctx, screenX, hazard, time);
    case 'cleaver': return drawCleaver(ctx, screenX, hazard, time);
    case 'fire': return drawOven(ctx, screenX, hazard, time);
    case 'bale': return drawBale(ctx, screenX, hazard, time);
    case 'fence': return drawFenceProp(ctx, screenX, hazard);
    case 'corn': return drawCorn(ctx, screenX, hazard, time);
    default: return undefined;
  }
}

function drawKnife(ctx, x, hazard, time) {
  const cx = x;
  const cy = hazard.y + hazard.h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(hazard.phase);

  // the streak of a blade thrown hard
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = '#ffd9a0';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(4, 0, 52, -1.1, 1.1);
  ctx.stroke();
  ctx.restore();

  // blade: long, tapering, with a bright edge
  ctx.beginPath();
  ctx.moveTo(-8, -13);
  ctx.lineTo(34, -13);
  ctx.quadraticCurveTo(52, -8, 60, 0);
  ctx.quadraticCurveTo(50, 9, 34, 12);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  const steel = ctx.createLinearGradient(-8, -13, 40, 14);
  steel.addColorStop(0, '#f2f7f8');
  steel.addColorStop(0.45, '#c3cfd4');
  steel.addColorStop(1, '#8d9ba1');
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.strokeStyle = '#4f5b60';
  ctx.lineWidth = 2;
  ctx.stroke();

  // spine and edge
  ctx.strokeStyle = alpha('#ffffff', 0.9);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(38, 8);
  ctx.stroke();
  ctx.strokeStyle = alpha('#5d6b70', 0.45);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -9);
  ctx.lineTo(38, -9);
  ctx.stroke();

  // bolster and handle with rivets
  rr(ctx, -16, -14, 10, 26, 3);
  ctx.fillStyle = '#7d8b91';
  ctx.fill();
  ctx.strokeStyle = '#4f5b60';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  rr(ctx, -46, -10, 32, 20, 6);
  const wood = ctx.createLinearGradient(-46, -10, -14, 10);
  wood.addColorStop(0, '#6b3a20');
  wood.addColorStop(1, '#3f1f10');
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.strokeStyle = '#2a130a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#dccba8';
  for (const rivet of [-38, -24]) {
    ctx.beginPath();
    ctx.arc(rivet, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCleaver(ctx, x, hazard, time) {
  const swing = Math.sin(hazard.phase) * hazard.sway;
  const pivotX = x;
  const pivotY = hazard.y - 30;

  // chain and hook
  ctx.save();
  ctx.strokeStyle = '#a9b2b7';
  ctx.lineWidth = 3.5;
  for (let y = 4; y < pivotY; y += 16) {
    ctx.beginPath();
    ctx.ellipse(pivotX, y, 4.4, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(pivotX, pivotY + 6);
  ctx.rotate(swing);

  // handle: wood, rivets, hanging from the chain
  rr(ctx, -11, 0, 22, 44, 6);
  ctx.fillStyle = '#43230f';
  ctx.fill();
  ctx.strokeStyle = '#241108';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9b48c';
  for (const y of [12, 30]) {
    ctx.beginPath();
    ctx.arc(0, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // blade: broad, heavy, one nicked corner
  ctx.beginPath();
  ctx.moveTo(-30, 44);
  ctx.lineTo(46, 44);
  ctx.lineTo(46, 150);
  ctx.quadraticCurveTo(20, 168, -4, 164);
  ctx.quadraticCurveTo(-28, 140, -30, 92);
  ctx.closePath();
  const steel = ctx.createLinearGradient(-30, 44, 46, 168);
  steel.addColorStop(0, '#eef4f6');
  steel.addColorStop(0.5, '#b6c2c8');
  steel.addColorStop(1, '#79868c');
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.strokeStyle = '#3f4a4f';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // spine band along the top, hole at the heel
  ctx.strokeStyle = alpha('#ffffff', 0.55);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, 52);
  ctx.lineTo(42, 52);
  ctx.stroke();
  ctx.fillStyle = '#2a1512';
  ctx.beginPath();
  ctx.arc(30, 66, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = alpha('#eef4f6', 0.5);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // the honed edge, bright along the bottom
  ctx.strokeStyle = alpha('#ffffff', 0.8);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-2, 160);
  ctx.quadraticCurveTo(24, 162, 42, 148);
  ctx.stroke();
  ctx.restore();

  // a glint that sweeps as it sways
  if (Math.sin(time * 4 + hazard.phase) > 0.55) {
    glow(ctx, pivotX + 24 * Math.sin(swing), pivotY + 110, 40, '#fff2c8', 0.45);
  }
}

function drawOven(ctx, x, hazard, time) {
  const baseY = hazard.y + hazard.h;
  const left = x - hazard.w / 2;
  const pulse = 0.75 + Math.sin(time * 7) * 0.12;

  // the oven: brick dome, iron door, heat spilling out of the mouth
  ctx.save();
  ctx.translate(x, baseY);

  // body
  rr(ctx, -90, -196, 180, 196, 8);
  const brick = ctx.createLinearGradient(-70, -196, 110, 0);
  brick.addColorStop(0, '#5c3226');
  brick.addColorStop(1, '#3d1e18');
  ctx.fillStyle = brick;
  ctx.fill();
  ctx.strokeStyle = '#2a1512';
  ctx.lineWidth = 3;
  ctx.stroke();

  // brick courses
  ctx.save();
  rr(ctx, -90, -196, 180, 196, 8);
  ctx.clip();
  ctx.strokeStyle = alpha('#2a1512', 0.7);
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const y = -190 + row * 28;
    ctx.beginPath();
    ctx.moveTo(-90, y);
    ctx.lineTo(90, y);
    ctx.stroke();
    for (let col = 0; col < 6; col += 1) {
      const bx = -90 + col * 32 + (row % 2 ? 16 : 0);
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, y + 28);
      ctx.stroke();
    }
  }
  ctx.restore();

  // iron door frame and the mouth full of light
  ctx.fillStyle = '#201010';
  rr(ctx, -62, -150, 124, 150, 6);
  ctx.fill();
  glow(ctx, 20, -70, 150, '#ff7a2c', 0.55);
  const mouth = ctx.createLinearGradient(0, -140, 0, -6);
  mouth.addColorStop(0, '#ffd166');
  mouth.addColorStop(0.5, '#ff8a3c');
  mouth.addColorStop(1, '#e0431b');
  rr(ctx, -50, -138, 100, 138, 5);
  ctx.fillStyle = mouth;
  ctx.fill();
  // grate bars
  ctx.strokeStyle = alpha('#2a1512', 0.85);
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-50, -110 + i * 44);
    ctx.lineTo(50, -110 + i * 44);
    ctx.stroke();
  }
  // dial and handle
  ctx.fillStyle = '#c9d3d8';
  ctx.beginPath();
  ctx.arc(52, -176, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d8b91';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, -176);
  ctx.lineTo(57, -183);
  ctx.stroke();
  ctx.fillStyle = '#8d9ba1';
  rr(ctx, 66, -128, 10, 40, 4);
  ctx.fill();
  ctx.restore();

  // the jet: a wall of flame with three tongues and a hot core
  ctx.save();
  const baseX = x;
  const tongues = [
    { w: hazard.w * 1.02, h: hazard.h * 1.15, lean: -0.18, color: alpha('#e8441b', 0.85) },
    { w: hazard.w * 0.78, h: hazard.h * 1.5, lean: 0.14, color: alpha('#ff8a2c', 0.9) },
    { w: hazard.w * 0.5, h: hazard.h * 1.82, lean: -0.1, color: alpha('#ffc247', 0.95) },
    { w: hazard.w * 0.26, h: hazard.h * 1.5, lean: 0.06, color: alpha('#fff0b0', 0.95) },
  ];
  tongues.forEach((tongue, i) => {
    const flick = 1 + Math.sin(time * 12 + i * 2.1) * 0.1;
    flame(ctx, baseX + Math.sin(time * 6 + i) * 7, baseY + 2, tongue.w * flick, tongue.h * flick * pulse, tongue.lean, tongue.color);
  });
  glow(ctx, baseX, baseY - hazard.h * 0.5, hazard.w * 1.6, '#ff7a2c', 0.4);
  ctx.restore();
}

function drawBale(ctx, x, hazard, time) {
  const left = x - hazard.w / 2;
  const top = hazard.y;
  ctx.save();
  rr(ctx, left, top, hazard.w, hazard.h, 12);
  const hay = ctx.createLinearGradient(left, top, left, top + hazard.h);
  hay.addColorStop(0, '#e0b05c');
  hay.addColorStop(1, '#b8842f');
  ctx.fillStyle = hay;
  ctx.fill();
  ctx.strokeStyle = '#7a5a1e';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.save();
  rr(ctx, left, top, hazard.w, hazard.h, 12);
  ctx.clip();
  ctx.strokeStyle = alpha('#f7d98d', 0.8);
  ctx.lineWidth = 2;
  for (let i = 0; i < 30; i += 1) {
    const sx = left + 6 + ((i * 37) % (hazard.w - 12));
    const sy = top + 6 + ((i * 23) % (hazard.h - 12));
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 13, sy + 5);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#6b4a1c';
  ctx.lineWidth = 4;
  for (const band of [0.3, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(left + 4, top + hazard.h * band);
    ctx.lineTo(left + hazard.w - 4, top + hazard.h * band);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFenceProp(ctx, x, hazard) {
  const left = x - hazard.w / 2;
  const top = hazard.y;
  ctx.save();
  for (const post of [left, left + hazard.w - 13]) {
    ctx.fillStyle = '#8a5a2f';
    rr(ctx, post, top - 6, 13, hazard.h + 10, 4);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const y of [top + 6, top + 32]) {
    ctx.fillStyle = '#a06a36';
    rr(ctx, left + 2, y, hazard.w - 4, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = alpha('#f4e2c0', 0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left + 6, y + 5);
    ctx.lineTo(left + hazard.w - 6, y + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCorn(ctx, x, hazard, time) {
  const bob = Math.sin(time * 3 + hazard.phase) * 5;
  const cx = x;
  const cy = hazard.y + bob;
  ctx.save();
  glow(ctx, cx, cy, 44, '#ffd166', 0.5);

  // husk leaves
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 22);
    ctx.quadraticCurveTo(cx + side * 24, cy + 6, cx + side * 15, cy - 20);
    ctx.quadraticCurveTo(cx + side * 5, cy - 2, cx, cy + 22);
    ctx.fillStyle = side < 0 ? '#6f9a3a' : '#84b046';
    ctx.fill();
    ctx.strokeStyle = '#3c5a1e';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // cob
  ell(ctx, cx, cy, 9.5, 21, 0);
  const gold = ctx.createLinearGradient(cx - 9, cy - 20, cx + 9, cy + 20);
  gold.addColorStop(0, '#ffd977');
  gold.addColorStop(1, '#e8a92c');
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.strokeStyle = '#a8751c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // kernels
  ctx.fillStyle = alpha('#fff3b8', 0.95);
  for (let row = 0; row < 6; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(cx + col * 5.4, cy - 14 + row * 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // twinkle
  const twinkle = (Math.sin(time * 6 + hazard.phase) + 1) / 2;
  ctx.globalAlpha = 0.3 + twinkle * 0.55;
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.moveTo(cx + 20, cy - 20);
  ctx.lineTo(cx + 23.5, cy - 12);
  ctx.lineTo(cx + 31, cy - 9);
  ctx.lineTo(cx + 23.5, cy - 6);
  ctx.lineTo(cx + 20, cy + 2);
  ctx.lineTo(cx + 16.5, cy - 6);
  ctx.lineTo(cx + 9, cy - 9);
  ctx.lineTo(cx + 16.5, cy - 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A big pumpkin by the roadside: pure Thanksgiving dressing. */
export function drawPumpkin(ctx, x, y, scale, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = -3; i <= 3; i += 1) {
    const off = Math.abs(i) * 1.6;
    ell(ctx, i * 9, -off * 0.4, 15 - Math.abs(i) * 0.6, 20 - off, 0);
    ctx.fillStyle = i % 2 === 0 ? '#e07a2c' : '#c9661f';
    ctx.fill();
  }
  ctx.strokeStyle = '#4d2a12';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(6 + Math.sin(time) * 2, -30, 2, -38);
  ctx.stroke();
  ctx.restore();
}

export { shade };
