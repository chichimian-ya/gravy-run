// config.js — every number that tunes the run, in one place.
// The game is drawn on a fixed 1280x800 board and scaled by CSS, so world units are board pixels.

export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 654;          // the feet line: every standing thing rests here
export const PX_PER_M = 24;
export const GOAL_M = 1250;           // metres to the gate: reach it and the turkey gets away
export const STEP = 1 / 60;           // fixed simulation step

export const PLAYER = {
  screenX: 352,        // where the turkey sits on screen; the world scrolls under it
  bodyW: 52,
  bodyH: 82,
  slideH: 40,
  gravity: 2850,
  jumpVel: -1095,
  flapVel: -900,       // the second, weaker jump of a double-flap
  jumpCut: 0.45,       // releasing jump early cuts the rise to this fraction
  coyote: 0.10,
  buffer: 0.12,
  dashSpeed: 1040,
  dashTime: 0.19,
  dashCooldown: 1.55,
  slideMin: 0.28,
  staggerTime: 0.85,
  invuln: 1.2,
};

export const RUN = { baseSpeed: 470, topSpeed: 672, rampPerM: 0.15 };

export const FARMER = {
  gap: 330,            // board pixels between the turkey and the pitchfork
  maxGap: 440,
  drift: 24,           // he falls back this much per second when nothing goes wrong
  stumble: 130,        // a hit lets him close this much
  dashGain: 88,        // a dash buys this much daylight
  danger: 150,         // inside this the fork is close enough to flash a warning
  catch: 6,
};

export const LIVES = 3;

export const SCORE = { corn: 25, metre: 1, comboStep: 0.12, comboMax: 3, escape: 2000 };

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
