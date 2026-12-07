"""OCR cross-check: Vision's reading proves each quote is on the letter and places its box."""

import json

import pytest
from fastapi.testclient import TestClient

import app.main as main
from app import demo_cache, ocr
from app.checks import OcrText, check_against_ocr
from app.config import Settings
from app.pipeline import apply_ocr
from app.schemas import LetterExtraction
from app.store import MemoryStore
from tests.fixtures import HDB_READ
from tests.test_api import client, upload  # noqa: F401  (client is a fixture)


def line(y: int, text: str, x0: int = 50) -> list:
    """One printed line as Vision gives it: a word and its box each, left to right."""
    words, x = [], x0
    for w in text.split():
        words.append([w, [y, x, y + 15, x + len(w) * 6]])
        x += len(w) * 6 + 6
    return words


HDB_OCR = {"words": [
    *line(60, "HOUSING & DEVELOPMENT BOARD"),
    *line(100, "Our Ref: HDB/AR/2026/0481273"),
    *line(300, "As of 1 November, the total outstanding arrears amount to $ 1,240.50 ."),
    *line(340, "Please pay the outstanding arrears by 19 December 2026 ."),
    *line(380, "HDB may take further action against you if it stays unpaid."),
    *line(420, "If you need help, please contact your HDB Branch as soon as possible."),
]}


def hdb() -> LetterExtraction:
    return LetterExtraction.model_validate(HDB_READ["extraction"])


# ---- Vision's answer ----

def test_parse_scales_boxes_and_fills_left_out_zeros():
    answer = {"fullTextAnnotation": {"pages": [{"width": 2000, "height": 1000, "blocks": [{"paragraphs": [{"words": [
        {"symbols": [{"text": "P"}, {"text": "a"}, {"text": "y"}],
         "boundingBox": {"vertices": [{"x": 200}, {"x": 400}, {"x": 400, "y": 100}, {"x": 200, "y": 100}]}},
        {"symbols": [{"text": "."}], "boundingBox": {"vertices": [{"x": 5, "y": 5}] * 4}},  # no area: dropped
    ]}]}]}]}}
    assert ocr.parse(answer) == {"words": [["Pay", [0, 100, 100, 200]]]}


def test_parse_of_a_photo_with_no_text():
    assert ocr.parse({}) == {"words": []}


# ---- Finding a quote ----

def test_finds_a_quote_whatever_the_spacing_case_and_punctuation():
    doc = OcrText(HDB_OCR["words"])
    assert doc.find("the total outstanding arrears amount to $1,240.50")
    assert doc.find("housing & development board")


def test_tolerates_an_ocr_slip_in_a_word():
    words = [w if w[0] != "outstanding" else ["outstandinq", w[1]] for w in HDB_OCR["words"]]
    assert OcrText(words).find("the total outstanding arrears amount to $1,240.50")


def test_a_dropped_word_does_not_pull_in_the_next_lines_number():
    # Vision dropped "via" (samples/letter-1, 7 Dec); the quote's window then reached into the
    # next item's "3.", and that digit failed the every-digit rule.
    words = line(10, "You may pay AXS, internet banking or at any HDB Branch, quoting the reference number above. 3. If you")
    doc = OcrText(words)
    span = doc.find("You may pay via AXS, internet banking or at any HDB Branch, quoting the reference number above.")
    assert span and "3" not in doc.text[span[0]:span[1]]


def test_never_tolerates_a_different_digit():
    # One digit off is a different amount or reference, even if it's an OCR slip: a person checks it.
    words = [w if w[0] != "1,240.50" else ["1,248.50", w[1]] for w in HDB_OCR["words"]]
    assert OcrText(words).find("the total outstanding arrears amount to $1,240.50") is None
    words = [w if w[0] != "HDB/AR/2026/0481273" else ["HDB/AR/2026/O481273", w[1]] for w in HDB_OCR["words"]]
    assert OcrText(words).find("Our Ref: HDB/AR/2026/0481273") is None


def test_a_sentence_that_is_not_on_the_letter_is_not_found():
    doc = OcrText(HDB_OCR["words"])
    assert doc.find("a late fee of $50 will be charged") is None
    assert doc.find("total outstanding arrears amount to $9,999.99") is None


