"""A bill with a scheme ends by saying the scheme may help, exactly once (ensure_may_help).

The 8 Dec live eval found the model writing "ComCare may also help", which code didn't
recognise, so it added its own line and the reader saw it twice."""
import pytest

from app.pipeline import MAY_HELP, ensure_may_help
from app.schemas import LetterPlan
from tests.fixtures import HDB_PLAN, HDB_READ

COMCARE = [{"id": "comcare", "name": "ComCare (MSF)"}]


def plan(explanation, language="en"):
    return LetterPlan.model_validate({**HDB_PLAN, "language": language, "explanation": explanation})


@pytest.mark.parametrize("language,said", [
    ("en", "You owe $1,240.50 by 19 Dec. ComCare may also help if paying is hard, and the agency decides."),
    ("en", "You owe $1,240.50. ComCare might help. The agency decides."),
    ("zh", "您欠了 $1,240.50。ComCare 可能也会帮到您，由有关机构决定。"),
    ("ms", "Anda berhutang $1,240.50. ComCare mungkin juga boleh membantu. Agensi yang menentukan."),
    ("ta", "நீங்கள் $1,240.50 கட்ட வேண்டும். ComCare திட்டமும் உதவலாம்; அந்த அமைப்புதான் முடிவு செய்யும்."),
])
def test_a_scheme_line_the_model_already_wrote_is_not_added_again(language, said):
    assert ensure_may_help(plan(said, language), HDB_READ["extraction"], COMCARE, language).explanation == said


def test_the_line_is_added_once_when_the_model_left_it_out():
    out = ensure_may_help(plan("You owe $1,240.50 by 19 Dec."), HDB_READ["extraction"], COMCARE, "en").explanation
    assert out.endswith(MAY_HELP["en"].format(name="ComCare"))
    again = ensure_may_help(plan(out), HDB_READ["extraction"], COMCARE, "en").explanation
    assert again == out


def test_tamil_gets_its_own_line_not_english():
    out = ensure_may_help(plan("நீங்கள் $1,240.50 கட்ட வேண்டும்.", "ta"), HDB_READ["extraction"], COMCARE, "ta").explanation
    assert out.endswith(MAY_HELP["ta"].format(name="ComCare"))
    assert "agency" not in out
