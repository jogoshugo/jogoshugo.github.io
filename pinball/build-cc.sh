#!/bin/sh
# Joins the parts for the Centre Court table into pinball/centre-court/index.html (the file GitHub Pages serves).
# Table-specific parts live in src-cc/; util, textures, scores and tail are shared with the Puppet Theatre (src/).
cd "$(dirname "$0")"
OUT=centre-court/index.html
mkdir -p centre-court
sed -e "s/pinball-puppet-theatre/pinball-centre-court/" -e "s/puppetTheatreTop10/centreCourtTop10/" -e "s/puppetLastName/centreCourtLastName/" src/75_scores.js > /tmp/cc_scores.js
cat src-cc/00_head.html src/10_util.js src/20_tex.js src/25_look.js src-cc/30_physics.js src-cc/35_art.js src-cc/40_table.js src-cc/50_stage.js src-cc/60_audio.js src-cc/70_game.js /tmp/cc_scores.js src-cc/80_main.js src/99_tail.html > "$OUT"
echo "$OUT rebuilt ($(wc -c < "$OUT") bytes)"
