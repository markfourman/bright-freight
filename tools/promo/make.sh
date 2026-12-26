#!/bin/bash
# make.sh <work folder> <output .jpg> [width] [samples]: renders the 3D promo picture. 864 and 20 take about 20 seconds, 2160 and 72 several minutes.
set -e; HERE=$(cd "$(dirname "$0")" && pwd); W=$1; OUT=$2; WIDTH=${3:-864}; SPP=${4:-20}; H=$((WIDTH * 5 / 4)); PY=$W/env/bin/python; mkdir -p "$W"
[ -x "$PY" ] || { uv venv -q -p 3.13 "$W/env"; uv pip install -q -p "$PY" bpy==5.3.1 scikit-image pillow; }
SCALE=$(awk "BEGIN{print $WIDTH / 1080}"); cd "$HERE"
"$PY" hand.py $([ "$WIDTH" -gt 1000 ] && echo .06 || echo .1) "$W/hand.npz"; node cards.mjs bg - "$W/bg.png" "$SCALE"
"$PY" -W ignore scene.py out="$W/r.png" screen="$HERE/screen.jpg" hand="$W/hand.npz" w=$WIDTH h=$H spp=$SPP ss=$([ "$WIDTH" -gt 1000 ] && echo .045 || echo .07) > "$W/log.txt"
"$PY" -W ignore scene.py out="$W/g.png" screen="$HERE/screen.jpg" hand="$W/hand.npz" w=$((WIDTH / 2)) h=$((H / 2)) glow=1 >> "$W/log.txt"
"$PY" comp.py "$W/r.png" "$W/g.png" "$W/bg.png" "$W/c.png"; node cards.mjs top "$W/c.png" "$W/top.png" "$SCALE"
"$PY" -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=90, optimize=True, subsampling=0)" "$W/top.png" "$OUT"
