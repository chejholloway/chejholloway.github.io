#!/bin/sh
# Second copy at https://chejholloway.surge.sh, for links already shared. The real one is https://chejholloway.github.io
set -e
cd "$(dirname "$0")/.."
D=$(mktemp -d)
cp -r index.html style.css kanpai.css art fonts js "$D/"
sed -i 's|<meta name="theme-color"|<meta name="robots" content="noindex,nofollow">\n&|' "$D/index.html"
surge "$(cygpath -w "$D")" chejholloway.surge.sh
rm -rf "$D"
