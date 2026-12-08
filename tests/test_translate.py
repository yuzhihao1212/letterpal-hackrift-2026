"""A letter's steps in another family member's language (app/translate.py, POST /api/letters/{lid}/translate).

The steps are written once, in the language the letter was scanned in. A phone showing another
language gets them in its own: once per letter and language from the model (saved on the letter),
from the recorded plans for a demo letter, marked "[en] ..." under FAKE_GEMINI. Every amount, year
and reference number must survive, and the fixed scam step never goes to the model.

No Gemini calls: the model is a stand-in.
"""
import pytest

import app.main as main
from app import translate
from app.config import Settings
from app.gemini import LLMError
from app.pipeline import SCAM_TASK
from app.schemas import TranslatedSteps
from tests.test_api import client, upload  # noqa: F401  (pytest fixture)

ZH = "通过 AXS 缴付欠款 $1,240.50（注明参考编号 HDB/AR/2026/0481273）"
EN = "Pay the $1,240.50 arrears by AXS (quote reference HDB/AR/2026/0481273)"


class Translator:
    """Stands in for Gemini: answers the translate step and counts its calls."""

    def __init__(self, steps=None, fail=False):
        self.steps, self.fail, self.calls, self.sent = steps, fail, 0, None

    def json(self, *, step, schema, check=None, contents=None, **_):
        assert step == "translate" and schema is TranslatedSteps
        self.calls += 1
        self.sent = contents[0]
        if self.fail:
            raise LLMError("translate down")
        result = TranslatedSteps(steps=self.steps)
        if check and check(result):
            raise LLMError(check(result))
        return result


# ---- the checks code makes ----

def test_amounts_and_references_must_survive_in_any_form():
    assert translate.numbers("$1,240.50 by 19 Dec 2026") == {"124050", "2026"}  # 19 may become 19日
    assert translate.lost_numbers(ZH, EN) == []
    assert translate.lost_numbers(ZH, "Pay $1,240 by AXS (quote HDB/AR/2026/0481273)") == ["124050"]
    check = translate._check([ZH, "联系建屋局"])
    assert "exactly 2" in check(TranslatedSteps(steps=[EN]))
    assert "Step 1 lost" in check(TranslatedSteps(steps=["Pay the arrears", "Call HDB"]))
    assert "Step 2 is empty" in check(TranslatedSteps(steps=[EN, " "]))
    assert check(TranslatedSteps(steps=[EN, "Call HDB"])) is None


def test_the_scam_step_keeps_its_own_words_and_never_reaches_the_model():
    llm = Translator(steps=[EN])
    out = translate.translate_steps(llm, Settings(ask_model="m"), [SCAM_TASK["zh"], ZH], "zh", "en")
    assert out == [SCAM_TASK["en"], EN]
    assert SCAM_TASK["zh"] not in llm.sent and ZH in llm.sent
    llm = Translator()
    assert translate.translate_steps(llm, Settings(ask_model="m"), [SCAM_TASK["zh"]], "zh", "ta") == [SCAM_TASK["ta"]]
    assert llm.calls == 0


def test_a_demo_letter_uses_its_recorded_plan_only_when_the_steps_are_the_recorded_ones():
    entry = {"plans": {"zh": {"plan": {"tasks": [{"title": ZH}]}}, "en": {"plan": {"tasks": [{"title": EN}]}}}}
    assert translate.from_demo(entry, "zh", "en", [ZH]) == [EN]
    assert translate.from_demo(entry, "zh", "en", ["别的说法"]) is None  # a live plan worded it differently
    assert translate.from_demo(entry, "zh", "ms", [ZH]) is None  # nothing recorded in Malay
    assert translate.from_demo(None, "zh", "en", [ZH]) is None


# ---- the route ----

def _letter(client, monkeypatch, llm):  # noqa: F811
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid, language="zh").json()["letter_id"]
    client.post(f"/api/letters/{lid}/plan")
    monkeypatch.setattr(main, "get_llm", lambda: llm)
    return hid, lid


def test_a_live_copy_is_made_once_and_saved(client, monkeypatch):  # noqa: F811
    llm = Translator(steps=["Pay HDB arrears $1,240.50 (en)"])
    hid, lid = _letter(client, monkeypatch, llm)
    tid = client.get(f"/api/households/{hid}/tasks").json()["tasks"][0]["id"]
    first = client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).json()
    assert first == {"language": "en", "from": "zh", "titles": {tid: "Pay HDB arrears $1,240.50 (en)"}, "cached": False}
    again = client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).json()
    assert again["titles"] == first["titles"] and again["cached"] is True
    assert llm.calls == 1
    assert main._store.get_letter(lid)["translations"] == {"en": first["titles"]}


def test_her_own_language_bad_input_and_a_failed_call(client, monkeypatch):  # noqa: F811
    llm = Translator(fail=True)
    hid, lid = _letter(client, monkeypatch, llm)
    same = client.post(f"/api/letters/{lid}/translate", json={"language": "zh"}).json()
    assert list(same["titles"].values()) == ["Pay HDB arrears $1,240.50"] and llm.calls == 0
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "fr"}).status_code == 422
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).status_code == 503
    assert "translations" not in main._store.get_letter(lid)  # nothing half-saved
    client.headers["X-Letterpal-Key"] = client.post("/api/households").json()["id"]  # another family
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).status_code in (403, 404)


def test_not_explained_yet(client, monkeypatch):  # noqa: F811
    hid = client.post("/api/households").json()["id"]
    lid = upload(client, hid, language="zh").json()["letter_id"]
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).status_code == 409


def test_fake_mode_marks_the_steps_and_saves_nothing(client, monkeypatch):  # noqa: F811
    llm = Translator()
    hid, lid = _letter(client, monkeypatch, llm)
    monkeypatch.setitem(main.app.dependency_overrides, main.get_settings, lambda: Settings(fake_gemini=True))
    r = client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).json()
    assert list(r["titles"].values()) == ["[en] Pay HDB arrears $1,240.50"] and r["cached"] is True
    assert llm.calls == 0 and "translations" not in main._store.get_letter(lid)


def test_the_cap_counts_only_live_calls(client, monkeypatch):  # noqa: F811
    llm = Translator(steps=["x $1,240.50"])
    hid, lid = _letter(client, monkeypatch, llm)
    monkeypatch.setitem(main._caps["translate"], "household", main.TryLimit(1, main.DAY))
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).status_code == 200
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "en"}).status_code == 200  # saved copy
    assert client.post(f"/api/letters/{lid}/translate", json={"language": "ms"}).status_code == 429
