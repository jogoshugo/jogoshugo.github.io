#!/bin/sh
# Builds the game: sandrider/src -> sandrider/index.html + sandrider/game.js   (models: node tools/make-models.mjs)
set -e;cd "$(dirname "$0")";[ -d node_modules ] || npm i --silent
node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.bin=binary --outfile=game.js --log-level=warning
cp src/index.html index.html
echo "sandrider/ built"
