// render/scenery.js — where the turkey is running: the farmyard, the cornfield, the kitchen.
// Everything is built from shapes and gradients; nothing is loaded from a file.

import { GROUND_Y, VIEW } from '../config.js';
import { ell, rr, polygon, alpha, shade, mix, glow } from '../paint.js';

const hash = (n) => {
  const value = Math.sin(n * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/** Repeats `draw(screenX, slot)` across the board for a layer with this parallax factor. */
function repeat(worldX, factor, period, draw) {
  const offset = worldX * factor;
  const first = Math.floor(offset / period) - 1;
  const count = Math.ceil(VIEW.width / period) + 3;
  for (let i = 0; i < count; i += 1) {
    const slot = first + i;
    draw(slot * period - offset, slot);
  }
}

export function drawSky(ctx, stage, time) {
  const [top, mid, low] = stage.palette.sky;
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y + 40);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.55, mid);
  gradient.addColorStop(1, low);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 40);

  if (stage.id === 'kitchen') return;

  // the low autumn sun, and the haze it throws
  const sunX = 1035;
  const sunY = 150;
  glow(ctx, sunX, sunY, 300, stage.palette.sun, 0.5);
  ctx.fillStyle = stage.palette.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#fff3d0';
  ctx.fillRect(0, sunY + 60, VIEW.width, 180);
  ctx.restore();

  // slow cloud bands
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#fff0d4';
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 370 + time * 8) % (VIEW.width + 400)) - 200;
    const y = 90 + i * 46;
    ell(ctx, x, y, 150 - i * 12, 16 - i);
    ctx.fill();
    ell(ctx, x + 90, y + 8, 90, 11);
    ctx.fill();
  }
  ctx.restore();

  // a flock heading somewhere warmer, drawn as six strokes
  ctx.save();
  ctx.strokeStyle = alpha('#5a2a18', 0.42);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i += 1) {
    const bx = ((i * 97 + time * 14) % (VIEW.width + 260)) - 130;
    const by = 130 + Math.sin(i * 1.7) * 22 + i * 9;
    const flap = Math.sin(time * 3 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by + flap);
    ctx.stroke();
  }
  ctx.restore();

  // haze where the fields meet the sky
  const haze = ctx.createLinearGradient(0, GROUND_Y - 210, 0, GROUND_Y + 10);
  haze.addColorStop(0, alpha('#ffd9a0', 0));
  haze.addColorStop(1, alpha('#ffd9a0', 0.28));
  ctx.fillStyle = haze;
  ctx.fillRect(0, GROUND_Y - 210, VIEW.width, 220);
}

export function drawHills(ctx, stage, worldX) {
  if (stage.id === 'kitchen') return;
  const layers = [
    { factor: 0.06, y: GROUND_Y - 168, amp: 34, color: stage.palette.hillFar, period: 520 },
    { factor: 0.12, y: GROUND_Y - 104, amp: 26, color: stage.palette.hillNear, period: 430 },
  ];
  for (const layer of layers) {
    ctx.beginPath();
    ctx.moveTo(0, VIEW.height);
    for (let x = 0; x <= VIEW.width + 8; x += 8) {
      const w = (x + worldX * layer.factor) / layer.period;
      const y = layer.y - Math.sin(w * 1.7) * layer.amp - Math.sin(w * 0.61 + 1.4) * layer.amp * 0.7;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, VIEW.height);
    ctx.closePath();
    ctx.fillStyle = layer.color;
    ctx.fill();
  }
}

