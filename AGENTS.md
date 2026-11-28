# Working in this repository

Gravy Run is a browser game for make.fun's turkey escape bounty. These are the rules the agent
that built it worked under, kept here so the next session starts from the same place.

## Shape of the thing

- `game/` is the game. It ships as it stands: no bundler, no npm dependency, no network request.
  `game/index.html` is the only page; everything it loads is an ES module under `game/src/`.
- `main.ts` is the hand-in program (Node 22, standard library only). It copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` is the kit's copy. Never edit it: the gate rebuilds the dossier with
  its own copy and compares the two byte for byte.

## How to change the game

1. One job per module, and the file name says which job. New behaviour goes in the module that
   already owns that behaviour; do not grow `main.js`.
2. Keep simulation out of rendering: `player.js`, `farmer.js`, `game.js`, `spawner.js` must not
   touch a canvas, and `render/*` must not change game state.
3. Tune numbers in `src/config.js`, not at the call site.
4. Every new hazard needs a draw function in `render/props.js` and a hit box in `hazards.js`,
   and the box must be a little tighter than the art.
5. Text drawn on the canvas is English, Georgia, and must stay inside its panel.

## Checks before handing in

```sh
node --check game/src/*.js          # every module parses on its own
node serve.ts                       # play it in a real browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node ../kit/cli/makefun.mjs check --kit ../kit --repo . --transcripts ../transcripts.tar.gz
```

Screenshots come from the game itself, never from an image editor:

```sh
msedge --headless=new --window-size=1280,800 --screenshot=shot.png "http://localhost:8080/?shot=kitchen"
```
