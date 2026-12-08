#!/bin/sh
# Builds the deck, then exports docs/pitch/letterpal-hackrift.pdf with LibreOffice using the
# Mac's own fonts (Arial, PingFang SC, Tamil Sangam MN), so the PDF matches PowerPoint.
#   APPLY_THEME=<pptx skill>/scripts/apply_theme.js ./export_pdf.sh
set -e
cd "$(dirname "$0")"
NODE_PATH="$PWD/node_modules" node build.js
TMP=$(mktemp -d)
PF=$(dirname "$(fc-match -f '%{file}' 'PingFang SC')")
cat > "$TMP/fonts.conf" <<CONF
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>/System/Library/Fonts</dir><dir>/System/Library/Fonts/Supplemental</dir>
  <dir>/Library/Fonts</dir><dir>$HOME/Library/Fonts</dir><dir>$PF</dir>
  <cachedir>$TMP/cache</cachedir>
</fontconfig>
CONF
FONTCONFIG_FILE="$TMP/fonts.conf" soffice -env:UserInstallation="file://$TMP/profile" --headless \
  --convert-to pdf --outdir .. ../letterpal-hackrift.pptx
rm -rf "$TMP"
pdffonts ../letterpal-hackrift.pdf | awk 'NR>2{print $1}' | sed 's/^[A-Z]*+//' | sort -u