export function drawFarmBuildings(ctx, stage, worldX) {
  if (stage.id === 'kitchen') return;
  const colour = stage.palette.prop;
  const roof = shade(colour, -0.2);
  repeat(worldX, 0.2, 1720, (x, slot) => {
    if (hash(slot * 3.7) > 0.72) return;      // some stretches of the horizon are empty field
    // barn
    ctx.save();
    ctx.translate(x + 200, GROUND_Y - 92);
    ctx.fillStyle = colour;
    rr(ctx, -110, -96, 220, 190, 6);
    ctx.fill();
    // gambrel roof
    ctx.fillStyle = roof;
    polygon(ctx, [[-124, -96], [-70, -150], [70, -150], [124, -96]]);
    ctx.fill();
    // white trim and door
    ctx.strokeStyle = alpha('#f4e2c0', 0.72);
    ctx.lineWidth = 5;
    ctx.strokeRect(-110, -96, 220, 190);
    // the big door: dark boards, white trim, an X brace
    ctx.fillStyle = '#f4e2c0';
    ctx.fillRect(-44, -64, 88, 94);
    ctx.fillStyle = '#8a3a22';
    ctx.fillRect(-37, -57, 74, 87);
    ctx.strokeStyle = alpha('#f4e2c0', 0.9);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-37, -57);
    ctx.lineTo(37, 30);
    ctx.moveTo(37, -57);
    ctx.lineTo(-37, 30);
    ctx.stroke();
    ctx.fillStyle = alpha('#2a1207', 0.35);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillRect(-35 + i * 18, -55, 2, 84);
    }
    // hayloft window under the roof
    ctx.fillStyle = '#f4e2c0';
    ctx.fillRect(-16, -122, 32, 26);
    ctx.fillStyle = '#3d1e18';
    ctx.fillRect(-12, -118, 24, 18);
    ctx.restore();

    // silo
    ctx.save();
    ctx.translate(x + 372, GROUND_Y - 92);
    ctx.fillStyle = shade(colour, 0.1);
    rr(ctx, -34, -196, 68, 288, 6);
    ctx.fill();
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.ellipse(0, -196, 34, 18, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = alpha('#f4e2c0', 0.35);
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-34, -170 + i * 34);
      ctx.lineTo(34, -170 + i * 34);
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function drawTrees(ctx, stage, worldX, time) {
  if (stage.id === 'kitchen') return;
  const trunk = shade(stage.palette.wood, -0.25);
  // the tree line sits back in shadow, so the bird in front of it stays bright
  const deep = mix(stage.palette.tree, '#3a1a12', 0.45);
  const mid = mix(stage.palette.treeLight, '#3a1a12', 0.42);
  const top = mix(stage.palette.tree, '#5a2a18', 0.18);
  repeat(worldX, 0.38, 340, (x, slot) => {
    if (hash(slot * 5.3) > 0.74) return;      // gaps in the line, so the horizon breathes
    const scale = 0.78 + hash(slot * 1.9) * 0.5;
    const sway = Math.sin(time * 0.7 + slot) * 3;
    ctx.save();
    ctx.translate(x + 120, GROUND_Y - 70);
    ctx.scale(scale, scale);
    // trunk
    ctx.fillStyle = trunk;
    ctx.beginPath();
    ctx.moveTo(-9, 96);
    ctx.quadraticCurveTo(-5, -40, -7 + sway, -96);
    ctx.lineTo(7 + sway, -96);
    ctx.quadraticCurveTo(6, -40, 9, 96);
    ctx.fill();
    // branches
    ctx.strokeStyle = trunk;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -66);
    ctx.lineTo(-26 + sway, -96);
    ctx.moveTo(2, -80);
    ctx.lineTo(26 + sway, -104);
    ctx.stroke();
    // autumn canopy: three blobs, two shades
    const blobs = [
      [-30, -108, 44, deep],
      [24, -114, 40, mid],
      [-2, -140, 48, top],
    ];
    for (const [bx, by, br, color] of blobs) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx + sway, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // a thin rim of low sun along the top of the crown
    ctx.strokeStyle = alpha('#ffcf90', 0.3);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-2 + sway, -140, 48, -2.5, -0.6);
    ctx.stroke();
    ctx.restore();
  });
}

