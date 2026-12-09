"""Settings, top: your own face and name. The senior adds her photo from the phone's picker; it
then shows in the middle of "Who can see the letters", and a bin beside it takes it off again."""

import base64

import app.main as main
from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)
from tests.test_tab_switch import _home


def test_the_senior_adds_and_removes_her_own_photo(browser, base_url, tmp_path):  # noqa: F811
    context, page, errors = _home(browser, base_url)
    try:
        hid = page.evaluate("() => new URLSearchParams(location.search).get('h')")
        main._store.set_senior_name(hid, "Ah Ma")
        main._store.add_member(hid, "Wei Ming")  # the hub is drawn once someone is on the list
        face = page.evaluate("""() => { const c = document.createElement('canvas'); c.width = c.height = 300;
          const x = c.getContext('2d'); x.fillStyle = '#c99a78'; x.fillRect(0, 0, 300, 300);
          return c.toDataURL('image/jpeg', 0.9); }""")
        jpg = tmp_path / "face.jpg"
        jpg.write_bytes(base64.b64decode(face.split(",", 1)[1]))
        page.goto(f"{base_url}/?h={hid}&v=settings")
        page.wait_for_selector(".profile-row")
        assert page.inner_text(".profile-row .settings-text").split("\n") == ["Ah Ma", "Add your photo"]
        assert page.locator(".profile-remove").count() == 0

        with page.expect_file_chooser() as chooser:
            page.click(".profile-row")
        chooser.value.set_files(str(jpg))
        page.click(".frame-use")  # the framing sheet (tests/test_frame_photo.py), as it opened
        page.wait_for_selector(".profile-remove")
        assert page.inner_text(".profile-row .settings-sub") == "Change photo"
        assert page.evaluate("() => document.activeElement.dataset.key") == "my-photo"
        assert main._store.get_household(hid).get("senior_photo")

        page.click('[data-key="people"]')
        page.wait_for_selector(".hub-face.is-centre img")
        page.keyboard.press("Escape")

        page.click(".profile-remove")
        page.wait_for_function("() => !document.querySelector('.profile-remove')")
        assert page.inner_text(".profile-row .settings-sub") == "Add your photo"
        assert not main._store.get_household(hid).get("senior_photo")
    finally:
        context.close()
    assert not errors, f"script errors: {errors}"
