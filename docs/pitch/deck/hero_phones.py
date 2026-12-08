"""Two phones in 3D for the title slide, rendered by Chrome with CSS perspective.

    .venv/bin/python docs/pitch/deck/hero_phones.py     # writes docs/pitch/screens/hero-phones.png

Mdm Tan's phone (Chinese, largest text) in front and Wei Ming's behind, both from the fake-mode
screens that scripts/pitch_screens.py captures. Each phone is a stack of layers for its thickness,
a metal rim, side buttons and a camera island. Depth comes from the edges, not a blur (brand rule 8).
The background is transparent, so the slide's own colour shows through.
"""
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

SCREENS = Path(__file__).resolve().parents[1] / "screens"
OUT = SCREENS / "hero-phones.png"


def data_url(name: str) -> str:
    return "data:image/png;base64," + base64.b64encode((SCREENS / name).read_bytes()).decode()


def phone(screen: str, cls: str) -> str:
    # 14 layers 1 px apart make the body's side; the front layer is the rim with the screen in it.
    sides = "".join(f'<div class="side" style="transform: translateZ(-{i}px)"></div>' for i in range(1, 15))
    return f"""
    <div class="phone {cls}">
      {sides}
      <div class="btn b1"></div><div class="btn b2"></div><div class="btn b3"></div>
      <div class="front"><div class="glass">
        <div class="status"><span>9:41</span><span class="bars"><i></i><i></i><i></i><i></i><b></b></span></div>
        <div class="shot" style="background-image:url('{data_url(screen)}')"></div>
        <div class="island"></div></div></div>
    </div>"""


HTML = f"""<!doctype html><html><head><style>
  html, body {{ margin: 0; background: transparent; }}
  .stage {{ position: relative; width: 1100px; height: 1080px; perspective: 2400px; }}
  .phone {{ position: absolute; width: 400px; height: 886px; transform-style: preserve-3d; }}
  .side {{ position: absolute; inset: 0; border-radius: 62px; background: #3b3a33;
           box-shadow: inset 0 0 0 2px #55544b; }}
  .front {{ position: absolute; inset: 0; border-radius: 62px; background: #0d0d0a;
            box-shadow: inset 0 0 0 3px #8a897f, inset 0 0 0 5px #24231e; }}
  .glass {{ position: absolute; inset: 14px; border-radius: 50px; overflow: hidden; background: #fefefd; }}
  .status {{ height: 50px; display: flex; justify-content: space-between; align-items: center; padding: 6px 34px 0;
             font: 600 17px -apple-system, Helvetica, Arial, sans-serif; color: #15150f; box-sizing: border-box; }}
  .bars {{ display: flex; align-items: flex-end; gap: 2px; }}
  .bars i {{ display: block; width: 4px; background: #15150f; border-radius: 1px; }}
  .bars i:nth-child(1) {{ height: 5px; }} .bars i:nth-child(2) {{ height: 8px; }}
  .bars i:nth-child(3) {{ height: 11px; }} .bars i:nth-child(4) {{ height: 14px; }}
  .bars b {{ display: block; width: 24px; height: 12px; margin-left: 6px; border: 2px solid #15150f; border-radius: 4px;
             background: linear-gradient(90deg, #15150f 75%, transparent 75%) content-box; padding: 1px; }}
  .shot {{ position: absolute; top: 50px; left: 0; right: 0; bottom: 0; background-size: 100% auto;
           background-position: top center; background-repeat: no-repeat; }}
  .island {{ position: absolute; top: 24px; left: 50%; width: 110px; height: 32px; margin-left: -55px;
             border-radius: 15px; background: #0d0d0a; }}
  .btn {{ position: absolute; left: -5px; width: 6px; border-radius: 3px; background: #6d6c63;
          transform: translateZ(-7px); }}
  .b1 {{ top: 150px; height: 34px; }} .b2 {{ top: 215px; height: 64px; }} .b3 {{ top: 295px; height: 64px; }}
  .his {{ left: 560px; top: 40px; transform: rotateY(-24deg) rotateX(6deg) rotateZ(5deg) scale(0.93); }}
  .hers {{ left: 150px; top: 120px; transform: rotateY(-18deg) rotateX(5deg) rotateZ(-3deg); }}
</style></head><body><div class="stage">
  {phone("en-helper-hdb.png", "his")}
  {phone("zh-hdb-largest.png", "hers")}
</div></body></html>"""


def main() -> None:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1100, "height": 1080}, device_scale_factor=2)
        page.set_content(HTML)
        page.wait_for_timeout(300)
        page.locator(".stage").screenshot(path=str(OUT), omit_background=True)
        browser.close()
    print(OUT.relative_to(SCREENS.parents[2]))


if __name__ == "__main__":
    main()
