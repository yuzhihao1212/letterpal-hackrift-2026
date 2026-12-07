from app.calendar import task_ics


def unfold(ics: str) -> list[str]:
    return ics.replace("\r\n ", "").split("\r\n")


def test_all_day_event_with_an_alert_the_day_before():
    ics = task_ics({"id": "t1", "title": "Pay HDB arrears $1,240.50", "due_date": "2026-12-19"}, "HDB")
    lines = unfold(ics)
    assert "DTSTART;VALUE=DATE:20261219" in lines and "DTEND;VALUE=DATE:20261220" in lines
    assert "SUMMARY:Pay HDB arrears $1\\,240.50" in lines  # commas escaped
    assert "DESCRIPTION:Letter from HDB" in lines
    assert "TRIGGER:-PT15H" in lines and "UID:t1@letterpal" in lines
    assert ics.endswith("\r\n") and "\n" not in ics.replace("\r\n", "")


def test_long_chinese_title_folds_without_splitting_characters():
    title = "在十二月十九日之前到建屋发展局缴付欠款一千二百四十元五角，如有困难请打电话"
    ics = task_ics({"id": "t2", "title": title, "due_date": "2026-12-19"})
    for line in ics.split("\r\n"):
        assert len(line.encode("utf-8")) <= 75
    assert f"SUMMARY:{title}" in unfold(ics)
    assert "DESCRIPTION:Letter from" not in ics  # no sender, no description


def test_no_link_to_the_household_in_the_file():
    ics = task_ics({"id": "t3", "title": "Call; then pay\nsoon", "due_date": "2027-01-05"})
    assert "http" not in ics and "?h=" not in ics
    assert "SUMMARY:Call\\; then pay\\nsoon" in unfold(ics)
