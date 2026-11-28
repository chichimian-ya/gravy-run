# Gravy Run

A turkey escape game. One bird, one farm, one very hot oven: run flat out from the farmyard
through the cornfield and into the kitchen, jumping the hay bales, sliding under the cleavers,
and staying ahead of the farmer's pitchfork.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/chichimian-ya/gravy-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/chichimian-ya/gravy-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

![The kitchen, at speed](screenshots/1-kitchen-run.jpg)

## Play it

```sh
node serve.ts            # then open http://localhost:8080
```

`game/` is plain static files: `game/index.html` and the ES modules under `game/src/`. Any static
HTTP server will do — there is no build step and the game makes no network request.

**Controls** — `Space` / `↑` jump (press again in the air to flap), `↓` slide under the hanging
cleavers, `Shift` dash for daylight when the fork gets close, `M` mute, `P` pause.
Reach the gate at 1250 m to get away; three good hits and the farmer has you.

## How it is put together

| file | what it does |
| --- | --- |
| `game/src/main.js` | boots the canvas, fixed-step loop, scene routing |
| `game/src/game.js` | one run: speed, metres, score, lives, collisions, stage changes |
| `game/src/player.js` | the turkey's running, jumping, flapping, sliding, dashing |
| `game/src/farmer.js` | the chase: the ground he closes is the turkey's life |
| `game/src/hazards.js` | knives, cleavers, fire, bales, fences, corn |
| `game/src/spawner.js` | lays the track ahead, pattern by pattern |
| `game/src/stages.js` | farmyard, cornfield, kitchen: palette, hazards, pace |
| `game/src/render/*` | scenery, turkey, farmer, props, HUD, screens |
| `game/src/shots.js` | the poses the screenshots were taken from |

Screenshots are real renders of that code, taken in a headless browser at `?shot=<pose>`:
`title`, `farm`, `kitchen`, `caught`, `escaped`.

## Handing it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

writes `out/game`, `out/screenshots` and the `out/dossier.json` the judge reads, using the
vendored `vendor/makefun-game.ts` unchanged from the kit.

MIT licensed.
