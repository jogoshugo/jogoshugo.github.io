# Empire, a turn-based world strategy game

Live at https://jogoshugo.github.io/empire/ . `npm i && sh build.sh` makes `index.html` + `main.js` here (committed, they are the live page) and the test copy in `../artifact-empire/`. Edit `src/`, not those two. It borrows the fonts from `../conquest/index.html`.

- `src/rules.js` all rules on one plain object G (saved as JSON). No page, no graphics.
- `src/diplomacy.js` truces, gifts, bribes, betrayals and what rivals do about them. Pure rules too.
- `src/extras.js` commander powers and secret missions. Pure rules too (planes are in rules.js).
- `src/ai.js` the computer rivals (personalities in KINDS, difficulty in DIFF of rules.js).
- `src/main.js` turns, panels, research, title, two players, saving (localStorage empireSave).
- `src/view.js` everything 3D: `sync()` shows a state, `play(event)` shows a march or battle. Change visuals here without touching rules.
- `src/shaders.js`, `src/sound.js`, `src/text.js` (English and Portuguese).
- `art/` pictures made with Higgsfield (2026-12-25): seven surfaces, two skies, 16 portraits, victory and defeat scenes, the still of the film. `python3 tools/make-art.py <folder with the originals> [surfaces sky faces scenes]` prepares them. The surfaces and skies are in `art/src/`; build.sh packs them into `art/pictures.js`, because a locked frame (such as the test artifact) refuses picture files as textures. `src/art.js` loads that after the game is on screen; without them the game still runs with the plain look. The sky and light move from afternoon to sunset and back every 10 rounds (`setRound` in view.js).
- `intro.mp4` the silent 8 s opening film (Higgsfield), `src/intro.js` shows it (first visit, or the button on the title), its music is `introMusic()` in `src/sound.js`.
- `cover.jpg` the picture on the games page.
- `textures/`, `models.json`: made by `tools/` (bake.py, make-models.mjs; `ONLY=ship,port` adds just those models to an existing models.bin).

Tests: `tests/sim.mjs` (rival-only games, bundle with esbuild and run in node), `tests/battle.mjs` (losses), `tests/novice.mjs` (how beginners fare on each difficulty), `tests/empty.mjs` (leaving a city empty, same way), `tests/deals.mjs` (sea fights and diplomacy, same way), `tests/extras.mjs` (planes, powers and missions, same way), `tests/talk.cjs` (the diplomacy window, and opening an old save), `tests/play.cjs` (a bot plays through the real page), `tests/touch.cjs` (real touches), `tests/shots.cjs` (pictures).
