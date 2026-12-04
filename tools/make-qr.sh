#!/bin/zsh
# make-qr.sh — print-ready QR block for KOMEA artwork.
# usage: ./tools/make-qr.sh <url> <out.png> [quiet-modules=4] [module-px=54]
# colours: ink #1E231C on paper #F6F3EA (change here if the backdrop differs)
set -euo pipefail
DIR=$(cd "$(dirname "$0")" && pwd)
URL=${1:?usage: make-qr.sh <url> <out.png> [quiet-modules] [module-px]}
OUT=${2:?usage: make-qr.sh <url> <out.png> [quiet-modules] [module-px]}
QUIET=${3:-4}
PX=${4:-54}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
swift "$DIR/make-qr.swift" "$URL" "$TMP/raw.png" H >/dev/null
W=$(magick identify -format "%w" "$TMP/raw.png")
S=$((W - 2))
magick "$TMP/raw.png" -crop ${S}x${S}+1+1 +repage \
  -fill '#1E231C' -opaque black \
  -fill '#F6F3EA' -opaque white \
  -filter point -resize $((S * PX))x$((S * PX)) \
  -bordercolor '#F6F3EA' -border $((QUIET * PX)) \
  "$OUT"
printf 'decodes to: '
swift "$DIR/read-qr.swift" "$OUT"
