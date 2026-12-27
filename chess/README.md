# Puppet Chess

Edit `chess/src/`, then `sh chess/build.sh` (makes `chess/index.html`) and `sh chess/build-artifact.sh` (makes the test page in `artifact-chess/`).

- `10` rules and computer player, `20_art` shared materials, `25_puppet` the puppets (faces, joints, string physics), `30_stage` board, theatre and light, `40_anim` moves, camera, effects, `45_props`, `46`/`47` the 90 capture shows and the checkmate, `60_main` the game, `70_intro` the opening film.
- `intro.mp4` the silent 7 s film (Higgsfield, made from `intro.webp`), shown on the first visit and from the button on the title. `introMusic()` in `50_audio` plays along: change both together (the puppets wake at 1.6 s, the kings meet at 5.7 s).
- `puppets.js`: the six puppets (shapes, paint for both sides, carving detail). Made by the tools below, never edited by hand. The pictures are inside the script because the test page's frame can't load picture files.
- A puppet is a chain: root > lag (string physics) > sway > body, neck > head > hat, eyes, brows, mouth; arm > swing > hand. Capture shows move only root, sway, head and arms; the string physics is added on top.
- Both armies face each other (`homeYaw` in `60_main`).

## Making the puppets (`chess/tools`)

The designs are front/side/back pictures made with Higgsfield. Run in one work folder with the pictures in `orig/<name>.png`:

1. `seg.py`, `views.py`: cut out and align the three views.
2. `V=FSB python3 depth.py v1l 1036 <names>`: depth of each view. Needs Depth Anything V1 Large as ONNX in `dl/v1l.onnx` (not in the repo, 1.3 GB, Apache licence).
3. `fuse.py <name> 460`: joins the views into one shape, cuts it into body, head, hat and arms, and paints it.
4. `bake.py <name> blend`: Blender (`pip install bpy`) bakes the fine carving and soft shadows, and saves `<name>.blend`.
5. `export.py pawn knight bishop rook queen king`: colours the dark side and writes `puppets.js`; copy it to `chess/`.

## Tests

Serve the repo on port 8765. `node chess/tests/perft.mjs` checks the rules. The `t_*.js` page scripts run with `lib.js` in front: `cat chess/tests/lib.js chess/tests/t_game.js > /tmp/t.js; node chess/tests/shot.cjs /tmp/t.js 1280 720`. `INTRO=1` leaves the opening film on. `node chess/tests/sandbox.cjs` checks the test page in a frame without an origin.

## Zoom and capture checks
- `src/42_zoom.js`: pinch, one-finger drag while zoomed, wheel, `+ - 0` keys and the on-screen buttons. A move out of view steps back to the whole board first. Test: `node chess/tests/zoom.cjs 390 844`.
- Captures: `src/45_props.js` holds the helpers that make puppets touch instead of overlap (`touch`, `atGap`, `facePt`, `fallBack`, `lie`). A busy puppet can't sink into the board unless `P.sink` is set (holes).
- `clearStage` in `src/60_main.js` lifts bystanders on their strings during a capture and lets them down afterwards.
- `tests/clip.js` measures overlaps, floating and sinking for the captures in `LIST`. Riding, magic and trampolines show up as "floats" on purpose.

## Physics of the captures

`physics.js` is cannon-es 0.20 (MIT), packed by `sh chess/tools/physics/build.sh`. It was picked over Rapier (used in Sandrider) because it is 87 KB instead of 4 MB and plain JavaScript, so it also runs in the test artifact's frame.
`src/43_physics.js` uses it; nothing moves by physics until a puppet has been beaten, and the rules never depend on it:

- `ragStart(P,{v,w,fall,stiff,slip,hole,pull})` turns a puppet into loose parts on joints (body, head, two arms) in the pose it has right then, and lets its strings snap; `settle`, `landed` wait for it; `reelIn` sends a string down that pulls it off the stage; `ragStop` ends it.
- `toss(mesh,{v,w,bounce,grav,drag,life})` for anything loose (`fxBits`, `fxConfetti`, balls, coins, crowns); `breakUp(P)` splits the carved body into chunks; `dropHat(P)`.
- Contact with the board uses the carved outermost points (`planeConvex` is replaced to know the board, its frame and the floor); things meet each other as balls. Other pieces stand firm but wobble when hit.
- "Lighter effects" in the menu (`PHY.light`): half the bits, half the steps. It switches itself on when captures run below about 26 pictures a second.
- `window.__pc.PHY` for tests.
