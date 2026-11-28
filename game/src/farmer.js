// farmer.js — the chase. He is not an obstacle but a pressure: the space he has closed
// is the turkey's life, so every stumble hands him ground and every dash buys it back.

import { FARMER, clamp } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.gap;
    this.runPhase = 0;
    this.lungeT = 0;      // a visible jab of the pitchfork after a hit
    this.throwT = 0;      // winds up when a knife is thrown, for the animation only
    this.shoutT = 0;
  }

  update(dt, speed) {
    this.gap = clamp(this.gap + FARMER.drift * dt, 0, FARMER.maxGap);
    this.runPhase += (speed * dt) / 32;
    this.lungeT = Math.max(0, this.lungeT - dt);
    this.throwT = Math.max(0, this.throwT - dt);
    this.shoutT = Math.max(0, this.shoutT - dt);
  }

  /** A hit: the fork comes down and he gains the ground the turkey lost. */
  stumble() {
    this.gap = Math.max(0, this.gap - FARMER.stumble);
    this.lungeT = 0.55;
    this.shoutT = 0.9;
  }

  /** A dash: daylight. */
  giveGround(px) {
    this.gap = clamp(this.gap + px, 0, FARMER.maxGap);
  }

  /** A knife leaves his hand (or his kitchen window): wind him up. */
  throwKnife() {
    this.throwT = 0.4;
  }

  get caught() { return this.gap <= FARMER.catch; }

  /** 0 when he is far back, 1 when the fork is at the turkey's tail feathers. */
  get pressure() {
    const near = FARMER.danger + 130;
    return clamp((near - this.gap) / near, 0, 1);
  }
}