def test_short_quotes_must_match_exactly():
    doc = OcrText(line(10, "HDB Branch"))
    assert doc.find("HDB")
    assert doc.find("HBD") is None


def test_chinese_text_split_into_pieces_still_matches():
    doc = OcrText(line(10, "请于 2026 年 12 月 22 日 前 付款"))
    assert doc.find("请于2026年12月22日前付款")
    assert doc.find("２０２６年１２月２２日")  # full-width digits fold to the same text


def test_a_table_row_joined_into_one_quote_passes_only_on_one_line():
    # Vision reads the label column, then the amounts column under its header: the row's two
    # ends are far apart in reading order (as on samples/letter-2-hospital-bill.png).
    words = [*line(500, "Less: MediSave"), *line(532, "AMOUNT PAYABLE"), *line(254, "Amount (S$)", x0=808),
             ["(200.00)", [500, 850, 511, 900]], ["860.00", [532, 855, 540, 905]]]
    doc = OcrText(words)
    assert doc.find("AMOUNT PAYABLE 860.00") is None
    assert len(doc.locate("AMOUNT PAYABLE 860.00")) == 2
    assert doc.locate("AMOUNT PAYABLE 200.00") is None  # 200.00 is on the MediSave line
    assert doc.locate("AMOUNT PAYABLE 60.00") is None  # not inside "860.00": whole words only


def test_a_quote_shortened_with_dots_needs_every_part_on_the_letter():
    doc = OcrText(HDB_OCR["words"])
    assert doc.locate("Please pay the outstanding arrears ... HDB may take further action")
    assert doc.locate("Please pay the outstanding arrears … a late fee of $50 applies") is None


def test_a_quote_printed_twice_takes_the_copy_nearest_geminis_box():
    words = [*line(340, "the total amount to $827.00"), *line(369, "Please pay $827.00 by 20 November")]
    doc = OcrText(words)
    pay_line = doc.box(*doc.find("$827.00", near=[369, 100, 379, 200]))
    assert pay_line[0] == 369
    assert doc.box(*doc.find("$827.00"))[0] == 340  # no box from Gemini: the first copy


def test_every_demo_letter_passes_against_its_recorded_vision_reading():
    """Real Vision readings (scripts/record_ocr.py, 7 Dec): no false flags on the demo letters."""
    from pathlib import Path

    cache = Path(__file__).resolve().parent.parent / "samples" / "cache"
    checked = 0
    for path in cache.glob("*.json"):
        entry = json.loads(path.read_text(encoding="utf-8"))
        if "ocr" not in entry:
            continue
        out = apply_ocr(entry["read"], entry["ocr"], Settings())
        assert out["ocr"] == "checked" and out["low_confidence"] == [], path.name
        assert out["extraction"]["sender"]["box"], path.name
        checked += 1
    assert checked == 4


# ---- The cross-check ----

def test_found_quotes_take_their_box_from_vision():
    checked, notes = check_against_ocr(hdb(), HDB_OCR)
    assert notes == []
    amount_line = [b for t, b in HDB_OCR["words"] if b[0] == 300]
    the = next(b for t, b in HDB_OCR["words"] if t == "the" and b[0] == 300)
    assert checked.amount.box == [300, the[1], 315, amount_line[-2][3]]  # "the" to "1,240.50", not the "."
    assert checked.sender.box[0] == 60 and checked.deadline.box[0] == 340
    assert checked.amount.confidence == 0.95


def test_a_quote_not_on_the_letter_is_flagged_and_loses_its_box():
    e = hdb()
    e.amount.source_quote = "a penalty of $1,240.50 is now due"
    e.amount.box = [300, 50, 315, 400]
    checked, notes = check_against_ocr(e, HDB_OCR)
    assert checked.amount.confidence == 0.5 and checked.amount.box == []
    assert notes == ["amount: quote not found on the letter"]


def test_a_field_the_letter_does_not_have_is_left_alone():
    e = hdb()
    e.amount.value, e.amount.source_quote = None, ""
    checked, notes = check_against_ocr(e, HDB_OCR)
    assert checked.amount == e.amount and notes == []


