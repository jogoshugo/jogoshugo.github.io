#!/bin/sh
# Packs the physics engine (cannon-es, MIT licence) into chess/physics.js. Only needed when the engine or entry.js changes.
cd "$(dirname "$0")" && npm install --no-package-lock --silent
{ printf '/* cannon-es 0.20.0\n'; cat node_modules/cannon-es/LICENSE; printf '*/\n'; } > ../../physics.js.tmp
sed -i '2{/^\/\*$/d};s#^ \*/$##' ../../physics.js.tmp
npx esbuild entry.js --bundle --minify --format=iife --global-name=CANNON >> ../../physics.js.tmp && mv ../../physics.js.tmp ../../physics.js
