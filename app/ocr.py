"""A second reading of the letter by Google Cloud Vision, independent of Gemini.

Vision's DOCUMENT_TEXT_DETECTION gives every word on the photo with its box. Code uses it to
check that each quote Gemini copied is really on the letter, and to mark the quote's line on
the photo from Vision's word boxes instead of a box Gemini guessed (checks.check_against_ocr).

The call authenticates as the Cloud Run service account (or, locally, your
`gcloud auth application-default login`), so there is no extra key. Nothing here stores the
photo or the text; the demo cache keeps Vision's reading of the synthetic sample letters only.
"""

import base64

import google.auth
from google.auth.transport.requests import AuthorizedSession

from app.config import Settings

URL = "https://vision.googleapis.com/v1/images:annotate"
SCOPES = ["https://www.googleapis.com/auth/cloud-platform"]
SCALE = 1000  # boxes use the same [ymin, xmin, ymax, xmax], 0-1000 scale as Gemini's


class OCRError(Exception):
    pass


_session: AuthorizedSession | None = None


def _get_session(s: Settings) -> AuthorizedSession:
    global _session
    if _session is None:
        creds, _ = google.auth.default(scopes=SCOPES)
        # Locally, user credentials bill the project named in GOOGLE_CLOUD_PROJECT, not whatever
        # project gcloud last pointed at. On Cloud Run the service account's own project is used.
        if s.project and hasattr(creds, "with_quota_project"):
            creds = creds.with_quota_project(s.project)
        _session = AuthorizedSession(creds)
    return _session


def read_text(image: bytes, s: Settings) -> dict:
    """Vision's reading of one photo: {"words": [[text, box], ...]} in reading order."""
    body = {"requests": [{
        "image": {"content": base64.b64encode(image).decode()},
        "features": [{"type": "DOCUMENT_TEXT_DETECTION"}],
        "imageContext": {"languageHints": ["en", "zh"]},
    }]}
    try:
        resp = _get_session(s).post(URL, json=body, timeout=s.ocr_timeout_s)
    except Exception as e:  # network, auth: the read goes on without the cross-check
        raise OCRError(f"vision request failed: {type(e).__name__}") from None
    if resp.status_code != 200:
        raise OCRError(f"vision answered {resp.status_code}")
    answer = (resp.json().get("responses") or [{}])[0]
    if "error" in answer:
        raise OCRError(f"vision error {answer['error'].get('code')}")
    return parse(answer)


def parse(answer: dict) -> dict:
    """Words with boxes from one Vision response. A photo with no text gives no words."""
    full = answer.get("fullTextAnnotation") or {}
    words: list[list] = []
    for page in full.get("pages", []):
        w, h = page.get("width") or 0, page.get("height") or 0
        if not w or not h:
            continue
        for block in page.get("blocks", []):
            for para in block.get("paragraphs", []):
                for word in para.get("words", []):
                    text = "".join(sym.get("text", "") for sym in word.get("symbols", []))
                    box = _box(word.get("boundingBox", {}).get("vertices", []), w, h)
                    if text and box:
                        words.append([text, box])
    return {"words": words}


def _box(vertices: list[dict], w: int, h: int) -> list[int] | None:
    """Pixel corners (Vision leaves out a 0 coordinate) to [ymin, xmin, ymax, xmax] on 0-1000."""
    if not vertices:
        return None
    xs = [v.get("x", 0) for v in vertices]
    ys = [v.get("y", 0) for v in vertices]
    clamp = lambda n: max(0, min(SCALE, round(n)))  # noqa: E731
    box = [clamp(min(ys) / h * SCALE), clamp(min(xs) / w * SCALE), clamp(max(ys) / h * SCALE), clamp(max(xs) / w * SCALE)]
    return box if box[2] > box[0] and box[3] > box[1] else None
