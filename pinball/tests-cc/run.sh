#!/bin/sh
# Serves the repository and runs a browser check: sh pinball/tests-cc/run.sh pinball/tests-cc/t_board.js
cd "$(dirname "$0")/../.."
python3 -m http.server 8765 >/dev/null 2>&1 &
SP=$!
sleep 0.8
timeout 600 node pinball/tests-cc/shot.cjs "$@" 2>&1 | grep -v 'GPU stall'
kill $SP 2>/dev/null
