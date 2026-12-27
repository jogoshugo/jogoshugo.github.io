#!/bin/sh
# Empire: npm i, then sh build.sh -> index.html + main.js here (the live page) and the stand-alone copy in ../artifact-empire/ (no link back to the games page)
set -e;cd "$(dirname "$0")";mkdir -p ../artifact-empire;[ -d node_modules ] || npm i --silent
node_modules/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.webp=dataurl --loader:.png=dataurl --loader:.bin=binary --outfile=main.js --log-level=warning
python3 - <<'P'
import re,hashlib,base64,json
open('art/pictures.js','w').write('window.EMPIRE_PICTURES='+json.dumps({n:'data:image/webp;base64,'+base64.b64encode(open('art/src/'+n+'.webp','rb').read()).decode() for n in 'grass rock sand snow roof wall armour sky0 sky1'.split()}))
f=''.join(re.findall(r'@font-face\s*\{.*?\}',open('../conquest/index.html').read(),re.S))
s=open('src/index.html').read().replace('/*FONTS*/',f);js=open('main.js','rb').read()
# the hash makes browsers fetch a new main.js together with a new page
open('index.html','w').write(s.replace('src="main.js"','src="main.js?v=%s"'%hashlib.sha1(js).hexdigest()[:10]))
open('../artifact-empire/index.html','w').write(s.replace('<script src="main.js">','<script>window.STANDALONE=1</script><script src="main.js">'));open('../artifact-empire/main.js','wb').write(js)
P
rm -rf ../artifact-empire/art;cp -r art intro.mp4 ../artifact-empire/;rm -rf ../artifact-empire/art/src
