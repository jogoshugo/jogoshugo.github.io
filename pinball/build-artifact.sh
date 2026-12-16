#!/bin/sh
# Builds a stand-alone copy of the Puppet Theatre for the Claude artifact used for quick testing:
# no link back to the games page and no site config (scores stay in that browser).
cd "$(dirname "$0")"
sh build.sh >/dev/null
mkdir -p ../artifact-build
sed -e '/<script src="..\/..\/config.js"><\/script>/d' -e 's#<a id="arcadeLink" href="../">‹ All tables</a>##' puppet-theatre/index.html > ../artifact-build/index.html
cp puppet-theatre/music.mp3 ../artifact-build/music.mp3
echo "artifact-build/ ready"