def test_no_text_from_vision_changes_nothing():
    checked, notes = check_against_ocr(hdb(), {"words": []})
    assert checked == hdb() and notes == ["ocr: no text found, quotes not cross-checked"]


def test_apply_ocr_marks_unchecked_reads_and_flags_unfound_quotes():
    s = Settings()
    assert apply_ocr(HDB_READ, None, s)["ocr"] == "unavailable"
    bad = json.loads(json.dumps(HDB_READ))
    bad["extraction"]["deadline"]["source_quote"] = "by 31 January 2027"
    out = apply_ocr({**bad, "check_notes": ["earlier note"]}, HDB_OCR, s)
    assert out["ocr"] == "checked"
    assert out["low_confidence"] == ["deadline"]
    assert out["check_notes"] == ["earlier note", "deadline: quote not found on the letter"]


# ---- The upload route ----

def test_upload_cross_checks_with_vision(client, monkeypatch):  # noqa: F811
    monkeypatch.setenv("OCR", "vision")
    monkeypatch.setattr(ocr, "read_text", lambda image, s: HDB_OCR)
    hid = client.post("/api/households").json()["id"]
    body = upload(client, hid).json()
    assert body["ocr"] == "checked"
    assert body["extraction"]["amount"]["box"][0] == 300
    assert body["low_confidence"] == []


def test_upload_still_reads_when_vision_fails(client, monkeypatch):  # noqa: F811
    monkeypatch.setenv("OCR", "vision")

    def down(image, s):
        raise ocr.OCRError("vision answered 403")

    monkeypatch.setattr(ocr, "read_text", down)
    hid = client.post("/api/households").json()["id"]
    r = upload(client, hid)
    assert r.status_code == 201
    assert r.json()["ocr"] == "unavailable" and r.json()["extraction"]["amount"]["value"] == 1240.5


def test_ocr_off_never_calls_vision(client, monkeypatch):  # noqa: F811
    hid = client.post("/api/households").json()["id"]  # conftest: OCR=off, and read_text fails the test
    assert upload(client, hid).json()["ocr"] == "unavailable"


def test_demo_record_keeps_geminis_reading_and_visions_apart(client, monkeypatch, tmp_path):  # noqa: F811
    monkeypatch.setenv("OCR", "vision")
    monkeypatch.setattr(ocr, "read_text", lambda image, s: HDB_OCR)
    monkeypatch.setitem(main.app.dependency_overrides, main.get_settings,
                        lambda: Settings(demo_record=True, gemini_api_key="k", ocr="vision"))
    hid = client.post("/api/households").json()["id"]
    upload(client, hid)
    entry = json.loads(next(tmp_path.glob("*.json")).read_text(encoding="utf-8"))
    assert entry["ocr"] == HDB_OCR
    assert "ocr" not in entry["read"]  # applied on top each time, never baked into the saved read


def test_fake_mode_uses_saved_ocr_and_never_calls_vision(monkeypatch, tmp_path):
    monkeypatch.setenv("FAKE_GEMINI", "true")
    monkeypatch.setenv("OCR", "vision")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setattr(main, "_store", MemoryStore())
    monkeypatch.setattr(demo_cache, "CACHE_DIR", tmp_path)
    (tmp_path / f"{demo_cache.FAKE_KEY}.json").write_text(json.dumps({"read": HDB_READ, "ocr": HDB_OCR}))
    c = TestClient(main.app)
    assert c.get("/health").json()["ocr"] == "cache"
    hid = c.post("/api/households").json()["id"]
    body = upload(c, hid, data=b"\x89PNG anything").json()
    assert body["cached"] is True and body["ocr"] == "checked"
    assert body["extraction"]["sender"]["box"][0] == 60


@pytest.mark.parametrize("ocr_setting, fake, shown", [("vision", False, "vision"), ("off", False, "off"), ("off", True, "off")])
def test_health_reports_ocr(monkeypatch, ocr_setting, fake, shown):
    monkeypatch.setenv("OCR", ocr_setting)
    monkeypatch.setenv("FAKE_GEMINI", "true" if fake else "false")
    assert TestClient(main.app).get("/health").json()["ocr"] == shown
