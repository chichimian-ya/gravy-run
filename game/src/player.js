// player.js — the turkey: running, jumping, flapping, sliding, dashing and stumbling.
// Pure simulation, no drawing: see render/turkey.js for the bird itself.

import { GROUND_Y, PLAYER, clamp, approach } from './config.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.worldX = 0;
    this.y = GROUND_Y;          // feet
    this.vy = 0;
    this.onGround = true;
    this.jumpsLeft = 2;
    this.coyoteT = 0;
    this.sliding = false;
    this.slideT = 0;
    this.dashT = 0;
    this.dashCd = 0;
    this.staggerT = 0;
    this.invulnT = 0;
    this.runPhase = 0;
    this.jumpCutDone = false;
    this.tilt = 0;
    this.animT = 0;
    this.lastEvent = null;      // 'jump' | 'flap' | 'dash' | 'land' | 'hit' | 'slide'
  }

  get height() { return this.sliding ? PLAYER.slideH : PLAYER.bodyH; }
  get top() { return this.y - this.height; }
  get left() { return this.worldX - PLAYER.bodyW / 2; }
  get right() { return this.worldX + PLAYER.bodyW / 2; }
  get dashing() { return this.dashT > 0; }
  get staggering() { return this.staggerT > 0; }

  /** One fixed step. `speed` is the world's running speed in board px per second. */
  update(dt, speed, input) {
    this.animT += dt;
    this.lastEvent = null;

    if (this.invulnT > 0) this.invulnT = Math.max(0, this.invulnT - dt);
    if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - dt);
    if (this.staggerT > 0) this.staggerT = Math.max(0, this.staggerT - dt);
    if (this.coyoteT > 0) this.coyoteT = Math.max(0, this.coyoteT - dt);

    // --- ground and air movement -------------------------------------------------
    let advance = speed;
    if (this.dashT > 0) {
      this.dashT = Math.max(0, this.dashT - dt);
      advance += PLAYER.dashSpeed;
    }
    if (this.staggering) advance *= 0.82;
    this.worldX += advance * dt;
    this.runPhase += (advance * dt) / 34;

    // --- jump, flap, slide, dash -------------------------------------------------
    const wantJump = input.takeJump();
    if (wantJump && (this.onGround || this.coyoteT > 0 || this.jumpsLeft > 0)) {
      const first = this.onGround || this.coyoteT > 0;
      this.vy = first ? PLAYER.jumpVel : PLAYER.flapVel;
      this.onGround = false;
      this.coyoteT = 0;
      this.sliding = false;
      this.slideT = 0;
      this.jumpsLeft = first ? 1 : this.jumpsLeft - 1;
      this.jumpCutDone = false;
      this.lastEvent = first ? 'jump' : 'flap';
    }

    // Releasing the key early shortens the hop, once: holding it is the full jump.
    if (!input.isDown('jump') && this.vy < 0 && !this.jumpCutDone) {
      this.vy *= PLAYER.jumpCut;
      this.jumpCutDone = true;
    }

    const wantSlide = input.isDown('slide');
    if (wantSlide && this.onGround && !this.sliding && this.dashT === 0) {
      this.sliding = true;
      this.slideT = PLAYER.slideMin;
      this.lastEvent = 'slide';
    }
    if (this.sliding) {
      this.slideT = Math.max(0, this.slideT - dt);
      if (!wantSlide && this.slideT <= 0) this.sliding = false;
    }

    if (input.took('dash') && this.dashCd <= 0 && this.staggerT <= 0) {
      this.dashT = PLAYER.dashTime;
      this.dashCd = PLAYER.dashCooldown;
      this.lastEvent = 'dash';
    }

    // --- gravity ----------------------------------------------------------------
    if (!this.onGround) {
      this.vy += PLAYER.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.jumpsLeft = 2;
        this.jumpCutDone = false;
        this.lastEvent = 'land';
        if (this.sliding && this.slideT <= 0 && !wantSlide) this.sliding = false;
      }
    } else {
      this.coyoteT = PLAYER.coyote;
    }

    // A run leans forward; a dash leans harder; a stagger rocks back.
    const targetTilt = this.dashing ? 0.22 : this.staggering ? -0.18 : 0;
    this.tilt = approach(this.tilt, targetTilt, dt * 3);
    this.y = clamp(this.y, 0, GROUND_Y);
  }

  /** Takes a hit: stumble, lose the protection of a moment, and let the farmer close in. */
  hit() {
    this.staggerT = PLAYER.staggerTime;
    this.invulnT = PLAYER.invuln;
    this.sliding = false;
    this.lastEvent = 'hit';
  }
}
