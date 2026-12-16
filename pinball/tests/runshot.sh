#!/bin/sh
# Serves the repository and runs a browser check: sh pinball/tests/runshot.sh pinball/tests/t4.js
cd "$(dirname "$0")/../.."
python3 -m http.server 8765 >/dev/null 2>&1 &
SP=$!
sleep 0.8
timeout 800 python3 pinball/tests/shot.py "$@" 2>&1 | grep -v 'GPU stall'
kill $SP 2>/dev/null
