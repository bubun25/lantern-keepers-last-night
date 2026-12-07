# The Lantern Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bubun25/lantern-keepers-last-night/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bubun25/lantern-keepers-last-night/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point and click adventure about one lamp, one map, and the boats out at sea.

The lighthouse flame went out at dusk, and the fishing boats are still out.
You are Nara, the young lantern keeper. Light the lamp before dawn — or the
boats will not find their way home.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network: every
file the game loads sits under `game/`.

- **Click a glowing spot** to walk there. The cursor tells you what answers.
- **Click an item** in the inventory strip, then click a spot, to use it there.
- **Talk to the old fisherman.** He remembers what you did — and what you gave him.
- Solve it in order: the locked door, the guarded oil, the dry lamp. Then strike a match.

## The game

- `game/index.html` — the page.
- `game/src/config.js` — the canvas, the palette, the items and the hotspots.
- `game/src/world.js` — the state and the puzzle: door, fisherman, barrel, lamp, stall.
- `game/src/dialogue.js` — every line anyone says.
- `game/src/art.js` — the whole scene, drawn in code: dusk sky, sea, lighthouse, village.
- `game/src/input.js` — the mouse and the keyboard.
- `game/src/audio.js` — the sounds, synthesized with WebAudio.
- `game/src/shots.js` — the three scenes the screenshots are taken from.
- `game/src/main.js` — the game loop.

`screenshots/` holds three frames of the game itself: the night begins, the old
man talks, and the lamp is lit.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then serve `out/game/` with any static server and open `index.html`.
