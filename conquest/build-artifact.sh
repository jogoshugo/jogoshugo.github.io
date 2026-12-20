#!/bin/sh
# Stand-alone copy for the Claude artifact used for quick testing: no link back to the games page.
cd "$(dirname "$0")"
sh build.sh >/dev/null
mkdir -p ../artifact-conquest
sed -e 's#<body>#<body><script>window.ER_STANDALONE=1</script>#' -e 's#<link rel="icon" href="../icons/favicon-32.png">##' index.html > ../artifact-conquest/index.html
echo "artifact-conquest/ ready"
