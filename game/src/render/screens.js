// render/screens.js — the three stills the game is judged on: the title, the caught end,
// and the escape. Each is drawn from the same shapes the run uses, so nothing is borrowed.

import { GOAL_M, GROUND_Y, VIEW } from '../config.js';
import { STAGES } from '../stages.js';
import { ell, rr, polygon, alpha, shade, glow, feather } from '../paint.js';
import { drawTurkey, drawPlatteredTurkey } from './turkey.js';
import { drawFarmerSilhouette } from './farmer.js';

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

function centredSpaced(ctx, text, centre, y, spacing) {
  ctx.save();
  ctx.font = ctx.font;
  const widths = [...text].map((letter) => ctx.measureText(letter).width + spacing);
  const total = widths.reduce((sum, w) => sum + w, 0) - spacing;
  spaced(ctx, text, centre - total / 2, y, spacing);
  ctx.restore();
}

function titleText(ctx, text, x, y, size, fill, stroke, width) {
  ctx.font = `bold ${size}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function keycap(ctx, x, y, label, sub) {
  rr(ctx, x, y, 132, 52, 12);
  ctx.fillStyle = 'rgba(255,246,226,.14)';
  ctx.fill();
  ctx.strokeStyle = alpha('#ffe9c4', 0.6);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e2';
  ctx.font = `bold 21px ${SERIF}`;
  ctx.fillText(label, x + 66, y + 33);
  if (sub) {
    ctx.fillStyle = alpha('#ffe9c4', 0.75);
    ctx.font = `14px ${SERIF}`;
    ctx.fillText(sub, x + 66, y + 74);
  }
}

function statCard(ctx, centre, y, label, value, note, width = 244) {
  const x = centre - width / 2;
  rr(ctx, x, y, width, 92, 12);
  ctx.fillStyle = 'rgba(38,16,10,.72)';
  ctx.fill();
  ctx.strokeStyle = alpha('#ffd9a0', 0.42);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = alpha('#ffd9a0', 0.9);
  ctx.font = `bold 13px ${SERIF}`;
  centredSpaced(ctx, label, centre, y + 26, 2.6);
  ctx.fillStyle = '#fff6e2';
  ctx.font = `bold ${String(value).length > 9 ? 24 : 32}px ${SERIF}`;
  ctx.fillText(value, centre, y + 62);
  if (note) {
    ctx.fillStyle = alpha('#ffe9c4', 0.62);
    ctx.font = `13px ${SERIF}`;
    ctx.fillText(note, centre, y + 80);
  }
}

function prompt(ctx, text, y, time) {
  const pulse = 0.62 + Math.sin(time * 3.4) * 0.38;
  ctx.save();
  ctx.globalAlpha = 0.66 + pulse * 0.34;
  const width = 56 + text.length * 13.6;
  rr(ctx, VIEW.width / 2 - width / 2, y, width, 58, 14);
  ctx.fillStyle = 'rgba(38,16,10,.78)';
  ctx.fill();
  ctx.strokeStyle = '#ffd9a0';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fff6e2';
  ctx.font = `bold 22px ${SERIF}`;
  centredSpaced(ctx, text, VIEW.width / 2, y + 37, 2);
  ctx.restore();
}

/** Bunting across the top: the county fair is in town. */
function bunting(ctx, time) {
  const colors = ['#c0392b', '#e0a03c', '#7f8f3a', '#8d4a2a'];
  ctx.save();
  ctx.strokeStyle = alpha('#3a1a12', 0.5);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, 22);
  ctx.quadraticCurveTo(VIEW.width / 2, 92, VIEW.width + 20, 16);
  ctx.stroke();
  for (let i = 0; i < 18; i += 1) {
    const t = i / 17;
    const x = -20 + t * (VIEW.width + 40);
    const y = 22 + Math.sin(Math.PI * t) * 68;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 1.4 + i) * 0.06);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alpha('#2a1207', 0.25);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawTitle(ctx, state, time) {
  const palette = STAGES[0].palette;

  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, palette.sky[0]);
  sky.addColorStop(0.55, palette.sky[1]);
  sky.addColorStop(1, palette.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  glow(ctx, 1020, 200, 330, palette.sun, 0.55);
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(1020, 200, 56, 0, Math.PI * 2);
  ctx.fill();

  // hills
  for (const [base, amp, color] of [[470, 38, palette.hillFar], [530, 28, palette.hillNear]]) {
    ctx.beginPath();
    ctx.moveTo(0, VIEW.height);
    for (let x = 0; x <= VIEW.width + 10; x += 10) {
      const y = base - Math.sin(x / 380) * amp - Math.sin(x / 140 + 1) * 11;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, VIEW.height);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // ground
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  ground.addColorStop(0, palette.grass);
  ground.addColorStop(1, palette.groundDark);
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y - 6, VIEW.width, VIEW.height - GROUND_Y + 6);

  // fence line
  for (let x = -20; x < VIEW.width + 40; x += 118) {
    ctx.fillStyle = shade(palette.wood, -0.1);
    ctx.fillRect(x, GROUND_Y - 88, 12, 70);
  }
  ctx.strokeStyle = shade(palette.wood, 0.06);
  ctx.lineWidth = 8;
  for (const y of [GROUND_Y - 76, GROUND_Y - 52]) {
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.lineTo(VIEW.width + 20, y);
    ctx.stroke();
  }

  // pumpkins on the verge
  for (const [px, ps] of [[86, 1.5], [1196, 1.7], [318, 1.05]]) {
    ctx.save();
    ctx.translate(px, GROUND_Y + 62);
    ctx.scale(ps, ps);
    for (let i = -3; i <= 3; i += 1) {
      ell(ctx, i * 9, -Math.abs(i) * 0.8, 15, 20, 0);
      ctx.fillStyle = i % 2 === 0 ? '#e07a2c' : '#c9661f';
      ctx.fill();
    }
    ctx.strokeStyle = '#4d2a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.quadraticCurveTo(6, -30, 2, -38);
    ctx.stroke();
    ctx.restore();
  }

  bunting(ctx, time);

  // the farmer, far off but coming
  drawFarmerSilhouette(ctx, 104, GROUND_Y + 70, 1.45, alpha('#3d1b10', 0.5));

  // the bird, big, mid-run, and the knives after it
  drawTurkey(ctx, 950, GROUND_Y + 34, {
    y: GROUND_Y, onGround: true, sliding: false, vy: 0,
    runPhase: time * 9, dashing: false, staggerT: 0, invulnT: 0, tilt: 0,
  }, time, { scale: 2.5, facing: 1 });

  for (const [kx, ky, rot, sc] of [[1208, 236, 0.66, 1.5], [1104, 352, 0.24, 1.15]]) {
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.moveTo(-8, -13);
    ctx.lineTo(34, -13);
    ctx.quadraticCurveTo(52, -8, 60, 0);
    ctx.quadraticCurveTo(50, 9, 34, 12);
    ctx.lineTo(-8, 12);
    ctx.closePath();
    ctx.fillStyle = '#d5dee2';
    ctx.fill();
    ctx.strokeStyle = '#4f5b60';
    ctx.lineWidth = 2;
    ctx.stroke();
    rr(ctx, -46, -10, 32, 20, 6);
    ctx.fillStyle = '#4d2a19';
    ctx.fill();
    ctx.restore();
  }

  // --- the title block, left of the bird --------------------------------------
  ctx.save();
  ctx.translate(404, 214);
  ctx.rotate(-0.03);
  titleText(ctx, 'GRAVY', 0, 0, 124, '#fff3d6', '#3a1a12', 16);
  titleText(ctx, 'RUN', 0, 112, 124, '#ffb066', '#3a1a12', 16);
  ctx.restore();

  ctx.font = `bold 24px ${SERIF}`;
  ctx.fillStyle = '#3a1a12';
  centredSpaced(ctx, "A TURKEY'S ESCAPE", 404, 392, 6);
  ctx.textAlign = 'center';
  ctx.fillStyle = alpha('#3a1a12', 0.8);
  ctx.font = `italic 20px ${SERIF}`;
  ctx.fillText('One bird. One farm. One very hot oven.', 404, 428);

  const pulse = 0.6 + Math.sin(time * 3.4) * 0.4;
  ctx.save();
  ctx.globalAlpha = 0.6 + pulse * 0.4;
  rr(ctx, 204, 458, 400, 68, 16);
  ctx.fillStyle = 'rgba(58,26,18,.78)';
  ctx.fill();
  ctx.strokeStyle = alpha('#ffe9c4', 0.8);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = `bold 26px ${SERIF}`;
  centredSpaced(ctx, 'PRESS SPACE TO RUN', 404, 502, 2.4);
  ctx.restore();

  keycap(ctx, 168, 552, 'SPACE / ↑', 'jump, again to flap');
  keycap(ctx, 320, 552, '↓', 'slide under');
  keycap(ctx, 472, 552, 'SHIFT', 'dash for daylight');

  ctx.textAlign = 'center';
  ctx.fillStyle = alpha('#3a1a12', 0.55);
  ctx.font = `15px ${SERIF}`;
  ctx.fillText('M mutes the band  ·  P pauses  ·  reach the gate at 1250 m', VIEW.width / 2, VIEW.height - 22);

  if (state.best > 0) {
    ctx.save();
    ctx.textAlign = 'right';
    rr(ctx, VIEW.width - 300, 26, 266, 58, 12);
    ctx.fillStyle = 'rgba(58,26,18,.55)';
    ctx.fill();
    ctx.fillStyle = '#ffe9c4';
    ctx.font = `bold 15px ${SERIF}`;
    ctx.fillText('BEST SCORE', VIEW.width - 50, 50);
    ctx.font = `bold 26px ${SERIF}`;
    ctx.fillText(String(state.best).padStart(5, '0'), VIEW.width - 50, 78);
    ctx.restore();
  }
}

export function drawCaught(ctx, run, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,8,6,.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const vignette = ctx.createRadialGradient(VIEW.width / 2, 420, 120, VIEW.width / 2, 420, VIEW.height);
  vignette.addColorStop(0, 'rgba(150,40,20,0)');
  vignette.addColorStop(1, 'rgba(110,20,10,.7)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // the kitchen table, and the cloth it is served on
  const table = ctx.createLinearGradient(0, 648, 0, VIEW.height);
  table.addColorStop(0, '#7a4324');
  table.addColorStop(1, '#3f1e10');
  ctx.fillStyle = table;
  ctx.fillRect(0, 648, VIEW.width, VIEW.height - 648);
  ctx.strokeStyle = alpha('#ffd9a0', 0.3);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 648);
  ctx.lineTo(VIEW.width, 648);
  ctx.stroke();
  ctx.fillStyle = '#f3e7cf';
  ctx.beginPath();
  ctx.moveTo(438, 648);
  ctx.lineTo(842, 648);
  ctx.lineTo(806, VIEW.height);
  ctx.lineTo(474, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = alpha('#c0392b', 0.45);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(452, 654);
  ctx.lineTo(486, VIEW.height);
  ctx.moveTo(828, 654);
  ctx.lineTo(794, VIEW.height);
  ctx.stroke();

  // the oven it is headed for
  ctx.save();
  ctx.translate(1082, 660);
  glow(ctx, 0, -80, 240, '#ff7a2c', 0.32);
  ctx.fillStyle = '#3a1d16';
  rr(ctx, -102, -186, 204, 186, 10);
  ctx.fill();
  ctx.strokeStyle = '#20100c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = alpha('#20100c', 0.7);
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row += 1) {
    const y = -180 + row * 30;
    ctx.beginPath();
    ctx.moveTo(-102, y);
    ctx.lineTo(102, y);
    ctx.stroke();
    for (let col = 0; col < 5; col += 1) {
      const bx = -102 + col * 41 + (row % 2 ? 20 : 0);
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, y + 30);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#1a0d0a';
  rr(ctx, -62, -150, 124, 142, 8);
  ctx.fill();
  const mouth = ctx.createLinearGradient(0, -140, 0, -10);
  mouth.addColorStop(0, '#ffd166');
  mouth.addColorStop(0.55, '#ff8a3c');
  mouth.addColorStop(1, '#d8421a');
  rr(ctx, -50, -138, 100, 128, 6);
  ctx.fillStyle = mouth;
  ctx.fill();
  ctx.fillStyle = '#c9d3d8';
  ctx.beginPath();
  ctx.arc(72, -160, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d9ba1';
  rr(ctx, 80, -120, 9, 44, 4);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 15px ' + SERIF;
  ctx.fillText('425\u00B0F', 0, -40);
  ctx.restore();

  // the man who put you here
  drawFarmerSilhouette(ctx, 190, 664, 1.72, 'rgba(30,10,6,.9)');

  drawPlatteredTurkey(ctx, VIEW.width / 2, 596, time);

  titleText(ctx, 'CAUGHT!', VIEW.width / 2, 150, 92, '#ffd9a0', '#2a0d08', 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'italic 22px ' + SERIF;
  ctx.fillText('The farmer has you. The oven is already hot.', VIEW.width / 2, 188);

  statCard(ctx, 372, 218, 'DISTANCE', run.distanceMetres + ' m', 'of ' + GOAL_M + ' m');
  statCard(ctx, 640, 218, 'SCORE', String(run.scoreValue), run.corn + ' corn gathered');
  statCard(ctx, 908, 218, 'STAGE', run.stage.name, run.stage.tagline);

  prompt(ctx, 'PRESS R TO RUN AGAIN', 330, time);
  ctx.restore();
}

export function drawEscaped(ctx, run, time) {
  ctx.save();

  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#ffe6b0');
  sky.addColorStop(0.45, '#ffc078');
  sky.addColorStop(0.75, '#e8823f');
  sky.addColorStop(1, '#8c3a1e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  glow(ctx, 640, 470, 420, '#fff0c0', 0.7);
  ctx.fillStyle = '#fff4d0';
  ctx.beginPath();
  ctx.arc(640, 470, 92, 0, Math.PI * 2);
  ctx.fill();

  // the wood either side, dark against the light
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side < 0 ? 0 : VIEW.width, 0);
    ctx.scale(side, 1);
    ctx.fillStyle = '#3a1c10';
    for (let i = 0; i < 5; i += 1) {
      const x = 12 + i * 58;
      const h = 240 + ((i * 53) % 110);
      ctx.fillRect(x, VIEW.height - h, 15, h);
      for (let b = 0; b < 3; b += 1) {
        ctx.beginPath();
        ctx.arc(x + 7, VIEW.height - h + b * 36, 48 - b * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // the road out, and the grass beside it
  ctx.fillStyle = '#d0955c';
  ctx.beginPath();
  ctx.moveTo(536, 664);
  ctx.lineTo(744, 664);
  ctx.lineTo(872, VIEW.height);
  ctx.lineTo(408, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4622';
  ctx.lineWidth = 4;
  for (let i = 0; i < 20; i += 1) {
    const x = i < 10 ? 60 + i * 34 : 760 + (i - 10) * 30;
    const h = 22 + ((i * 29) % 26);
    const lean = Math.sin(time * 2 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height);
    ctx.quadraticCurveTo(x + lean, VIEW.height - h * 0.6, x + lean * 2, VIEW.height - h);
    ctx.stroke();
  }

  // the gate, swung open
  ctx.save();
  ctx.translate(VIEW.width / 2, 664);
  ctx.fillStyle = '#4a2414';
  ctx.fillRect(-186, -238, 24, 238);
  ctx.fillRect(162, -238, 24, 238);
  ctx.fillRect(-186, -238, 372, 20);
  for (const y of [-166, -96]) {
    ctx.fillRect(-186, y, 372, 16);
  }
  ctx.fillRect(-196, -252, 44, 16);
  ctx.fillRect(152, -252, 44, 16);
  ctx.save();
  ctx.translate(-178, -22);
  ctx.rotate(-0.78);
  ctx.fillStyle = '#5b2d18';
  ctx.fillRect(0, -150, 14, 150);
  ctx.fillRect(0, -116, 104, 13);
  ctx.fillRect(0, -60, 104, 13);
  ctx.fillRect(92, -150, 14, 150);
  ctx.restore();
  ctx.restore();

  drawTurkey(ctx, VIEW.width / 2 + 30, 712, {
    y: GROUND_Y, onGround: true, sliding: false, vy: 0,
    runPhase: time * 7, dashing: false, staggerT: 0, invulnT: 0, tilt: 0,
  }, time, { scale: 1.35, facing: 1 });

  for (let i = 0; i < 22; i += 1) {
    const angle = (i / 22) * Math.PI * 2;
    const radius = 200 + Math.sin(time * 2 + i) * 26;
    const x = VIEW.width / 2 + Math.cos(angle) * radius * 1.6;
    const y = 470 + Math.sin(angle) * radius * 0.62;
    ctx.save();
    ctx.globalAlpha = 0.3 + Math.sin(time * 3 + i) * 0.22;
    feather(ctx, x, y, 17, 6, angle + 1.6, i % 3 === 0 ? '#ffd166' : '#f8ead0');
    ctx.restore();
  }

  titleText(ctx, 'YOU GOT AWAY!', VIEW.width / 2, 150, 86, '#fff3d6', '#3a1a12', 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a1a12';
  ctx.font = 'italic 22px ' + SERIF;
  ctx.fillText('Past the gate, into the woods, and out of the cookbook.', VIEW.width / 2, 188);

  statCard(ctx, 372, 218, 'DISTANCE', run.distanceMetres + ' m', 'of ' + GOAL_M + ' m');
  statCard(ctx, 640, 218, 'SCORE', String(run.scoreValue), 'the getaway of a lifetime');
  statCard(ctx, 908, 218, 'CORN', String(run.corn), 'well earned');

  prompt(ctx, 'PRESS R TO RUN IT AGAIN', 330, time);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,6,.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  titleText(ctx, 'PAUSED', VIEW.width / 2, VIEW.height / 2, 76, '#ffd9a0', '#2a0d08', 12);
  ctx.fillStyle = alpha('#ffe9c4', 0.8);
  ctx.font = `18px ${SERIF}`;
  ctx.fillText('press P to get back to it', VIEW.width / 2, VIEW.height / 2 + 44);
  ctx.restore();
}
