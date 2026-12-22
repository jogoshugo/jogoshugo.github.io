# Sandrider

- `src/game.js` rules, controls, sound, scores. `src/view.js` + `src/shaders.js` + `src/nomad.js` the 3D picture (reads the rules, never changes them). `src/draw2d.js` score panel and the flat picture for devices without WebGL2 (`?flat` forces it, `?low` lighter 3D).
- `tools/make-models.mjs` builds every model from code into `src/models.bin` / `models.json` (about 45 s; `node tools/make-models.mjs town0,keep` rebuilds only those; needs `npm i`).
- `sh build.sh` writes `index.html` + `game.js`; `sh build-artifact.sh` the test copy in `../artifact-sandrider/`.
- Tests (Playwright): `node tests/play.cjs [bot|touch|flat]`, pictures `node tests/shots.cjs <d|p|w> <scene,scene>`.
