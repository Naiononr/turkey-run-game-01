# Gobble Run — A Turkey Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Naiononr/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Naiononr/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming — and Gobbles the turkey is **not** on the menu. **Gobble Run** is a side-scrolling escape runner: sprint 1,500 m from Happy Harvest Farm to the Freedom Forest while Farmer Brown chases you with a carving knife in hand. Hurdle fences, hay bales and the farm dog; duck under the swinging carving knife and slide past the roasting oven; grab corn and pumpkin pie for points. Cross three zones — the Farmyard, the Cornfield and the Kitchen Yard — as the pace keeps rising. The farmer trips over his own fences, but if he gets close enough he grabs: three lives is all you get. Reach the forest for the +500 escape bonus, or get caught and try again.

## Controls

- **Space / ↑ / W** — jump (press again mid-air for a double jump)
- **↓ / S** — duck (also fast-fall while airborne)
- **P / Esc** — pause
- **Mouse click / tap** — jump; on-screen DUCK and JUMP buttons on touch devices
- Any key restarts from the title, caught and escaped screens

## Run it locally

No build step and no network: the game is plain static files under `game/`.

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Then open http://localhost:8080 in a desktop browser and press Space.

## Hand-in program

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game staged deterministically with the `?shot=cover|play|kitchen|end&seed=7` URLs listed in `shots.json`, captured in headless Chromium at 1280×720.

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/main.js` — game loop and mode transitions
- `game/src/world.js` — run state, physics, collisions, the farmer's chase
- `game/src/render.js` — all canvas art: scenery, turkey, farmer, obstacles, HUD
- `game/src/screens.js` — title, pause, caught and escaped screens
- `game/src/obstacles.js` — hazards and pickups per zone
- `game/src/audio.js` — WebAudio synth sounds and melody
- `game/src/particles.js`, `game/src/input.js`, `game/src/config.js`, `game/src/random.js`, `game/src/shots.js`

MIT licensed — see `LICENSE`.
