#!/usr/bin/env bash
# Build the README GIFs in docs/images/gifs/ from the fake-mode app recordings
# that docs/video/demo/record.py writes, with the senior in English, to docs/video/demo/takes-en/
# (not in git). Judges may not read Chinese, so the README GIFs are English only.
#   LP_LANG=en PYTHONPATH=. .venv/bin/python docs/video/demo/record.py
#   scripts/make_gifs.sh
set -euo pipefail
cd "$(dirname "$0")/.." || exit 1
T=${TAKES:-docs/video/demo/takes-en}
OUT=docs/images/gifs
mkdir -p "$OUT"

make_gif() {  # take phone name speed
  local n dur fps
  n=$(ls "$T/$1/$2" | wc -l | tr -d ' ')
  dur=$(python3 -c "import json;print(json.load(open('$T/$1/marks.json'))['dur'])")
  fps=$(python3 -c "print($n/$dur*$4)")
  ffmpeg -loglevel error -y -framerate "$fps" -i "$T/$1/$2/f-%05d.jpg" \
    -vf "fps=8,scale=300:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
    -loop 0 "$OUT/$3.gif"
  echo "$OUT/$3.gif"
}

make_gif zh tan read-hear-ask 1.6
make_gif share tan senior-allows 1.4
make_gif share priya helper-joins 1.4
make_gif scam tan scam-warning 1.4
make_gif repeat tan repeat-letter 1.4
