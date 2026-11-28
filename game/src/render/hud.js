// render/hud.js — what the player must read in a glance: score, the metres left, the lives,
// the combo, the stage, and the red edge that says the pitchfork is close.

import { GOAL_M, VIEW } from '../config.js';
import { ell, rr, alpha } from '../paint.js';

const SERIF = 'Georgia, "Times New Roman", serif';

function spaced(ctx, text, x, y, spacing) {
  ctx.textAlign = 'left';
  let cursor = x;
  for (const letter of text) {
    ctx.fillText(letter, cursor, y);
    cursor += ctx.measureText(letter).width + spacing;
  }
  return cursor;
}

function panel(ctx, x, y, w, h, fill = 'rgba(38,18,10,.62)') {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = alpha('#ffd9a0', 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();
}

function turkeyHead(ctx, x, y, scale, dim) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = dim ? 0.28 : 1;
  // fan
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.34 - 0.2);
    ctx.fillStyle = i % 2 === 0 ? '#b8462e' : '#d97a3c';
    ctx.beginPath();
    ctx.ellipse(0, -14, 6, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ell(ctx, 0, 0, 13, 12, 0);
  ctx.fillStyle = '#8d4a2a';
  ctx.fill();
  ell(ctx, 10, -10, 7, 7, 0);
  ctx.fillStyle = '#a75c33';
  ctx.fill();
  ctx.fillStyle = '#c8392f';
  ctx.beginPath();
  ctx.ellipse(15, -7, 3.4, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(15, -12);
  ctx.lineTo(23, -9.5);
  ctx.lineTo(15, -7);
  ctx.fill();
  ctx.fillStyle = '#241009';
  ctx.beginPath();
  ctx.arc(12, -13, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, run, time) {
  const metres = run.distanceMetres;

  // --- score -------------------------------------------------------------------
  panel(ctx, 34, 26, 268, 86);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = `bold 17px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('SCORE', 56, 54);
  ctx.fillStyle = '#fff6e2';
  ctx.font = `bold 42px ${SERIF}`;
  ctx.fillText(String(run.scoreValue).padStart(5, '0'), 54, 96);

  if (run.combo > 1.05) {
    const x = 316;
    rr(ctx, x, 54, 68, 36, 18);
    ctx.fillStyle = 'rgba(38,18,10,.8)';
    ctx.fill();
    ctx.strokeStyle = alpha('#ffd166', 0.85);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe08a';
    ctx.font = `bold 21px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(`×${run.combo.toFixed(1)}`, x + 34, 80);
    ctx.textAlign = 'left';
  }

  // --- the distance, and how much of the escape is left -------------------------
  const barW = 420;
  const barX = VIEW.width / 2 - barW / 2;
  panel(ctx, barX - 18, 26, barW + 36, 86);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = `bold 15px ${SERIF}`;
  spaced(ctx, 'ESCAPE ROUTE', VIEW.width / 2 - 58, 52, 2.2);
  ctx.fillStyle = '#fff6e2';
  ctx.font = `bold 40px ${SERIF}`;
  ctx.fillText(`${metres} m`, VIEW.width / 2, 92);

  // route rail with the three stages marked
  const railY = 100;
  rr(ctx, barX, railY, barW, 8, 4);
  ctx.fillStyle = 'rgba(255,246,226,.18)';
  ctx.fill();
  const progress = Math.min(1, metres / GOAL_M);
  const gradient = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  gradient.addColorStop(0, '#ffb066');
  gradient.addColorStop(1, '#ff6a3d');
  rr(ctx, barX, railY, Math.max(6, barW * progress), 8, 4);
  ctx.fillStyle = gradient;
  ctx.fill();
  for (const mark of [420 / GOAL_M, 870 / GOAL_M]) {
    ctx.fillStyle = alpha('#fff6e2', 0.55);
    ctx.fillRect(barX + barW * mark - 1, railY - 3, 2, 14);
  }
  // the little turkey head marking where you are
  ctx.save();
  ctx.translate(barX + barW * progress, railY + 4);
  ctx.fillStyle = '#fff6e2';
  ctx.beginPath();
  ctx.moveTo(-7, -5);
  ctx.lineTo(7, 0);
  ctx.lineTo(-7, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- lives -------------------------------------------------------------------
  panel(ctx, VIEW.width - 240, 26, 206, 86);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd9a0';
  ctx.font = `bold 15px ${SERIF}`;
  spaced(ctx, 'LIVES', VIEW.width - 220, 54, 2.2);
  for (let i = 0; i < 3; i += 1) {
    turkeyHead(ctx, VIEW.width - 206 + i * 62, 82, 1.05, i >= run.lives);
  }

  // --- the farmer, closing -----------------------------------------------------
  const pressure = run.farmer.pressure;
  if (pressure > 0.34) {
    const strength = (pressure - 0.34) / 0.66;
    const gradient2 = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.36, VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.82);
    gradient2.addColorStop(0, 'rgba(200,40,20,0)');
    gradient2.addColorStop(1, `rgba(200,40,20,${0.45 * strength})`);
    ctx.fillStyle = gradient2;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    if (pressure > 0.62) {
      ctx.save();
      ctx.globalAlpha = 0.75 + Math.sin(time * 10) * 0.2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd5c0';
      ctx.font = `bold 22px ${SERIF}`;
      spaced(ctx, 'HE IS RIGHT BEHIND YOU', VIEW.width / 2 - 148, VIEW.height - 118, 3);
      ctx.restore();
    }
  }

  // --- stage label -------------------------------------------------------------
  rr(ctx, 32, VIEW.height - 96, 306, 66, 12);
  ctx.fillStyle = 'rgba(38,18,10,.45)';
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.font = `bold 15px ${SERIF}`;
  ctx.fillStyle = alpha('#ffe9c4', 0.85);
  spaced(ctx, run.stage.name, 48, VIEW.height - 68, 2.6);
  ctx.fillStyle = alpha('#ffe9c4', 0.5);
  ctx.font = `13px ${SERIF}`;
  spaced(ctx, `${run.corn} CORN GATHERED`, 48, VIEW.height - 46, 1.6);

  // --- banner ------------------------------------------------------------------
  if (run.banner) {
    const t = run.banner.t;
    const appear = Math.min(1, (2.4 - t) * 4);
    const fade = Math.min(1, t * 1.6);
    ctx.save();
    ctx.globalAlpha = Math.min(appear, fade);
    ctx.textAlign = 'center';
    const y = 250;
    ctx.fillStyle = alpha('#2a1207', 0.55);
    ctx.fillRect(0, y - 66, VIEW.width, 122);
    ctx.strokeStyle = alpha('#ffd9a0', 0.5);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y - 66);
    ctx.lineTo(VIEW.width, y - 66);
    ctx.moveTo(0, y + 56);
    ctx.lineTo(VIEW.width, y + 56);
    ctx.stroke();
    ctx.fillStyle = '#fff6e2';
    ctx.font = `bold 54px ${SERIF}`;
    spaced(ctx, run.banner.title, VIEW.width / 2 - run.banner.title.length * 17, y + 4, 3);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = `italic 21px ${SERIF}`;
    ctx.fillText(run.banner.sub, VIEW.width / 2, y + 40);
    ctx.restore();
  }

  // --- first seconds: the controls --------------------------------------------
  if (run.elapsed < 7 && !run.finished) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (7 - run.elapsed) / 2) * 0.94;
    rr(ctx, VIEW.width / 2 - 348, VIEW.height - 122, 696, 44, 22);
    ctx.fillStyle = 'rgba(38,18,10,.5)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `17px ${SERIF}`;
    ctx.fillStyle = '#fff6e2';
    ctx.fillText('SPACE / ↑  jump  ·  jump again to flap  ·  ↓  slide  ·  SHIFT  dash  ·  M  mute', VIEW.width / 2, VIEW.height - 94);
    ctx.restore();
  }
}

/** A faint arrow at the right edge, pointing at the next stretch of road. */
export function drawSpeedLines(ctx, run, time) {
  if (run.speed < 560 || run.finished) return;
  const strength = (run.speed - 560) / 120;
  ctx.save();
  ctx.globalAlpha = Math.min(0.3, strength * 0.3);
  ctx.strokeStyle = '#ffe9c4';
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i += 1) {
    const y = 120 + ((i * 79 + time * 260) % 520);
    const len = 60 + ((i * 53) % 120);
    ctx.beginPath();
    ctx.moveTo(VIEW.width - 20, y);
    ctx.lineTo(VIEW.width - 20 - len, y + 2);
    ctx.stroke();
  }
  ctx.restore();
}
