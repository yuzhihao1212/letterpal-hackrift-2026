"""A picked face photo opens "Fit your face in the circle" before it's saved: drag, Smaller,
Bigger and Turn frame it, Use this photo saves the circle's square at 160 px, the close button
saves nothing, and Choose another opens the picker again."""

import base64

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home

# A tall photo: blue on top (where a face usually is), red at the bottom.
TALL = """() => { const c = document.createElement('canvas'); c.width = 300; c.height = 600;
  const x = c.getContext('2d'); x.fillStyle = '#2050d0'; x.fillRect(0, 0, 300, 300);
  x.fillStyle = '#d02020'; x.fillRect(0, 300, 300, 300); return c.toDataURL('image/jpeg', 0.9); }"""


def _photo(page, tmp_path):
    data = page.evaluate(TALL)
    path = tmp_path / "tall.jpg"
    path.write_bytes(base64.b64decode(data.split(",", 1)[1]))
    return str(path)


def _open(page, base_url, hid, jpg):
    page.goto(f"{base_url}/?h={hid}&v=settings")
    page.wait_for_selector(".profile-row")
    with page.expect_file_chooser() as chooser:
        page.click(".profile-row")
    chooser.value.set_files(jpg)
    page.wait_for_selector(".frame-sheet")
    # Wait for the sheet to finish sliding up, so the photo is where the mouse goes.
    page.wait_for_function("""() => new Promise((ok) => { const y = () => document.querySelector('.frame-stage').getBoundingClientRect().top;
      const a = y(); setTimeout(() => ok(Math.abs(y() - a) < 0.5), 120); })""")


def _saved_rgb(page, hid):
    """The middle pixel of the saved photo (stored as base64 JPEG), decoded in the page."""
    b64 = main._store.get_household(hid)["senior_photo"]
    return page.evaluate("""async (b64) => { const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64;
      await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      return [img.width, img.height, ...x.getImageData(80, 80, 1, 1).data.slice(0, 3)]; }""", b64)


def test_framing_sheet_controls_and_save(browser, base_url, tmp_path):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
        main._store.set_senior_name(hid, "Ah Ma")
        jpg = _photo(page, tmp_path)

        # Closing saves nothing and puts focus back where it was.
        _open(page, base_url, hid, jpg)
        assert page.inner_text("#frame-q") == "Fit your face in the circle"
        assert page.evaluate("() => document.activeElement.classList.contains('frame-stage')")
        page.keyboard.press("Escape")
        page.wait_for_function("() => !document.querySelector('.frame-backdrop')")
        assert not main._store.get_household(hid).get("senior_photo")

        # A tall photo starts on its top half; Use this photo saves that.
        _open(page, base_url, hid, jpg)
        labels = page.locator(".frame-step").all_inner_texts()
        assert labels == ["Smaller", "Bigger", "Turn"]
        page.click(".frame-use")
        page.wait_for_selector(".profile-remove")
        w, h, r, g, b = _saved_rgb(page, hid)
        assert (w, h) == (160, 160)
        assert b > 150 and r < 100, (r, g, b)  # blue: the top

        # Dragging up moves the picture up, so the circle shows the bottom (red).
        _open(page, base_url, hid, jpg)
        box = page.locator(".frame-stage").bounding_box()
        cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.move(cx, cy)
        page.mouse.down()
        page.mouse.move(cx, cy - box["height"], steps=8)
        page.mouse.up()
        page.click(".frame-step.is-bigger")
        page.click(".frame-step.is-turn")
        before = main._store.get_household(hid)["senior_photo"]
        page.click(".frame-use")
        page.wait_for_function("() => !document.querySelector('.frame-backdrop')")
        for _ in range(50):  # the upload finishes after the sheet closes
            if main._store.get_household(hid)["senior_photo"] != before:
                break
            page.wait_for_timeout(100)
        _, _, r, g, b = _saved_rgb(page, hid)
        assert r > 150 and b < 100, (r, g, b)  # red: the bottom, still after a zoom and a turn

        # Choose another opens the picker again from the same tap.
        _open(page, base_url, hid, jpg)
        with page.expect_file_chooser() as again:
            page.click(".frame-another")
        page.wait_for_function("() => !document.querySelector('.frame-backdrop')")  # the sheet closed for the picker
        again.value.set_files(jpg)
        page.wait_for_selector(".frame-sheet")
        page.click(".frame-use")
        page.wait_for_function("() => !document.querySelector('.frame-backdrop')")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
