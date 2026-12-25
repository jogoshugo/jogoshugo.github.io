# Sandrider

- `src/game.js` rules, controls, sound, scores. `src/view.js` + `src/shaders.js` + `src/nomad.js` the 3D picture (reads the rules, never changes them). `src/draw2d.js` score panel and the flat picture for devices without WebGL2 (`?flat` forces it, `?low` lighter 3D).
- `tools/make-models.mjs` builds every model from code into `src/models.bin` / `models.json` (about 45 s; `node tools/make-models.mjs town0,keep` rebuilds only those; needs `npm i`).
- `art/` pictures made with Higgsfield (2026-12-25): four skies, five surfaces (sand, salt, rock, worm hide, hull), the skins of the runner, golem and harvester, and the cover. `python3 tools/make-art.py <folder with the original pictures> [surfaces sky runner golem harvester]` prepares them, and also writes the outlines (`tools/*-shape.bin`, `layout.json`) from which `make-models.mjs` builds those three models. `src/art.js` loads them; without them the game still runs with plain surfaces.
- `intro.mp4` the silent 8 s opening film (Higgsfield), `src/intro.js` shows it (first visit, or the Intro button), its music is `introMusic()` in `src/game.js`.
- `sh build.sh` writes `index.html` + `game.js`; `sh build-artifact.sh` the test copy in `../artifact-sandrider/`.
- Tests (Playwright): `node tests/play.cjs [bot|touch|flat]`, film `node tests/intro.cjs [phone]`, one model from all sides `node tests/look.cjs <nomad|golem> [run|glide|slide|jump]`, pictures `node tests/shots.cjs <d|p|w> <scene,scene>`.
