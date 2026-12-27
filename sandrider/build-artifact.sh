#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no site config (scores stay in the browser), no link back to the games page.
set -e;cd "$(dirname "$0")";sh build.sh
mkdir -p ../artifact-sandrider
sed -e 's#<script src="../config.js"></script>##' -e 's#<a id="arcadeLink" href="../">‹ All games</a>##' -e 's#<link rel="icon" href="../icons/favicon-32.png">##' -e 's#<script src="game.js">#<script src="pictures.js"></script>&#' src/index.html > ../artifact-sandrider/index.html
cp game.js physics.js intro.mp4 ../artifact-sandrider/;rm -rf ../artifact-sandrider/art;cp -r art ../artifact-sandrider/art
python3 -c "import base64,json,glob,os;print('window.ART='+json.dumps({os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('art/*.webp')) if os.path.basename(f) not in('cover.webp','intro.webp')}))" > ../artifact-sandrider/pictures.js
echo "artifact-sandrider/ ready"
