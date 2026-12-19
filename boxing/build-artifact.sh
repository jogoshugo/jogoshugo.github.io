#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no link back to the games page.
cd "$(dirname "$0")"
sh build.sh >/dev/null
mkdir -p ../artifact-boxing
sed -e 's#<a id="arcadeLink" href="../">‹ All games</a>##' -e 's#<link rel="icon" href="../icons/favicon-32.png">##' index.html > ../artifact-boxing/index.html
echo "artifact-boxing/ ready"
