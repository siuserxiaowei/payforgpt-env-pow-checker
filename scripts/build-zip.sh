#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="$(node -e 'console.log(JSON.parse(require("fs").readFileSync("manifest.json","utf8")).version)')"
OUT_DIR="$ROOT_DIR/dist"
OUT_ZIP="$OUT_DIR/payforgpt-env-pow-checker-v${VERSION}.zip"

mkdir -p "$OUT_DIR"
rm -f "$OUT_ZIP"

# Bundle strictly runtime extension files (exclude .git, tests, scripts, store-assets, dist, *.md, .DS_Store)
zip -r -X "$OUT_ZIP" \
  manifest.json \
  _locales/ \
  popup.html \
  popup.css \
  popup.js \
  lib/ \
  content/ \
  icons/ \
  -x "*.DS_Store" "*__MACOSX*"

echo "Built $OUT_ZIP"
unzip -l "$OUT_ZIP"
