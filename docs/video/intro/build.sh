#!/usr/bin/env bash
# Build docs/video/letterpal-intro.mp4: render the frames, make the sound, join them.
# macOS only (system fonts). Needs Google Chrome, ffmpeg, the repo's .venv (playwright)
# and a python3 with numpy. Takes under a minute.
#
#   docs/video/intro/build.sh [WORK_DIR]
set -euo pipefail
cd "$(dirname "$0")/../../.." || exit 1
WORK="${1:-$(mktemp -d)}"
mkdir -p "$WORK"
if [ ! -f "$WORK/frames/f0149.png" ]; then  # the last of the 150 frames
  .venv/bin/python docs/video/intro/render.py "$WORK/frames"
fi
python3 docs/video/intro/sound.py "$WORK/intro.wav"
# A little film grain (more than this multiplies the file size), then H.264 with BT.709 colour so the yellow stays the brand yellow.
ffmpeg -y -v error -framerate 30 -i "$WORK/frames/f%04d.png" -i "$WORK/intro.wav" \
  -vf "scale=out_color_matrix=bt709:out_range=tv,noise=alls=4:allf=t,format=yuv420p" \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -movflags +faststart -shortest \
  docs/video/letterpal-intro.mp4
echo "wrote docs/video/letterpal-intro.mp4"
