#!/bin/sh
# Empire (turn-based mode) 3D look test: npm i, then sh build.sh -> ../../artifact-empire/ (index.html + main.js)
set -e;cd "$(dirname "$0")";O=../../artifact-empire;mkdir -p $O;[ -d node_modules ] || npm i --silent
node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.webp=dataurl --loader:.png=dataurl --loader:.bin=binary --outfile=$O/main.js --log-level=warning
python3 - <<'P'
import re
f=''.join(re.findall(r'@font-face\s*\{.*?\}',open('../index.html').read(),re.S))
open('../../artifact-empire/index.html','w').write(open('src/index.html').read().replace('/*FONTS*/',f))
P
