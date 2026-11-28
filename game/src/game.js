// game.js — one run of the escape: speed, metres, score, lives, stage changes, collisions.
// It owns the world; main.js owns the scene the world is shown in.

import { FARMER, GOAL_M, LIVES, PLAYER, PX_PER_M, RUN, SCORE, VIEW } from './config.js';
import { Player } from './player.js';
import { Farmer } from './farmer.js';
import { Spawner } from './spawner.js';
import { hitboxOf, offScreen, updateHazard, createHazard } from './hazards.js';
import { stageAt, stageIndexAt } from './stages.js';

const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

export class Run {
  constructor(options = {}) {
    this.seed = options.seed ?? 1;
    this.onEvent = options.onEvent ?? (() => {});
    this.player = new Player();
    this.farmer = new Farmer();
    this.spawner = new Spawner(this.seed);
    this.reset();
  }

  reset() {
    this.player.reset();
    this.farmer.reset();
    this.spawner = new Spawner(this.seed);
    this.spawner.reset(this.player.worldX);
    this.hazards = [];
    this.lives = LIVES;
    this.score = 0;
    this.combo = 1;
    this.corn = 0;
    this.elapsed = 0;
    this.stageIndex = 0;
    this.banner = null;
    this.finished = null;      // null while running, 'caught' or 'escaped' at the end
    this.speed = RUN.baseSpeed;
    this.shake = 0;
    this.flash = 0;
    this.metres = 0;
  }

  get stage() { return stageAt(this.metres); }

  /**
   * Throws a knife in from beyond the right edge at a fixed, fast speed.
   * Returns the world x where it will cross the turkey's path, so the spawner can
   * leave the right amount of road after it.
   */
  throwKnife(high, extraLead = 0) {
    const lead = VIEW.width + 120 + extraLead;
    const vx = -(880 + this.speed * 0.25);
    const startX = this.player.worldX + lead;
    const meet = this.player.worldX + (this.speed * lead) / (this.speed - vx);
    this.hazards.push(createHazard('knife', startX, { high, vx, phase: Math.random() * 6.28 }));
    this.farmer.throwKnife();
    this.onEvent('throw', { high });
    return meet;
  }

  update(dt, input) {
    if (this.finished) return;
    this.elapsed += dt;

    // Speed creeps up with the distance: the farm gives way to a sprint.
    this.speed = Math.min(RUN.topSpeed, RUN.baseSpeed + this.metres * RUN.rampPerM);

    this.player.update(dt, this.speed, input);
    this.farmer.update(dt, this.speed);
    this.spawner.update(this);

    const previousMetres = this.metres;
    this.metres = this.player.worldX / PX_PER_M;
    this.score += (this.metres - previousMetres) * SCORE.metre;

    if (this.player.lastEvent === 'dash') {
      this.farmer.giveGround(FARMER.dashGain);
      this.onEvent('dash');
    }
    if (this.player.lastEvent === 'jump' || this.player.lastEvent === 'flap') this.onEvent(this.player.lastEvent);
    if (this.player.lastEvent === 'land') this.onEvent('land');
    if (this.player.lastEvent === 'slide') this.onEvent('slide');

    this.resolveHazards(dt);

    const stageNow = stageIndexAt(this.metres);
    if (stageNow !== this.stageIndex) {
      this.stageIndex = stageNow;
      this.banner = { title: this.stage.name, sub: this.stage.tagline, t: 2.4 };
      this.onEvent('stage', { stage: this.stage });
    }
    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
    }

    this.shake = Math.max(0, this.shake - dt * 3.4);
    this.flash = Math.max(0, this.flash - dt * 2.6);

    if (this.lives <= 0 || this.farmer.caught) {
      this.finished = 'caught';
      this.onEvent('caught');
    } else if (this.metres >= GOAL_M) {
      this.finished = 'escaped';
      this.score += SCORE.escape;
      this.onEvent('escaped');
    }
  }

  resolveHazards(dt) {
    const player = this.player;
    const body = {
      left: player.left + 9,
      right: player.right - 9,
      top: player.top + 6,
      bottom: player.y - 2,
    };

    for (const hazard of this.hazards) {
      updateHazard(hazard, dt);
      if (hazard.dead) continue;

      if (hazard.kind === 'corn') {
        if (!hazard.taken && overlaps(body, hitboxOf(hazard))) {
          hazard.taken = true;
          hazard.dead = true;
          this.corn += 1;
          this.combo = Math.min(SCORE.comboMax, this.combo + SCORE.comboStep * 0.35);
          this.score += SCORE.corn * this.combo;
          this.onEvent('corn', { x: hazard.x, y: hazard.y });
        }
        continue;
      }

      if (player.invulnT > 0) continue;
      if (!overlaps(body, hitboxOf(hazard))) continue;

      // A hit: stumble, lose a life, hand the farmer ground, and give the moment back.
      hazard.hitFlash = 0.3;
      this.lives -= 1;
      this.combo = 1;
      this.player.hit();
      this.farmer.stumble();
      this.shake = 1;
      this.flash = 0.8;
      this.onEvent('hit', { kind: hazard.kind, x: hazard.x, y: hazard.y });
      if (hazard.kind !== 'fire') hazard.dead = true;
    }

    this.hazards = this.hazards.filter((hazard) => !hazard.dead && !offScreen(hazard, player.worldX));
  }

  get distanceMetres() { return Math.floor(this.metres); }

  get scoreValue() { return Math.floor(this.score); }

  /** Screen x of a world x, given the camera that follows the turkey. */
  screenX(worldX) { return worldX - this.player.worldX + PLAYER.screenX; }
}
