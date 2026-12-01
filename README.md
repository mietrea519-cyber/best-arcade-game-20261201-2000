# EMBERLIGHT

[![best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/mietrea519-cyber/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/mietrea519-cyber/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game for the [best-arcade-game-20261201-2000 competition](https://make.fun/c/best-arcade-game-20261201-2000): you are a little lantern
harvesting glowing embers in a night field while shadow wraiths hunt your
light. One rule learned in ten seconds — never let the dark touch you — and a
hundred waves to master: chain embers into a combo, grab an ember beside a
wraith for a BRAVE bonus, and catch a flare star to turn the hunt around.

## How to play

- **Steer** with WASD / arrow keys, or hold the mouse button and point.
- **Harvest embers** to clear each wave's quota and open the next wave.
- **Chain embers** quickly to raise your combo multiplier (up to x8).
- **BRAVE bonus**: an ember grabbed within a wraith's reach pays extra.
- **Flare star**: touch one and for 4 seconds the wraiths flee — and touching
  them scores +100 each.
- **3 lanterns** (lives). Lose one when a wraith touches you; a fresh lantern
  arrives every 4th wave. Wave clear pays a bonus.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | steer the lantern |
| Mouse (hold) | steer toward the pointer |
| Enter / Space / click | start |
| R | instant restart |
| P / Esc | pause |
| M | mute |

## Run it

Open `game/index.html` in a desktop browser, or serve `game/` with any
static server. No build step, no network requests — every file the game loads
lives under `game/`, and all sounds are synthesized in the browser.

## Layout

- `game/index.html` — the page
- `game/styles.css` — page chrome
- `game/src/config.js` — tuning constants (speeds, scores, waves)
- `game/src/rng.js` — seeded random numbers
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/input.js` — keyboard + mouse
- `game/src/entities.js` — lantern, embers, wraiths, flare, sparks, popups
- `game/src/render.js` — all drawing: field, sprites, HUD, screens
- `game/src/game.js` — states, loop, scoring, waves, collisions
- `game/src/main.js` — bootstrap and screenshot staging (`?shot=title|cover|action|over`)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output dir and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — make.fun's dossier library, copied from the kit

## License

MIT — see [LICENSE](LICENSE).
