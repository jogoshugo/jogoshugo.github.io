#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no link back to the games page, music file next to it.
cd "$(dirname "$0")"
sh build.sh >/dev/null
mkdir -p ../artifact-chess
sed -e 's#<a id="arcadeLink" href="../">‹ All games</a>##' -e 's#<script type="importmap">#<script>window.MUSIC_SRC="music.mp3"</script><script type="importmap">#' index.html > ../artifact-chess/index.html
cp puppets.js physics.js intro.mp4 intro.webp ../artifact-chess/
cp ../pinball/puppet-theatre/music.mp3 ../artifact-chess/music.mp3
echo "artifact-chess/ ready"
