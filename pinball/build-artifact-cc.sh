#!/bin/sh
# Stand-alone copy of Centre Court for the Claude test artifact: no link back to the games page, no site config.
cd "$(dirname "$0")"
sh build-cc.sh >/dev/null
mkdir -p ../artifact-build-cc
sed -e '/<script src="..\/..\/config.js"><\/script>/d' -e 's#<a id="arcadeLink" href="../">‹ All tables</a>##' centre-court/index.html > ../artifact-build-cc/index.html
echo "artifact-build-cc/ ready"
