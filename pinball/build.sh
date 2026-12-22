#!/bin/sh
# Joins the source parts in src/ into the page pinball/puppet-theatre/index.html (the file GitHub Pages serves).
cd "$(dirname "$0")"
OUT=puppet-theatre/index.html
cat src/00_head.html src/10_util.js src/20_tex.js src/25_look.js src/30_physics.js src/35_art.js src/40_table.js src/50_stage.js src/60_audio.js src/70_game.js src/75_scores.js src/80_main.js src/99_tail.html > "$OUT"
echo "$OUT rebuilt ($(wc -c < "$OUT") bytes)"
