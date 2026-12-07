"""One task as an iCalendar file (RFC 5545), so the helper's own phone calendar reminds them.

An all-day event on the due date, with an alert at 9 am the day before. No link back to the
household goes in the file: calendars sync to other services, and the link is the only key.
"""

from datetime import date, datetime, timedelta, timezone


def _escape(text: str) -> str:
    return (text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,")
            .replace("\r\n", "\\n").replace("\n", "\\n"))


def _fold(line: str) -> str:
    """Lines longer than 75 octets continue on the next line after a space (RFC 5545 3.1).

    Counted in UTF-8 bytes and never split inside a character, since titles can be Chinese or Tamil.
    """
    out, cur, size = [], "", 0
    for ch in line:
        n = len(ch.encode("utf-8"))
        limit = 75 if not out else 74  # a continuation line starts with one space
        if size + n > limit:
            out.append(cur)
            cur, size = "", 0
        cur += ch
        size += n
    out.append(cur)
    return "\r\n ".join(out)


def task_ics(task: dict, sender: str | None = None) -> str:
    due = date.fromisoformat(task["due_date"])
    title = task["title"].strip()
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Letterpal//Task reminder//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        f"UID:{task['id']}@letterpal",  # the same task added twice updates one event in most calendar apps
        f"DTSTAMP:{stamp}",
        f"DTSTART;VALUE=DATE:{due:%Y%m%d}",
        f"DTEND;VALUE=DATE:{due + timedelta(days=1):%Y%m%d}",
        f"SUMMARY:{_escape(title)}",
        *([f"DESCRIPTION:{_escape('Letter from ' + sender)}"] if sender else []),
        "TRANSP:TRANSPARENT",  # an all-day reminder, not a busy block
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        f"DESCRIPTION:{_escape(title)}",
        "TRIGGER:-PT15H",  # 9 am the day before an all-day event that starts at midnight
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return "\r\n".join(_fold(l) for l in lines) + "\r\n"
