"""Draw the Letterpal app icons (PNG) from the same geometry as web/brand/mark.svg.

    python3 -m scripts.brand_icons   # needs Pillow (pip install pillow); not an app dependency

PNG icons are full-bleed squares: iOS and Android round the corners themselves.
"""
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "web" / "brand"
HL, INK = (0xFF, 0xD6, 0x0A), (0x15, 0x15, 0x0F)
SS = 8  # supersample, then shrink for smooth edges


def draw(size: int) -> Image.Image:
    s = size * SS / 64  # mark units (0..64) to pixels
    img = Image.new("RGB", (size * SS, size * SS), HL)
    d = ImageDraw.Draw(img)
    w = round(4.5 * s)
    d.rounded_rectangle([11 * s, 19 * s, 53 * s, 48 * s], radius=7 * s, outline=INK, width=w)
    # the smile: quadratic curve from (19,27) through control (32,41) to (45,27)
    # stamped as overlapping dots: a thick polyline leaves seams at its joints
    for i in range(801):
        t = i / 800
        x = ((1 - t) ** 2 * 19 + 2 * (1 - t) * t * 32 + t * t * 45) * s
        y = ((1 - t) ** 2 * 27 + 2 * (1 - t) * t * 41 + t * t * 27) * s
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=INK)
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    for size in (180, 192, 512):
        draw(size).save(OUT / f"icon-{size}.png", optimize=True)
        print("wrote", OUT / f"icon-{size}.png")
