# Decision log

Newest entry at the top. Each entry records what changed, why, and how it was checked. Decisions made before the event in `letter-to-action` are logged here again because they carry into this build.

## 2026-12-07 · Stack: Next.js + AI SDK + Supabase, deployed on Cloud Run
- **From → to:** FastAPI, vanilla JS, Firestore and link-only households (JustBuildLah) → Next.js 16 with AI SDK v7 and `@ai-sdk/google`, Supabase in Singapore with anonymous sign-in and row-level security, and Cloud Run in `asia-southeast1`.
- **Why:** proposed by Claude on 7 Dec; waiting for Yu's yes.
- **Problem it solves:** the old households were protected only by an unguessable link, and a rebuild in the same stack would look like the same app.
- **Why this way:**
  - FastAPI again would be the fastest rebuild, but it looks unchanged.
  - Next.js plus a Python API means two deploys.
  - Vercel's time limit and region are unchecked.
- **Trade-offs:** every check gets rewritten in TypeScript, the masking regex and the four-language eligibility hedges included. That costs time, and those rules have to be tested again (expected, not measured). One stack and one deploy save time later.
- **Risks to watch:** whether AI SDK streams Gemini TTS (unverified). If it doesn't, Listen waits for the whole clip.
- **Verified:** the installed `@ai-sdk/google` types list `gemini-4-hydrogen`, `gemini-3.8-flash-tts`, `thinkingLevel` and `speech()`. Nothing has been run.
- **Status:** proposed.

## 2026-12-07 · Rebuild from an empty repo; reuse behaviour, never code
- **From → to:** the JustBuildLah code in `letter-to-action` → a fresh build in `letterpal-hackrift-2026`, from the behaviour written down in `docs/rebuild-spec.md`.
- **Why:** organisers, 5 and 6 Dec (texts to Yu): start from zero when the event starts. The idea, the pipeline logic and the design approach may be reused, and the UI should differ.
- **Problem it solves:** keeps the entry fair under the event's rules.
- **Why this way:**
  - Copying files in stages so they look new was rejected: it breaks the rule.
  - Using the 14 Nov `Hackdrift2026` starter was also rejected: it's code written before the event. The build scaffolds from the public `with-supabase` example instead.
- **Trade-offs:** about a day of rebuild time that copying would have saved. In return, a cleaner design (OCR cross-check, real auth) and an honest pitch.
- **Risks to watch:** the organisers haven't said whether a public scaffold is fine or whether "UI should differ" still holds. Ask in writing.
- **Verified:** the repo holds only the GitHub initial commit (`cb156fb`, 7 Dec 19:23 SGT).
- **Status:** decided.

## 2026-12-07 · Evidence and verification before polish
- **From → to:** the JustBuildLah build spent most of 6 Dec on UI → this build spends its time first on an OCR cross-check, scam signals in code and an evidence harness (photographed letters, a scam set, a baseline, a small user test).
- **Why:** the HackRift 2026 rubric shown at the 7 Dec briefing: Problem & Impact 25%, Prototype & Technical Execution 25%, Solution & Innovation 20%, Feasibility 15%, Demo & Pitch 15%. It has no separate UX line, and a strong submission needs "evidence of potential impact". Claude's review on 7 Dec found the weakest points:
  - no user testing;
  - evals run only on clean synthetic screenshots;
  - quotes never checked against the letter itself.
- **Problem it solves:** in v1, a value only had to match the model's own quote, so a made-up quote could pass. Gemini's photo boxes also missed "$268.40" on 4 of 7 reads of the Chinese letter.
- **Why this way:** a second Gemini call isn't independent. Tesseract in the browser is free, but it's weak on Chinese and phone photos (expected).
- **Trade-offs:** adds Cloud Vision (one more API and key) and probably 1–2 s per letter if it runs after Gemini rather than beside it (expected, not measured). The setup screens and animations get cut first if time runs short.
- **Verified:** rubric from Yu's photos of the briefing slides.
- **Status:** proposed.

## 2026-12-06 · Carried over: proof on the photo (1A) and the change card (2A)
- **From → to:** facts listed in text only → tap a fact and the photo zooms to its highlighted line (1A). A repeat letter shows a change card on top: the Nth reminder, the old amount and the new amount, and days left (2A).
- **Why:** Yu picked these from mockups on 6 Dec in `letter-to-action`. A per-sender thread is a day-4 extra, only if ahead of plan.
- **Why this way:** this build draws the highlight from OCR word boxes instead of Gemini's box (see above).
- **Trade-offs:** the change card links on exact reference numbers only, so a reminder with a changed reference won't link.
- **Status:** decided, not built.

## 2026-12-06 · Carried over: ink-stamped look, one main button, Pal in four poses
- **From → to:** a flat UI → ink edges with hard offset shadows. Only one stamped card (the answer) and one filled ink button per screen; buttons drop 3 px when pressed.
- **Why:** Yu picked option B from a mockup on 6 Dec. A (soft shadows) added no contrast, and C (tonal layers) lowered text contrast.
- **Pal:** the envelope with round glasses, in four poses (wave, point, stop, done). Redraw it as one SVG set with one stroke width. Green `#16704a` is used only for the done tick, and red `#b3261e` only for the scam pose's message bubble. Glossy 3D "AI" icons aren't wanted.
- **Brand rule to add:** illustrations may use green and red only with their app meaning.
- **Status:** decided, not built.
