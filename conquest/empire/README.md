# Empire, the turn-based mode of Empire Rush

`npm i && sh build.sh` makes `artifact-empire/` (index.html + main.js, everything inlined). Not on the live site yet.

- `src/rules.js` all rules on one plain object G (saved as JSON). No page, no graphics.
- `src/ai.js` the computer rivals (personalities in KINDS, difficulty in DIFF of rules.js).
- `src/main.js` turns, panels, research, title, two players, saving (localStorage empireSave).
- `src/view.js` everything 3D: `sync()` shows a state, `play(event)` shows a march or battle. Change visuals here without touching rules.
- `src/shaders.js`, `src/sound.js`, `src/text.js` (English and Portuguese).
- `textures/`, `models.json`: made by `tools/` (bake.py, make-models.mjs).

Tests: `tests/sim.mjs` (rival-only games, bundle with esbuild and run in node), `tests/battle.mjs` (losses), `tests/novice.mjs` (how beginners fare on each difficulty), `tests/empty.mjs` (leaving a city empty, same way), `tests/play.cjs` (a bot plays through the real page), `tests/touch.cjs` (real touches), `tests/shots.cjs` (pictures).
