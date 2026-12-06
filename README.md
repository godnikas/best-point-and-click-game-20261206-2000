# Ember & the Tide-Lantern

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/godnikas/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/godnikas/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point & click adventure in one room, built for the
[make.fun "Make the best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

Night is coming to Gullrock, and the great tide-lantern is dark. You are
Wren, apprentice keeper. Old Maro remembers everything — ask him. Oil the
lantern, find your grandmother's flint striker in the locked sea chest, and
strike a light before dawn, or the storm fleet will never find its way home.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Click the room to explore, talk, and take things. Click an object in your
satchel, then click where to use it. Number keys pick satchel items, Escape
puts an object away. Everything runs offline from static files under `game/`
— no network requests, no build step.

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier`.
- `game/index.html` — the page shell and HUD (dialogue bar, satchel strip).
- `game/css/style.css` — presentation only.
- `game/js/main.js` — boot, game loop, mouse and keyboard input.
- `game/js/art.js` — the painter: the whole room drawn in canvas code.
- `game/js/hotspots.js` — the clickable places of the room.
- `game/js/dialogue.js` — the lines, and Old Maro's memory.
- `game/js/puzzles.js` — the puzzle chain: oil, key, chest, striker, light.
- `game/js/inventory.js` — the satchel strip and its hand-drawn icons.
- `game/js/state.js` — the game's state: flags, inventory, selection.
- `game/js/audio.js` — tiny synthesized sounds (Web Audio, no files).
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged.

## License

MIT — see [LICENSE](LICENSE).
