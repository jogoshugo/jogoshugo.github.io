#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no site config (scores stay in the browser), no link back to the games page.
cd "$(dirname "$0")"
mkdir -p ../artifact-cluck
sed -e 's#<script src="../config.js"></script>##' -e 's#<a id="arcadeLink" class="px" href="../">‹ All games</a>##' -e 's#<link rel="icon" href="../icons/favicon-32.png">##' index.html > ../artifact-cluck/index.html
echo "artifact-cluck/ ready"
