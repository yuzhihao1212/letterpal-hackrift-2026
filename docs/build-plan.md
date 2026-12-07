# Build plan, 7–11 Dec 2026

The deadline isn't confirmed. This plan assumes 2025's shape: submission on **Thu 10 Dec in the morning**, showcase Fri 11 Dec. Confirm the real date and update this file.

The rule for cutting scope: evidence and verification beat polish. The 2026 rubric puts 25% on problem and impact, and 25% on a working prototype. It has no separate UX line.

| Day | Build | Done when |
|---|---|---|
| **Mon 7 Dec (evening)** | Confirm the stack. Ask the organisers the two questions in `rebuild-spec.md`. Create the Google Cloud project, Gemini key, Cloud Vision API and the Supabase project (Singapore). Scaffold Next.js from the public `with-supabase` example. Add fake mode and a `/api/health` route. Write the decision-log entries | `npm run build` passes; `/api/health` shows `fake: true` |
| **Tue 8 Dec** | Read (Gemini + OCR in parallel), the quote-in-letter check, value-in-quote checks, masking, then explain and plan with the guards. Write the first 12 synthetic letters and their expected results. Eval runner (fake by default; live with your OK) | One letter goes photo → checked fields → plan on fake data. One approved live eval run (about 72 calls) |
| **Wed 9 Dec** | Scam signals. Ask by voice over the OCR text. Speech. Repeat-letter card. Family list with Supabase anonymous sign-in and row-level security. UI: Scan, Reading, Result with proof highlight, Family. Deploy to Cloud Run. Print and photograph the letters; run the photographed set and the scam set | Live URL works on a phone. Evidence numbers are in `evals/runs/` |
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

That's about 550 Gemini calls. At the v1 rate of about US$0.02 to read and plan one letter, that's roughly US$5–10 (expected, not measured). Cloud Vision adds about 250 pages, possibly inside its free tier (to verify).
