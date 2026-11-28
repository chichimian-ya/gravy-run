// render/farmer.js — the man with the pitchfork: straw hat, overalls, three steel tines,
// drawn leaner and louder the closer he gets.

import { ell, rr, polygon, alpha, shadow, shade } from '../paint.js';

const SKIN = '#d99a6c';
const SKIN_DARK = '#b97b4f';
const DENIM = '#3f6b8a';
const DENIM_DARK = '#2e4f68';
const SHIRT = '#c1503c';
const STRAW = '#e3b661';
const STRAW_DARK = '#c1903f';
const STEEL = '#c9d3d8';

export function drawFarmer(ctx, x, feetY, farmer, time = 0, options = {}) {
  const pressure = options.pressure ?? farmer.pressure ?? 0;
  const phase = farmer.runPhase ?? 0;
  const scale = options.scale ?? 1;
  const lunge = Math.max(0, Math.min(1, farmer.lungeT / 0.55));

  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 4, 46, 10, 0.32);

  const lean = 0.04 + pressure * 0.16 + lunge * 0.1;
  ctx.rotate(lean);

  const bob = Math.sin(phase * 2) * 3;

  // back leg, then front leg: a heavy, stamping run
  for (const side of [-1, 1]) {
    const swing = Math.sin(phase + (side > 0 ? 0 : Math.PI)) * 26;
    const lift = Math.max(0, Math.cos(phase + (side > 0 ? 0 : Math.PI))) * 14;
    ctx.strokeStyle = side > 0 ? DENIM : DENIM_DARK;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(swing * 0.45, -28 - lift * 0.4);
    ctx.lineTo(swing, -6 - lift);
    ctx.stroke();
    // boot
    ctx.save();
    ctx.translate(swing, -6 - lift);
    ctx.rotate(side * 0.1);
    rr(ctx, -9, -4, 26, 12, 5);
    ctx.fillStyle = '#4a2a1a';
    ctx.fill();
    ctx.restore();
  }

  // torso: overalls over a plaid shirt
  rr(ctx, -22, -96 + bob, 44, 52, 14);
  ctx.fillStyle = DENIM;
  ctx.fill();
  ctx.strokeStyle = alpha(DENIM_DARK, 0.9);
  ctx.lineWidth = 2;
  ctx.stroke();

  // shirt showing at the shoulders
  ctx.save();
  ctx.beginPath();
  rr(ctx, -22, -96 + bob, 44, 52, 14);
  ctx.clip();
  ctx.fillStyle = SHIRT;
  ctx.fillRect(-22, -96 + bob, 44, 16);
  ctx.strokeStyle = alpha('#f0c9a8', 0.45);
  ctx.lineWidth = 1.4;
  for (let i = -2; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-22 + i * 14, -96 + bob);
    ctx.lineTo(-22 + i * 14, -80 + bob);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, -92 + bob + i * 4);
    ctx.lineTo(22, -92 + bob + i * 4);
    ctx.stroke();
  }
  ctx.restore();

  // bib straps and buttons
  ctx.strokeStyle = DENIM_DARK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -96 + bob);
  ctx.lineTo(-9, -74 + bob);
  ctx.moveTo(12, -96 + bob);
  ctx.lineTo(9, -74 + bob);
  ctx.stroke();
  ctx.fillStyle = STRAW_DARK;
  for (const bx of [-9, 9]) {
    ctx.beginPath();
    ctx.arc(bx, -72 + bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // the arm that swings, and the hand on the fork
  const swing = Math.sin(phase + Math.PI) * 0.5;
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -88 + bob);
  ctx.lineTo(-30 - swing * 10, -70 + bob + swing * 8);
  ctx.stroke();

  // head
  ctx.save();
  ctx.translate(2, -108 + bob);
  ell(ctx, 0, 0, 15, 16, 0);
  ctx.fillStyle = SKIN;
  ctx.fill();
  // ear
  ell(ctx, -13, 2, 4, 5.5, 0);
  ctx.fillStyle = SKIN_DARK;
  ctx.fill();
  // eyes: small, furious
  ctx.fillStyle = '#2a1408';
  ctx.beginPath();
  ctx.arc(-2, -2, 2.1, 0, Math.PI * 2);
  ctx.arc(9, -3, 2.1, 0, Math.PI * 2);
  ctx.fill();
  // brows
  ctx.strokeStyle = '#7a3d1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(0, -5);
  ctx.moveTo(5, -9);
  ctx.lineTo(12, -6);
  ctx.stroke();
  // moustache
  ctx.fillStyle = '#8a4a24';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.quadraticCurveTo(4, 2, 12, 6);
  ctx.quadraticCurveTo(4, 12, -4, 6);
  ctx.fill();
  // straw hat: brim, crown, dark band
  ctx.fillStyle = STRAW;
  ctx.beginPath();
  ctx.ellipse(0, -12, 25, 7.5, -0.04, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -14, -30, 28, 20, 8);
  ctx.fillStyle = shade(STRAW, 0.06);
  ctx.fill();
  ctx.fillStyle = STRAW_DARK;
  rr(ctx, -14, -19, 28, 5, 2);
  ctx.fill();
  ctx.strokeStyle = alpha('#8a5a20', 0.5);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-20, -14);
  ctx.lineTo(20, -15);
  ctx.stroke();
  ctx.restore();

  // pitchfork: long handle, three tines, thrust forward on a lunge
  ctx.save();
  ctx.translate(10, -84 + bob);
  ctx.rotate(-0.16 + lunge * 0.24 + Math.sin(phase * 2) * 0.03);
  const reach = 78 + lunge * 34;
  ctx.strokeStyle = '#8a5a2f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(reach, -6);
  ctx.stroke();
  ctx.strokeStyle = shade('#8a5a2f', -0.25);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(reach - 4, -4);
  ctx.stroke();

  ctx.strokeStyle = STEEL;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(reach, -6);
  for (let i = -1; i <= 1; i += 1) {
    ctx.moveTo(reach, -6);
    ctx.lineTo(reach + 26, -6 + i * 11);
  }
  ctx.stroke();
  ctx.strokeStyle = alpha('#ffffff', 0.5);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(reach + 2, -8);
  ctx.lineTo(reach + 24, -8);
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // a shout when he takes ground: three comic marks over the hat
  if (farmer.shoutT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, farmer.shoutT / 0.5);
    ctx.translate(x + 26, feetY - 150);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('!', 0, 0);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('!', 18, 6);
    ctx.restore();
  }
}

/** Silhouette of the farmer for menus: same hat, no face. */
export function drawFarmerSilhouette(ctx, x, feetY, scale = 1, color = '#3a1a12') {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -12, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -13, -30, 26, 20, 8);
  ctx.fill();
  rr(ctx, -22, -96, 44, 56, 16);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -108, 15, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 13;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -56);
  ctx.lineTo(-12, -4);
  ctx.moveTo(2, -56);
  ctx.lineTo(14, -4);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -84);
  ctx.lineTo(92, -92);
  ctx.stroke();
  ctx.restore();
}
