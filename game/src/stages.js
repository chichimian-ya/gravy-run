// stages.js — the three legs of the escape: the farmyard, the cornfield, the kitchen.
// Each stage brings its own palette, its own hazards and its own reason to be afraid.

import { GOAL_M } from './config.js';

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    tagline: 'Run, bird. Run.',
    from: 0,
    to: 420,
    speed: 470,
    gap: 520,
    weights: { bale: 5, fence: 3, knife: 3, corn: 4 },
    palette: {
      sky: ['#ffe3ae', '#ffb570', '#f08a52'],
      sun: '#fff2c8',
      hillFar: '#c4794c',
      hillNear: '#9c5533',
      tree: '#7c3b22',
      treeLight: '#a75a2f',
      ground: '#b98147',
      groundDark: '#8a5a30',
      grass: '#d8a75c',
      hay: '#e8c06a',
      wood: '#7b4526',
      prop: '#5d3320',
      haze: 'rgba(255,170,110,.22)',
    },
  },
  {
    id: 'cornfield',
    name: 'THE CORNFIELD',
    tagline: 'Twelve rows of nowhere to hide.',
    from: 420,
    to: 870,
    speed: 545,
    gap: 460,
    weights: { bale: 3, fence: 2, knife: 6, cleaver: 3, corn: 4 },
    palette: {
      sky: ['#ffd79a', '#f2a05c', '#c96f45'],
      sun: '#ffe9b0',
      hillFar: '#a9613c',
      hillNear: '#7d4227',
      tree: '#6b3120',
      treeLight: '#96502c',
      ground: '#a87340',
      groundDark: '#7a4c28',
      grass: '#c99a52',
      hay: '#e0b25f',
      wood: '#66381f',
      prop: '#4a2818',
      haze: 'rgba(240,140,90,.24)',
    },
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    tagline: 'Something is already at 425 degrees.',
    from: 870,
    to: GOAL_M,
    speed: 610,
    gap: 400,
    weights: { fire: 5, cleaver: 4, knife: 5, corn: 3 },
    palette: {
      sky: ['#5c2f28', '#7e4234', '#a2543c'],
      sun: '#ffd9a0',
      hillFar: '#4b241f',
      hillNear: '#381916',
      tree: '#2a1310',
      treeLight: '#5a2a20',
      ground: '#4a2a24',
      groundDark: '#331b17',
      grass: '#6b3b2e',
      hay: '#c99356',
      wood: '#4a2a20',
      prop: '#241110',
      haze: 'rgba(255,120,60,.18)',
    },
  },
];

export function stageIndexAt(metres) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (metres >= STAGES[i].from) return i;
  }
  return 0;
}

export function stageAt(metres) {
  return STAGES[stageIndexAt(metres)];
}

/** How far through its own stage the run is, 0..1 — drives the background's mood. */
export function stageProgress(metres) {
  const stage = stageAt(metres);
  return Math.min(1, Math.max(0, (metres - stage.from) / (stage.to - stage.from)));
}
