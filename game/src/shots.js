// shots.js — the poses the screenshots are taken from. Each one builds a real run, steps it,
// and freezes it, so every picture is a render of the game's own code and nothing else.

import { GROUND_Y, PLAYER, PX_PER_M } from './config.js';
import { createHazard } from './hazards.js';

const screenAt = (playerX, offset) => playerX + offset;

/**
 * Puts the game into one of the four posed states.
 * name: 'title' | 'farm' | 'kitchen' | 'caught' | 'escaped'
 */
export function stageShot(game, name) {
  const run = game.run;

  if (name === 'title') {
    game.scene = 'title';
    return run;
  }

  run.reset();
  game.scene = 'playing';

  if (name === 'farm') {
    // mid-farmyard: running, a knife levelled at it, the farmer three strides back
    run.player.worldX = 268 * PX_PER_M;
    run.metres = 268;
    run.lives = 3;
    run.corn = 9;
    run.combo = 1.6;
    run.score = 4280;
    run.speed = 508;
    run.stageIndex = 0;
    run.player.runPhase = 2.4;
    run.player.y = GROUND_Y;
    run.player.onGround = true;
    run.farmer.gap = 218;
    run.farmer.runPhase = 3.4;
    run.farmer.lungeT = 0.2;
    place(run, [
      ['bale', 300], ['bale', 560], ['knife', 214, { high: true, y: GROUND_Y - 148 }],
      ['corn', 236, { y: GROUND_Y - 148 }], ['corn', 288, { y: GROUND_Y - 176 }], ['corn', 340, { y: GROUND_Y - 148 }],
      ['fence', 700], ['knife', 860, { high: false, y: GROUND_Y - 300 }],
    ]);
    game.fx.dust(screenAt(PLAYER.screenX, -46), GROUND_Y - 12, 6);
    return run;
  }

  if (name === 'kitchen') {
    // the kitchen: the oven open, a cleaver hanging, the fork a hand's width away
    run.player.worldX = 1032 * PX_PER_M;
    run.metres = 1032;
    run.lives = 2;
    run.corn = 21;
    run.combo = 2.2;
    run.score = 21470;
    run.speed = 622;
    run.stageIndex = 2;
    run.player.runPhase = 0.7;
    run.farmer.gap = 238;
    run.farmer.runPhase = 5.1;
    run.farmer.lungeT = 0.42;
    run.farmer.shoutT = 0.7;
    place(run, [
      ['fire', 330], ['cleaver', 640], ['knife', 820, { high: true, y: GROUND_Y - 210 }],
      ['corn', 214, { y: GROUND_Y - 156 }], ['corn', 266, { y: GROUND_Y - 186 }],
      ['knife', -320, { high: false, y: GROUND_Y - 150 }],
    ]);
    game.fx.embers(screenAt(PLAYER.screenX, 250), GROUND_Y - 120, 14);
    return run;
  }

  if (name === 'caught') {
    run.player.worldX = 812 * PX_PER_M;
    run.metres = 812;
    run.lives = 0;
    run.corn = 17;
    run.score = 15120;
    run.speed = 588;
    run.stageIndex = 1;
    run.player.staggerT = 0.6;
    run.farmer.gap = 10;
    run.farmer.lungeT = 0.5;
    run.finished = 'caught';
    place(run, [['bale', 210], ['knife', -60, { high: false }], ['corn', 420, { y: GROUND_Y - 150 }]]);
    game.scene = 'caught';
    return run;
  }

  if (name === 'escaped') {
    run.player.worldX = 1262 * PX_PER_M;
    run.metres = 1262;
    run.score = 27890;
    run.corn = 34;
    run.lives = 2;
    run.player.runPhase = 1.2;
    run.stageIndex = 2;
    run.finished = 'escaped';
    game.scene = 'escaped';
    return run;
  }

  return run;
}

function place(run, list) {
  for (const [kind, offset, options] of list) {
    const hazard = createHazard(kind, run.player.worldX + offset, options ?? {});
    if (kind === 'knife' && options?.y !== undefined) hazard.y = options.y;
    run.hazards.push(hazard);
  }
}

export const SHOT_NAMES = ['title', 'farm', 'kitchen', 'caught', 'escaped'];
