#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no link back to the games page.
# The artifact sandbox can't reach the CDN, so PixiJS is shipped next to the page.
cd "$(dirname "$0")"
sh build.sh >/dev/null
mkdir -p ../artifact-conquest
if [ ! -s ../artifact-conquest/pixi.min.js ]; then
  t=$(mktemp -d) && curl -sL https://registry.npmjs.org/pixi.js/-/pixi.js-8.23.0.tgz | tar xz -C "$t" package/dist/pixi.min.js && cp "$t/package/dist/pixi.min.js" ../artifact-conquest/ && rm -rf "$t"
fi
sed -e 's#<body>#<body><script>window.ER_STANDALONE=1</script>#' -e 's#<link rel="icon" href="../icons/favicon-32.png">##' \
    -e 's#https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/dist/pixi.min.js#pixi.min.js#' index.html > ../artifact-conquest/index.html
echo "artifact-conquest/ ready"
