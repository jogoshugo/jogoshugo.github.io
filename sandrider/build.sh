#!/bin/sh
# Builds the game: sandrider/src -> sandrider/index.html + sandrider/game.js   (models: node tools/make-models.mjs)
set -e;cd "$(dirname "$0")";[ -d node_modules ] || npm i --silent
node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.bin=binary --outfile=game.js --log-level=warning
node_modules/.bin/esbuild src/physics.js --bundle --minify --format=iife --outfile=physics.js --log-level=error
# the hash makes browsers fetch a new game.js together with a new page
sed "s/src=\"game.js\"/src=\"game.js?v=$(sha1sum game.js | cut -c1-10)\"/" src/index.html > index.html
echo "sandrider/ built"
