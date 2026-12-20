#!/bin/sh
# Joins the parts in src/ into one stand-alone page: conquest/index.html
cd "$(dirname "$0")"
{ cat src/00_head.html; echo "<script>"; echo "'use strict';"; for f in src/*.js; do cat "$f"; echo; done; echo "</script>"; echo "</body></html>"; } > index.html
echo "conquest/index.html built ($(wc -c < index.html) bytes)"
