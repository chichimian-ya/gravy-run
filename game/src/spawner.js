// spawner.js — lays the track ahead: which hazard comes next, how much room follows it,
// and where a thrown knife has to arrive so that it meets the turkey, not the scenery.

import { GROUND_Y, VIEW } from './config.js';
import { createHazard } from './hazards.js';
import { stageAt } from './stages.js';

/** Small deterministic generator, so a seed replays exactly the same run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Spawner {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.nextX = 0;
    this.lastPattern = '';
  }

  reset(playerX = 0) {
    this.rng = mulberry32(this.seed);
    this.nextX = playerX + 980;   // a breath of empty farm before the first bale
    this.lastPattern = '';
  }

  pick(list) {
    const total = list.reduce((sum, item) => sum + item.weight, 0);
    let roll = this.rng() * total;
    for (const item of list) {
      roll -= item.weight;
      if (roll <= 0) return item.name;
    }
    return list[list.length - 1].name;
  }

  /** Fills hazards with everything between the last spawn and the far edge of the screen. */
  update(run) {
    const horizon = run.player.worldX + VIEW.width + 260;
    while (this.nextX < horizon) {
      this.place(run, this.nextX);
    }
  }

  place(run, x) {
    const stage = stageAt(run.metres);
    const weights = Object.entries(stage.weights)
      .filter(([key]) => key !== 'corn')
      .map(([name, weight]) => ({ name, weight }));
    const choice = this.pick(weights);

    // Never the same trial twice in a row: variety is most of what a runner has.
    const name = choice === this.lastPattern && this.rng() < 0.55 ? this.pick(weights.filter((w) => w.name !== choice)) : choice;
    this.lastPattern = name;

    let consumed = 0;
    switch (name) {
      case 'bale':
        run.hazards.push(createHazard('bale', x));
        consumed = 330;
        // a pair has to be clearable in one jump, so they sit close together
        if (this.rng() < 0.35) run.hazards.push(createHazard('bale', x + 168));
        break;
      case 'fence':
        run.hazards.push(createHazard('fence', x));
        consumed = 340;
        break;
      case 'knife': {
        const pattern = this.rng();
        if (pattern < 0.45) {
          x = run.throwKnife(false);
          consumed = 360;
        } else if (pattern < 0.78) {
          x = run.throwKnife(true);
          consumed = 370;
        } else {
          run.throwKnife(false);
          x = run.throwKnife(false, 300);
          consumed = 460;
        }
        break;
      }
      case 'cleaver':
        run.hazards.push(createHazard('cleaver', x));
        consumed = 520;      // you need the air back after a slide
        break;
      case 'fire':
        run.hazards.push(createHazard('fire', x));
        consumed = 470;
        break;
      default:
        consumed = 320;
    }

    // Corn in the gaps, and a high line of it over anything you have to jump.
    const cornRoll = this.rng();
    if (cornRoll < 0.5) {
      const count = 4 + Math.floor(this.rng() * 3);
      const high = this.rng() < 0.5;
      for (let i = 0; i < count; i += 1) {
        const t = i / (count - 1);
        const y = high ? GROUND_Y - 150 - Math.sin(t * Math.PI) * 78 : GROUND_Y - 96;
        run.hazards.push(createHazard('corn', x + 120 + i * 74, { y }));
      }
    }

    const stageGap = stage.gap;
    const tighten = Math.min(70, run.metres * 0.05);
    this.nextX = x + Math.max(300, consumed) + stageGap - tighten + this.rng() * 90;
  }
}
