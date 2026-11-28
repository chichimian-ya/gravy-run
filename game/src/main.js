// main.js — boots the canvas, runs the fixed-step loop, and hands each scene to its renderer.
// The game is one page and no network: everything below is drawn from the files beside it.

import { GROUND_Y, PLAYER, STEP, VIEW } from './config.js';
import { Input } from './input.js';
import { Run } from './game.js';
import { Fx } from './fx.js';
import { GameAudio } from './audio.js';
import {
  drawSky, drawHills, drawFarmBuildings, drawTrees, drawCornRows,
  drawKitchenWall, drawFence, drawGround, drawForeground,
} from './render/scenery.js';
import { drawHazard } from './render/props.js';
import { drawTurkey } from './render/turkey.js';
import { drawFarmer } from './render/farmer.js';
import { drawHud, drawSpeedLines } from './render/hud.js';
import { drawTitle, drawCaught, drawEscaped, drawPaused } from './render/screens.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'gravyrun.best.v1';

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input();
    this.fx = new Fx();
    this.audio = new GameAudio();
    this.scene = 'title';
    this.paused = false;
    this.time = 0;
    this.accumulator = 0;
    this.lastFrame = 0;
    this.best = this.loadBest();
    this.mutedFor = 0;
    this.run = new Run({ seed: 7, onEvent: (type, data) => this.onRunEvent(type, data) });
    this.input.firstInput = () => this.audio.unlock();
    this.loop = this.loop.bind(this);
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    if (this.run.scoreValue <= this.best) return;
    this.best = this.run.scoreValue;
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      /* private browsing: the score just is not remembered */
    }
  }

  startRun() {
    this.run.seed = Math.floor(Math.random() * 1e9);
    this.run.reset();
    this.fx.reset();
    this.audio.resetMusic();
    this.scene = 'playing';
    this.paused = false;
    this.audio.unlock();
  }

  boot() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      // A posed still for the screenshots: one real render of a real run, then hold it.
      this.time = 4.2;
      stageShot(this, shot);
      this.render();
      window.requestAnimationFrame(() => {
        this.render();
      });
      return;
    }
    window.requestAnimationFrame((now) => {
      this.lastFrame = now;
      this.loop(now);
    });
  }

  loop(now) {
    const dt = Math.min(0.06, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    this.accumulator += dt;
    let guard = 0;
    while (this.accumulator >= STEP && guard < 6) {
      this.update(STEP);
      this.accumulator -= STEP;
      guard += 1;
    }
    if (guard === 6) this.accumulator = 0;
    this.render();
    window.requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.time += dt;
    this.fx.update(dt);
    if (this.mutedFor > 0) this.mutedFor = Math.max(0, this.mutedFor - dt);

    if (this.input.took('mute')) {
      const muted = this.audio.toggleMute();
      this.mutedFor = muted ? 1.6 : 0;
    }

    if (this.scene === 'title') {
      if (this.input.took('start') || this.input.took('jump')) this.startRun();
    } else if (this.scene === 'playing') {
      if (this.input.took('pause')) this.paused = !this.paused;
      if (!this.paused) {
        this.run.update(dt, this.input);
        this.audio.update(dt, true);
      }
    } else {
      if (this.input.took('restart') || this.input.took('start') || this.input.took('jump')) this.startRun();
    }

    this.input.tick(dt);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (this.scene === 'title') {
      drawTitle(ctx, this, this.time);
      if (this.mutedFor > 0) this.drawMuted(ctx);
      return;
    }

    this.drawWorld(ctx);

    if (this.scene === 'caught') drawCaught(ctx, this.run, this.time);
    else if (this.scene === 'escaped') drawEscaped(ctx, this.run, this.time);
    else if (this.paused) drawPaused(ctx);

    if (this.mutedFor > 0) this.drawMuted(ctx);
  }

  drawWorld(ctx) {
    const run = this.run;
    const stage = run.stage;
    const worldX = run.player.worldX;
    const shake = this.fx.shakeOffset;

    ctx.save();
    ctx.translate(shake.x, shake.y);

    drawSky(ctx, stage, this.time);
    drawHills(ctx, stage, worldX);
    drawFarmBuildings(ctx, stage, worldX);
    drawTrees(ctx, stage, worldX, this.time);
    drawKitchenWall(ctx, stage, worldX, this.time);
    drawCornRows(ctx, stage, worldX, this.time);
    drawFence(ctx, stage, worldX);
    drawGround(ctx, stage, worldX, this.time);

    // the oven stands behind its fire, so fire jets go down first
    for (const hazard of run.hazards) {
      if (hazard.kind === 'fire') drawHazard(ctx, hazard, run.screenX(hazard.x), this.time, stage);
    }
    for (const hazard of run.hazards) {
      if (hazard.kind !== 'fire') drawHazard(ctx, hazard, run.screenX(hazard.x), this.time, stage);
    }

    drawFarmer(ctx, run.screenX(worldX - run.farmer.gap) - 40, GROUND_Y, run.farmer, this.time, {
      pressure: run.farmer.pressure,
    });

    drawTurkey(ctx, PLAYER.screenX, run.player.y, run.player, this.time);

    drawForeground(ctx, stage, worldX, this.time);
    this.fx.draw(ctx);
    ctx.restore();

    if (this.scene === 'playing' && !this.paused) {
      drawSpeedLines(ctx, run, this.time);
      drawHud(ctx, run, this.time);
    }
    this.fx.drawFlash(ctx);
  }

  drawMuted(ctx) {
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,246,226,.75)';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('MUTED  ·  M', VIEW.width - 40, VIEW.height - 22);
    ctx.restore();
  }

  onRunEvent(type, data) {
    const run = this.run;
    switch (type) {
      case 'jump':
        this.audio.jump();
        break;
      case 'flap':
        this.audio.flap();
        this.fx.dust(PLAYER.screenX, run.player.y, 4);
        break;
      case 'land':
        this.audio.land();
        this.fx.dust(PLAYER.screenX, run.player.y, 6);
        break;
      case 'dash':
        this.audio.dash();
        this.fx.dust(PLAYER.screenX - 24, run.player.y, 9);
        break;
      case 'slide':
        this.audio.slide();
        break;
      case 'corn':
        this.audio.corn();
        this.fx.sparkle(run.screenX(data.x), data.y);
        break;
      case 'hit':
        this.audio.hit();
        this.fx.feathers(PLAYER.screenX, run.player.y - 44, 11);
        this.fx.shake = 1;
        this.fx.flash = 0.9;
        this.fx.flashColor = '#ff5a2a';
        break;
      case 'throw':
        this.audio.throwKnife();
        break;
      case 'stage':
        this.audio.stage();
        this.audio.resetMusic();
        break;
      case 'caught':
        this.audio.caught();
        this.scene = 'caught';
        this.saveBest();
        break;
      case 'escaped':
        this.audio.escaped();
        this.scene = 'escaped';
        this.saveBest();
        break;
      default:
        break;
    }
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
game.boot();

export { game };
