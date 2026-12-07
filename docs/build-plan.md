# Build plan, 7–11 Dec 2026

The deadline isn't confirmed. This plan assumes 2025's shape: submission on **Thu 10 Dec in the morning**, showcase Fri 11 Dec. Confirm the real date and update this file.

The rule for cutting scope: evidence and verification beat polish. The 2026 rubric puts 25% on problem and impact, and 25% on a working prototype. It has no separate UX line.

| Day | Build | Done when |
|---|---|---|
| **Mon 7 Dec (evening)** | Bring the app into this repo in five commits. Create the Google Cloud project, Gemini key and Cloud Vision API. Change `scripts/deploy.sh` for the new project. Run `scripts/preflight.py` against the new key | `pytest` passes; `/health` shows `fake_gemini: true` locally; preflight passes |
| **Tue 8 Dec** | OCR beside the Gemini read, with a fake answer for fake mode. The quote-in-letter check against the OCR text. Add about 3 new synthetic letters (bank OTP scam, fake CPF scam, a second genuine SMS) to the existing 9, with their expected results | One letter goes photo → OCR-checked fields → plan on fake data. One approved live eval run (about 72 calls) |
| **Wed 9 Dec** | Scam signals in code. Ask by voice over the OCR text. Highlights drawn from OCR word boxes. Deploy to Cloud Run. Print and photograph the letters; run the photographed set and the scam set | Live URL works on a phone. Evidence numbers are in `evals/runs/` |
| **Wed 9 Dec (evening)** | User test with 5 or 6 people. Baseline run with no checks. Safety run | Results written in `docs/evidence.md` |
| **Thu 10 Dec (morning)** | Record the demo fallbacks. Demo video (3–5 min) and PDF deck. README with how to try it | Submitted before the deadline |
| **Fri 11 Dec** | Showcase. `MIN_INSTANCES=1` on Cloud Run | |

## Cut first if behind

1. Setup screens beyond language (keep the defaults).
2. Pal animations (keep static poses).
3. Multi-photo letters (one photo only).
4. Malay and Tamil evals (say they weren't tested).
5. Calendar `.ics` export.

## Never cut

- Fake mode.
- Quote-in-letter and value-in-quote checks.
- Scam override and the 1799 line.
- No eligibility claims.
- Masking.
- The baseline comparison.
- At least some user feedback.

## Live AI spend (ask before each)

| Run | Calls (rough) | Why |
|---|---|---|
| First prompt check | 10–20 | Make sure the schemas and models answer |
| Clean eval | 12 letters × 3 runs × 2 languages × 2 steps ≈ 150 | Accuracy |
| Photographed set | ≈ 60 photos × 2 steps ≈ 120 | Robustness |
| Scam set | ≈ 40 messages × 2 steps ≈ 80 | Misses and false alarms |
| Baseline | Same as clean, no checks ≈ 150 | What the checks add |
| Demo recording | ≈ 20 | Fallbacks |

That's about 550 Gemini calls. At the measured rate of about US$0.02 to read and plan one letter, that's roughly US$5–10 (expected, not measured). Cloud Vision adds about 250 pages, possibly inside its free tier (to verify).
