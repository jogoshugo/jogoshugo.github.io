#!/bin/sh
# Joins the parts in src/ into one stand-alone page: conquest/index.html (fonts are inlined)
cd "$(dirname "$0")"
FONTS=$(for f in "Rajdhani 600 rajdhani-latin-600-normal" "Rajdhani 700 rajdhani-latin-700-normal" "Barlow 400 barlow-condensed-latin-400-normal" "Barlow 600 barlow-condensed-latin-600-normal"; do
  set -- $f; printf '@font-face{font-family:%s;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}' "$1" "$2" "$(base64 -w0 fonts/$3.woff2)"; done)
{ awk -v f="$FONTS" '{ if ($0=="/*FONTS*/") print f; else print }' src/00_head.html; echo "<script>"; echo "'use strict';"; for f in src/*.js; do cat "$f"; echo; done; echo "</script>"; echo "</body></html>"; } > index.html
echo "conquest/index.html built ($(wc -c < index.html) bytes)"
