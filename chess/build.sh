#!/bin/sh
# Joins the source parts in src/ into chess/index.html (the page GitHub Pages serves).
cd "$(dirname "$0")"
cat src/00_head.html src/05_util.js src/10_engine.js src/20_art.js src/25_puppet.js src/30_stage.js src/40_anim.js src/42_zoom.js src/43_physics.js src/45_props.js src/46_finishers.js src/47_finishers2.js src/50_audio.js src/60_main.js src/70_intro.js src/99_tail.html > index.html
echo "chess/index.html rebuilt ($(wc -c < index.html) bytes)"