export function drawFence(ctx, stage, worldX) {
  if (stage.id === 'kitchen') return;
  const wood = stage.palette.wood;
  repeat(worldX, 0.72, 150, (x) => {
    ctx.fillStyle = shade(wood, -0.08);
    ctx.fillRect(x, GROUND_Y - 74, 12, 74);
    ctx.fillStyle = alpha('#f4e2c0', 0.16);
    ctx.fillRect(x, GROUND_Y - 74, 4, 74);
  });
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = shade(wood, 0.08);
  ctx.lineWidth = 9;
  const offset = (worldX * 0.72) % 150;
  for (let x = -offset - 150; x < VIEW.width + 150; x += 150) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 58);
    ctx.lineTo(x + 150, GROUND_Y - 58);
    ctx.moveTo(x, GROUND_Y - 32);
    ctx.lineTo(x + 150, GROUND_Y - 32);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCornRows(ctx, stage, worldX, time) {
  if (stage.id !== 'cornfield') return;
  const stalk = '#6f4a24';
  const leaf = ['#c08a3c', '#a8752f', '#d9a44c'];
  repeat(worldX, 0.46, 96, (x, slot) => {
    const height = 250 + hash(slot * 2.3) * 130;
    const sway = Math.sin(time * 1.4 + slot * 0.8) * 7;
    ctx.save();
    ctx.translate(x, GROUND_Y + 6);
    ctx.strokeStyle = stalk;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 0.4, -height * 0.5, sway, -height);
    ctx.stroke();
    // leaves
    for (let i = 0; i < 5; i += 1) {
      const t = 0.2 + i * 0.16;
      const side = i % 2 === 0 ? 1 : -1;
      const yy = -height * t;
      ctx.fillStyle = leaf[i % leaf.length];
      ctx.beginPath();
      ctx.moveTo(sway * t, yy);
      ctx.quadraticCurveTo(side * 26 + sway, yy - 16, side * 46 + sway, yy - 34);
      ctx.quadraticCurveTo(side * 20 + sway, yy - 6, sway * t, yy + 4);
      ctx.fill();
    }
    // tassel
    ctx.strokeStyle = '#d9a44c';
    ctx.lineWidth = 2.4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sway, -height);
      ctx.lineTo(sway + i * 6, -height - 20);
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function drawKitchenWall(ctx, stage, worldX, time) {
  if (stage.id !== 'kitchen') return;
  const p = stage.palette;

  // warm tiled wall
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, p.sky[0]);
  gradient.addColorStop(0.6, p.sky[1]);
  gradient.addColorStop(1, p.sky[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  // tiles
  ctx.save();
  ctx.strokeStyle = alpha('#ffb37a', 0.055);
  ctx.lineWidth = 2;
  const tile = 62;
  const ox = (worldX * 0.25) % tile;
  for (let x = -ox; x < VIEW.width + tile; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y - 120);
    ctx.stroke();
  }
  for (let y = 60; y < GROUND_Y - 120; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.restore();

  // hanging pots and a herb line: the kitchen is a working kitchen
  repeat(worldX, 0.4, 260, (x, slot) => {
    const variety = Math.floor(hash(slot * 5.1) * 4);
    ctx.save();
    ctx.translate(x + 80, 0);
    ctx.strokeStyle = alpha('#d9a06a', 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 96 + variety * 12);
    ctx.stroke();
    const y = 96 + variety * 12;
    ctx.fillStyle = ['#b87333', '#c98b46', '#8f5a34', '#d9a05e'][variety];
    ctx.beginPath();
    ctx.ellipse(0, y + 16, 26 - variety * 2, 20, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = alpha('#ffd0a0', 0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, y + 16, 26 - variety * 2, 20, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  });

  // the long worktop and its cabinets, kept low-contrast so the hazards read first
  repeat(worldX, 0.5, 760, (x, slot) => {
    ctx.save();
    ctx.translate(x + 120, GROUND_Y);
    ctx.fillStyle = '#4a2c22';
    rr(ctx, -180, -168, 360, 168, 8);
    ctx.fill();
    // butcher-block top
    ctx.fillStyle = '#6b4526';
    rr(ctx, -188, -168, 376, 20, 6);
    ctx.fill();
    ctx.strokeStyle = alpha('#e8c79a', 0.16);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-180, -158);
    ctx.lineTo(180, -158);
    ctx.stroke();
    // cabinet doors and brass pulls
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = alpha('#1d0f0c', 0.9);
      ctx.lineWidth = 3;
      ctx.strokeRect(-172 + i * 88, -140, 80, 128);
      ctx.fillStyle = '#d9a34a';
      ctx.beginPath();
      ctx.arc(-132 + i * 88, -84, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // a chopping board and jars on the top
    ctx.fillStyle = '#8a5a30';
    rr(ctx, -120, -190, 96, 22, 5);
    ctx.fill();
    ctx.fillStyle = alpha('#c96f45', 0.8);
    for (let i = 0; i < 3; i += 1) {
      rr(ctx, 20 + i * 34, -206, 24, 38, 6);
      ctx.fill();
      ctx.fillStyle = alpha('#f6d9a8', 0.35);
      rr(ctx, 24 + i * 34, -200, 8, 22, 4);
      ctx.fill();
      ctx.fillStyle = alpha('#c96f45', 0.8);
    }
    ctx.restore();
  });

  // a string of dried chillies and garlic along the wall: somebody cooks here
  repeat(worldX, 0.3, 430, (x, slot) => {
    ctx.save();
    ctx.translate(x + 60, 40);
    ctx.strokeStyle = alpha('#c98a5a', 0.5);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-120, 0);
    ctx.quadraticCurveTo(0, 46, 120, 0);
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const t = i / 6;
      const px = -110 + t * 220;
      const py = Math.sin(Math.PI * t) * 40 + 4;
      if (i % 2 === 0) {
        ctx.fillStyle = alpha('#c0392b', 0.75);
        ctx.beginPath();
        ctx.ellipse(px, py + 8, 4, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = alpha('#efe3c8', 0.6);
        ctx.beginPath();
        ctx.arc(px, py + 6, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  });

  // the kitchen's motto, chalked on a board
  repeat(worldX, 0.34, 1560, (x) => {
    ctx.save();
    ctx.translate(x + 210, 250);
    ctx.fillStyle = '#2a1a14';
    rr(ctx, -86, -60, 172, 120, 8);
    ctx.fill();
    ctx.strokeStyle = '#7b4b2a';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = alpha('#ffe9c4', 0.72);
    ctx.textAlign = 'center';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('give thanks', 0, -8);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('(not to the farmer)', 0, 24);
    ctx.restore();
  });

  // a rack of copper above the worktop
  repeat(worldX, 0.42, 520, (x, slot) => {
    ctx.save();
    ctx.translate(x + 90, 150);
    ctx.strokeStyle = alpha('#e8b070', 0.35);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-90, 0);
    ctx.lineTo(90, 0);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const px = -56 + i * 58;
      const size = 20 + ((slot + i) % 3) * 5;
      ctx.strokeStyle = alpha('#e8b070', 0.3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 22);
      ctx.stroke();
      ctx.fillStyle = alpha('#b87333', 0.55);
      ctx.beginPath();
      ctx.ellipse(px, 22 + size * 0.7, size, size * 0.8, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  });

  // window with the last of the daylight
  repeat(worldX, 0.3, 1180, (x) => {
    ctx.save();
    ctx.translate(x + 320, 210);
    ctx.fillStyle = alpha('#ffb060', 0.16);
    rr(ctx, -90, -70, 180, 150, 10);
    ctx.fill();
    ctx.strokeStyle = alpha('#e8b070', 0.4);
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.lineTo(0, 80);
    ctx.moveTo(-90, 6);
    ctx.lineTo(90, 6);
    ctx.stroke();
    ctx.restore();
  });
}

export function drawGround(ctx, stage, worldX, time) {
  const p = stage.palette;

  if (stage.id === 'kitchen') {
    // checkered tile floor in loose perspective
    ctx.fillStyle = p.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    const tileW = 96;
    const ox = (worldX * 1) % (tileW * 2);
    for (let row = 0; row < 3; row += 1) {
      const y = GROUND_Y + row * 48;
      const h = 48;
      for (let x = -ox - tileW * 2; x < VIEW.width + tileW * 2; x += tileW) {
        const dark = ((Math.round((x + ox) / tileW) + row) % 2) === 0;
        ctx.fillStyle = dark ? '#31201d' : '#4d2f27';
        ctx.fillRect(x, y, tileW, h);
      }
    }
    ctx.strokeStyle = alpha('#ffcf9a', 0.18);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 1);
    ctx.lineTo(VIEW.width, GROUND_Y + 1);
    ctx.stroke();
    return;
  }

  // dirt and stubble
  const gradient = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  gradient.addColorStop(0, p.grass);
  gradient.addColorStop(0.16, p.ground);
  gradient.addColorStop(1, p.groundDark);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);

  // furrows that scroll with the run
  ctx.save();
  ctx.strokeStyle = alpha(p.groundDark, 0.55);
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const y = GROUND_Y + 22 + i * 26;
    const offset = (worldX * (i % 2 ? 0.9 : 1)) % 240;
    ctx.beginPath();
    for (let x = -offset - 240; x < VIEW.width + 240; x += 240) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 120, y + 4, x + 240, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // tufts of dry grass along the edge
  repeat(worldX, 1, 58, (x, slot) => {
    const h = 12 + hash(slot * 4.4) * 18;
    const bend = Math.sin(time * 2 + slot) * 3;
    ctx.strokeStyle = alpha(p.grass, 0.85);
    ctx.lineWidth = 2.6;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 6, GROUND_Y + 6);
      ctx.quadraticCurveTo(x + i * 8 + bend, GROUND_Y - h * 0.6, x + i * 10 + bend * 2, GROUND_Y - h);
      ctx.stroke();
    }
  });

  // pebbles
  repeat(worldX, 1, 122, (x, slot) => {
    ctx.fillStyle = alpha(p.groundDark, 0.6);
    ell(ctx, x, GROUND_Y + 40 + hash(slot) * 70, 5 + hash(slot * 2) * 6, 3 + hash(slot * 3) * 3);
    ctx.fill();
  });
}

export function drawForeground(ctx, stage, worldX, time) {
  // dark grass in front of the action, to give the board depth
  const shadeColor = stage.id === 'kitchen' ? '#1a0b09' : '#5b3418';
  ctx.save();
  ctx.globalAlpha = stage.id === 'kitchen' ? 0.55 : 0.42;
  repeat(worldX, 1.35, 46, (x, slot) => {
    const h = 26 + hash(slot * 7.7) * 40;
    const bend = Math.sin(time * 2.4 + slot * 1.3) * 5;
    ctx.strokeStyle = shadeColor;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height + 8);
    ctx.quadraticCurveTo(x + bend, VIEW.height - h * 0.6, x + bend * 2.2, VIEW.height - h);
    ctx.stroke();
  });
  ctx.restore();
}

/** A distant barn on the title screen, lit by the same low sun. */
export function drawBarnPortrait(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6d3620';
  rr(ctx, -140, -130, 280, 140, 8);
  ctx.fill();
  ctx.fillStyle = '#4c2415';
  polygon(ctx, [[-158, -130], [-88, -204], [88, -204], [158, -130]]);
  ctx.fill();
  ctx.fillStyle = '#f4e2c0';
  ctx.fillRect(-46, -78, 92, 88);
  ctx.fillStyle = '#4c2415';
  ctx.fillRect(-38, -70, 76, 80);
  ctx.strokeStyle = alpha('#f4e2c0', 0.8);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-38, -70);
  ctx.lineTo(38, 10);
  ctx.moveTo(38, -70);
  ctx.lineTo(-38, 10);
  ctx.stroke();
  ctx.restore();
}
