# The Rainy Study — a point & click mystery

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/chenweibo751-blip/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/chenweibo751-blip/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Rain on the glass, a study gone cold, and a butler who swears he was never
there. You are **Wren Halloway**, consulting detective. Search the painted
study, question **Miso the cat** (he saw everything), and close the case
before the rain stops.

## The case

Three hiding places interlock into one deduction:

1. **Desk drawer** → a torn letter, smelling faintly of lemon.
2. **Crooked painting** → a brass key taped behind Great-Aunt Honoria.
3. **Iron box in the cold fireplace** → a pocket watch, stopped dead.

Then combine what you carry: the **magnifying glass** reads the letter's
invisible ink, and the **notebook** logs the hour the watch died. Either
clue alone is a rumour; together they prove the butler lied.

## How to play

- Click a glowing hotspot — Wren walks over and investigates.
- Click two inventory items to combine them.
- Talk to Miso; his hints track your progress and never repeat.
- Keys `1`–`4` jump to hotspots, `H` help, `M` rain sound, `Esc` closes panels.

## Run it

The game is plain static files with zero dependencies and no network calls:

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static server. `node main.ts` copies
`game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
the `dossier.json` summary with the vendored make.fun library.

## Source layout

| File | Responsibility |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/main.js` | Boot, input, frame loop, HUD, close-up panels |
| `game/src/scene.js` | The painted study, Wren, and Miso — all canvas strokes |
| `game/src/hotspots.js` | The three usable things, the cat, quiet corners |
| `game/src/inventory.js` | Evidence tray, painted icons, item combinations |
| `game/src/dialogue.js` | Every spoken line; the cat's memory |
| `game/src/state.js` | Progress, objective line, screenshot presets |
| `main.ts` | Hands the game in and writes the dossier |
| `vendor/makefun-game.ts` | make.fun's dossier library, copied unchanged |

Built for the [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
point-and-click bounty. MIT licensed.
