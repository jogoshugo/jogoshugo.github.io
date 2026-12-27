# Sandrider

- `src/game.js` rules, controls, sound, scores. `src/view.js` + `src/shaders.js` + `src/nomad.js` the 3D picture (reads the rules, never changes them). `src/draw2d.js` score panel and the flat picture for devices without WebGL2 (`?flat` forces it, `?low` lighter 3D).
- `tools/make-models.mjs` builds every model from code into `src/models.bin` / `models.json` (about 45 s; `node tools/make-models.mjs town0,keep` rebuilds only those; needs `npm i`).
- `art/` pictures made with Higgsfield (2026-12-25): four skies, five surfaces (sand, salt, rock, worm hide, hull), the skins of the runner, golem and harvester, and the cover. `python3 tools/make-art.py <folder with the original pictures> [surfaces sky runner golem harvester]` prepares them, and also writes the outlines (`tools/*-shape.bin`, `layout.json`) from which `make-models.mjs` builds those three models. `src/art.js` loads them; without them the game still runs with plain surfaces.
- `intro.mp4` the silent 8 s opening film (Higgsfield), `src/intro.js` shows it (first visit, or the Intro button), its music is `introMusic()` in `src/game.js`.
- `sh build.sh` writes `index.html` + `game.js`; `sh build-artifact.sh` the test copy in `../artifact-sandrider/`.
- Tests (Playwright): `node tests/play.cjs [bot|touch|flat]`, film `node tests/intro.cjs [phone]`, one model from all sides `node tests/look.cjs <nomad|golem> [run|glide|slide|jump]`, pictures `node tests/shots.cjs <d|p|w> <scene,scene>`.

## The runner's body, falling things and light (27 December 2026)

- `src/runner.js` is the runner. The recorded sprint gives the rough shape; the rest is worked out every frame: feet are planted on the real dune and stay until they push off, a jump is a leap from the foot that is down, chest, head and arms hang on springs, and every step differs a little. `rebone` gives the model toes and a waist. `gnd(dx)` is the height of the sand, `tl` the seconds until he lands. Rules, speed and jump height live in `game.js` and are untouched.
- `src/solid.js` holds everything that falls for real: `Near` (stones, scrap and the runner's own loose body in a pit or at the end), `Field` (pieces of the harvester), `Town` (houses, cut in pieces by `cut`). It uses Rapier 0.21 (Apache-2.0), built by `build.sh` into `physics.js`, which loads after the game has started. Without it the older, simpler falls are used.
- `src/view.js`: `grit`, `sparks`, `plume`, `stones`, `junk` make sand and debris. Contact shadows and depth of field are our own passes (`aoF`, `dofF` in `src/shaders.js`); `FXQ` is 2 on computers (all), 1 on phones (contact shadows only), 0 with `?low` or when the device can't keep up. `?low` also skips the physics.
- `node tests/moves.cjs pit dead hit -big` shows the falls close up.

## The runner's moves

Sprint, idle, jump, fall, slide and knife throw are recorded moves from Quaternius' Universal Animation Library 1 and 2 (free Standard edition, CC0, thank you!), refitted to our 13-bone runner. Gliding, worm riding and kneeling are our own poses (`P0` in `src/nomad.js`).

- `tools/moves-list.json` says which clips are used and which part of each; `node tools/make-moves.mjs <library1.glb> <library2.glb>` writes `src/moves.bin` and `src/moves.json`. The glb files are not in the repo (from the packs on opengameart.org / quaternius.com).
- On top (`Nomad.step`): the run is played at ground speed while a foot is down, so feet don't slide; every new move flows out of the last pose; springs bend the knees on landing and make the chest nod; the legs follow the slope of the dune. Only looks: jump height, speed and collisions live in `src/game.js` and don't know about any of this.
- `?oldrun` in the address brings back the runner of the first version.
- `node tests/moves.cjs run jump slide ...` draws the moves as strips of frames and measures how much a planted foot slips.

## Scenes on the horizon

`scenery` in `src/view.js` places one sight every 2,900 units, in a fixed order of eight: harvester, sword fight (`battle`), harvester swallowed by a worm (`feast`), camp, city demolished by a worm (`ruin`), sword fight, harvester, quiet city. The harvester is longer than the mouth is wide, so it tips up and slides down the throat before the jaws close. For `ruin` the town models are taken apart into single houses (`houses`); the worm follows a fixed way (`WAY`) and every house reacts when its body touches it or when the ground shakes (`fallCity`). The worm scenes start when the place comes into the picture and never start during a boss. The swordsmen (`Fighter` in `src/nomad.js`) repeat the duel in `DUEL`, two bands, nobody gets hurt for good: who falls gets up again. All of it is only picture; the rules don't know about it. Pictures: `node tests/shots.cjs d fight0,eat2,city3`, close-up frame by frame: `node tests/scene.cjs eat|city [from] [to] [frames]`.

The test card runs in a frame without an origin, where picture files can't be used in 3D; `build-artifact.sh` therefore packs them in `pictures.js` (publish it with the rest). Check: `node tests/sandbox.cjs`.
