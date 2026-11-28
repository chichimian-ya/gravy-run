// hazards.js — everything that can end the run, in world space: the carving knives and
// cleavers, the hay bales and fences, the oven's fire jet, and the corn that pays for it all.
// Motion and hit boxes live here; the drawing lives in render/props.js.

import { GROUND_Y, VIEW } from './config.js';

export const KNIFE_LOW = { w: 62, h: 44, y: GROUND_Y - 74 };    // jump it
export const KNIFE_HIGH = { w: 62, h: 44, y: GROUND_Y - 122 };  // slide under it
export const CLEAVER = { w: 74, h: 150, y: GROUND_Y - 254 };    // hanging: never jump into it
export const FIRE = { w: 152, h: 98, y: GROUND_Y - 98 };        // the oven door, open
export const BALE = { w: 80, h: 76, y: GROUND_Y - 76 };
export const FENCE = { w: 104, h: 56, y: GROUND_Y - 56 };
export const CORN = { w: 34, h: 42 };

let nextId = 1;

/**
 * Builds one hazard. `x` is the world x of its centre.
 * kind: knife | cleaver | fire | bale | fence | corn
 */
export function createHazard(kind, x, options = {}) {
  const base = { id: nextId++, kind, x, phase: options.phase ?? Math.random() * Math.PI * 2, dead: false, hitFlash: 0 };

  switch (kind) {
    case 'knife':
      return { ...base, ...(options.high ? KNIFE_HIGH : KNIFE_LOW), y: options.y ?? (options.high ? KNIFE_HIGH.y : KNIFE_LOW.y), vx: options.vx ?? -400, spin: -6.2, taken: false };
    case 'cleaver':
      return { ...base, ...CLEAVER, sway: options.sway ?? 0.34 };
    case 'fire':
      return { ...base, ...FIRE, oven: true };
    case 'bale':
      return { ...base, ...BALE };
    case 'fence':
      return { ...base, ...FENCE };
    case 'corn':
      return { ...base, ...CORN, y: options.y ?? GROUND_Y - 120, taken: false };
    default:
      throw new Error(`unknown hazard: ${kind}`);
  }
}

export function updateHazard(hazard, dt) {
  if (hazard.kind === 'knife') {
    hazard.x += hazard.vx * dt;
    hazard.phase += dt * hazard.spin;
  } else if (hazard.kind === 'corn') {
    hazard.phase += dt * 2.4;
  } else if (hazard.kind === 'cleaver') {
    hazard.phase += dt * 1.9;
  }
}

/** The box a hit is judged on: a little tighter than the art, so near misses feel fair. */
export function hitboxOf(hazard) {
  const pad = 7;
  if (hazard.kind === 'knife') {
    return { left: hazard.x - hazard.w / 2 + 6, right: hazard.x + hazard.w / 2 - 6, top: hazard.y + 10, bottom: hazard.y + hazard.h - 8 };
  }
  if (hazard.kind === 'cleaver') {
    return { left: hazard.x - hazard.w / 2 + pad, right: hazard.x + hazard.w / 2 - pad, top: 0, bottom: hazard.y + hazard.h - 12 };
  }
  if (hazard.kind === 'corn') {
    return { left: hazard.x - 20, right: hazard.x + 20, top: hazard.y - 22, bottom: hazard.y + 22 };
  }
  return { left: hazard.x - hazard.w / 2 + pad, right: hazard.x + hazard.w / 2 - pad, top: hazard.y + 6, bottom: hazard.y + hazard.h };
}

export function offScreen(hazard, playerX) {
  return hazard.x < playerX - 260 || hazard.x > playerX + VIEW.width * 2.4;
}

/** The oven prop is drawn behind its fire jet, so the jet carries the oven's own x. */
export function ovenAt(hazard) {
  return { x: hazard.x - 26, y: GROUND_Y - 168 };
}
