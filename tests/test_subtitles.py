"""Subtitles while a letter is read aloud (web/player.js: Player.cues, Player.cueAt).

The lines must split the same way in English, Malay, Tamil and Chinese, never inside an amount
or a date, and stay about two rows long. The line on show must follow the voice: Gemini's audio
by its length and its real pauses, the phone's own voice exactly (one utterance per line).

Runs the page's own player.js in headless Chrome; skips without Playwright and Chrome.
No Gemini calls: the handles here are stand-ins with a position and a length.
"""
import pytest

pytest.importorskip("playwright.sync_api")

from tests.test_layout import base_url, browser  # noqa: F401  (pytest fixtures)

TEXTS = {
    "en": "This is a notice from HDB. It asks you to pay $1,240.50 by 19 December 2026. "
          "You can pay via AXS, internet banking, or at any HDB branch, and you should quote "
          "reference HDB/AR/2026/0481273 when you pay, so the payment reaches the right account.",
    "ms": "Ini notis daripada HDB. Ia minta anda bayar $1,240.50 sebelum 19 Disember 2026. "
          "Anda boleh bayar di AXS, perbankan internet, atau di mana-mana cawangan HDB, dan "
          "sertakan nombor rujukan HDB/AR/2026/0481273 supaya bayaran masuk ke akaun yang betul.",
    "ta": "இது HDB அனுப்பிய அறிவிப்பு. டிசம்பர் 19-க்குள் $1,240.50 செலுத்தச் சொல்கிறது. "
          "AXS, இணைய வங்கி, அல்லது எந்த HDB கிளையிலும் செலுத்தலாம், செலுத்தும்போது "
          "HDB/AR/2026/0481273 என்ற குறிப்பு எண்ணைக் குறிப்பிடுங்கள்.",
    "zh": "这是一封建屋发展局寄来的通知信。信中请您在2026年12月19日或之前，缴付拖欠的$1,240.50款项。"
          "您可以通过AXS、网上银行或到任何建屋局分行付款，并注明参考编号HDB/AR/2026/0481273，"
          "这样款项才会进入正确的账户。",
}


@pytest.fixture(scope="module")
def page(browser, base_url):  # noqa: F811
    p = browser.new_page()
    p.goto(f"{base_url}/guide")
    p.wait_for_function("typeof Player !== 'undefined' && !!Player.cues")
    yield p
    p.close()


@pytest.mark.parametrize("lang", ["en", "ms", "ta", "zh"])
def test_lines_split_at_sentences_and_keep_amounts_whole(page, lang):
    lines = page.evaluate("t => Player.cues(t)", TEXTS[lang])
    assert len(lines) >= 4, lines
    joined = "".join(lines) if lang == "zh" else " ".join(lines)
    # Nothing lost or reordered: the lines put back together are the text.
    assert joined.replace(" ", "") == TEXTS[lang].replace(" ", "")
    # An amount, a date and a reference number each stay on one line.
    for whole in ("$1,240.50", "HDB/AR/2026/0481273"):
        assert any(whole in line for line in lines), (whole, lines)
    # About two rows each on a 375 px phone: a long sentence is cut at its commas, then between
    # words. Chinese and Tamil letters are wider, so their lines are shorter.
    # Chinese has no spaces, so a piece with no comma inside it can run a little over.
    limit = {"zh": 26, "ta": 34}.get(lang, 70)
    cuttable = (lambda line: "，" in line[:-1]) if lang == "zh" else (lambda line: True)
    assert all(len(line) <= limit or not cuttable(line) for line in lines), [(len(line), line) for line in lines]
    assert all(len(line) >= 8 for line in lines if lang != "zh"), lines  # no scraps that flash by


def test_a_line_change_follows_the_voice(page):
    got = page.evaluate("""(text) => {
      const lines = Player.cues(text);
      const at = (h) => Player.cueAt(h, lines, "en");
      const whole = (position, quiet = []) => ({ position, length: 30, complete: true, quietSpots: () => quiet });
      const walk = [0, 5, 10, 15, 20, 25, 29.9].map((p) => at(whole(p)));
      // The guessed change from line 0 to 1, then the same with a real pause 1 s after it.
      let edge = 0; while (at(whole(edge)) === 0) edge += 0.05;
      const snapped = (p) => at(whole(p, [edge + 1]));
      const far = (p) => at(whole(p, [edge + 5]));
      return { n: lines.length, walk, edge,
               beforePause: snapped(edge + 0.5), afterPause: snapped(edge + 1.05),
               farPauseIgnored: far(edge + 0.5),
               streaming: at({ position: 1.5, length: 4, complete: false, quietSpots: () => [] }),
               ifThatWereAll: at({ position: 1.5, length: 4, complete: true, quietSpots: () => [] }),
               phone: [0, 2, 99].map((part) => at({ part, position: 0, length: 0, complete: true })) };
    }""", TEXTS["en"])
    walk = got["walk"]
    assert walk[0] == 0 and walk[-1] == got["n"] - 1
    assert walk == sorted(walk), walk  # only ever moves forward as the voice does
    # A real pause within 1.5 s of the guess moves the change to it; one further away doesn't.
    assert got["beforePause"] == 0 and got["afterPause"] == 1
    assert got["farPauseIgnored"] == 1
    # Still streaming (4 s received): the length is guessed from the text (about 20 s), so 1.5 s
    # in is still the first sentence; taking the 4 s as the whole would jump ahead.
    assert got["streaming"] == 0
    assert got["ifThatWereAll"] > 0
    # The phone's voice says one line per utterance, so it reports the line itself.
    assert got["phone"] == [0, 2, got["n"] - 1]
