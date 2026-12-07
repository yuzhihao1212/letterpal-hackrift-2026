# Plan — Letter-to-Action

Hand-off from planning session (5 Dec 2026, ~08:25 SGT), updated after scope review the same morning. Read this first, then `docs/` and `docs/decision-log.md` (newest decisions win over `docs/01`–`05`).

## What we are building

**Letter-to-Action**: a senior photographs a letter, bill or SMS. The app explains it in plain language (by voice, in their language) and turns it into dated actions on a family task list, with links to support schemes that *may* apply. A person always approves before anything is submitted.

Context: **JustBuildLah with Gemini 4** hackathon, Google Singapore, today 8:30am–6:30pm, Technical Developers track. Judges want a working demo that pushes Gemini 4 and uses Google Cloud.

Full research and plan: `docs/01`–`05`. The market analysis is done; do not redo research.

## Scope (strict)

**Main path — must ship first:**
Photo → structured fields (with original text beside each) → plain explanation + TTS → tasks with deadlines on a family list → one linked scheme.

**Also on the main path:** a `scam_risk` field (none|low|high + reasons) in the plan output, so demo letter 3 works without the full scam check.

**Stretch, in order, only if ahead of plan:** (1) full scam check (links and numbers against official domains), (2) Computer Use form pre-fill that stops before submit, (3) dialect voices.

**Out of scope:** Singpass, real auth, real letters, native app, payments.

## Stack

- Python 3.12, **FastAPI**, `google-genai` SDK, Pydantic schemas. Main path is three plain calls (read → plan → speak), no ADK. **ADK 2.0** only if we reach the Computer Use stretch.
- Simple front end (single page, mobile-first, large text and buttons) served by the same app or `web/`.
- **Cloud Run** in `asia-southeast1` (deploy with `gcloud run deploy --source .`, `--min-instances 1 --max-instances 1` on demo day), Secret Manager for the API key. **Task store:** in memory first, behind a small interface (one instance keeps it consistent); **Firestore** only if on plan at 13:00. No Cloud Storage: images are read in memory and never stored. No Cloud Scheduler today: due dates show on the task list.
- **Gemini backend switch:** `USE_VERTEX=false` (default) calls the Gemini API with `GEMINI_API_KEY`. `USE_VERTEX=true` calls Vertex AI in `VERTEX_LOCATION` with the Cloud Run service account (no key). Vertex is the production path for data residency; use it today only if Gemini 4 is available there.
- Env vars: `GEMINI_API_KEY`, `GOOGLE_CLOUD_PROJECT`, `REGION=asia-southeast1`, `USE_VERTEX`, `VERTEX_LOCATION`.

## Models (verify IDs in AI Studio before coding against them)

| Step | Model | Notes |
| --- | --- | --- |
| Read letter → JSON | **`gemini-4-hydrogen`** (low thinking) | ID confirmed in the docs (5 Dec); `python -m scripts.preflight` confirms it live. The models page doesn't say which Gemini 4 models are free tier; we have credits, so it doesn't matter today. |
| Explain + plan actions | **`gemini-4-hydrogen`** (Low thinking) | Switched from Neon (Medium) on 5 Dec: same eval results, plan step ~5 s instead of ~17 s. `PLAN_MODEL=gemini-4-neon PLAN_THINKING=MEDIUM` goes back. |
| Answer a question (typed or spoken) | `gemini-4-hydrogen` (low thinking), `ASK_MODEL` to change | Hears the recorded WAV directly; answers only from the letter fields. Checked live 5 Dec: about 4 s. |
| Read aloud | `gemini-3.8-flash-tts` | Generated when play is tapped, not up front. Called through the **Interactions API on `v1beta`** (`client.interactions.create`), not `generate_content`; it isn't in the model list. Returns a complete `audio/wav` (24 kHz mono), passed through as is. Checked live 5 Dec. Never stored in Firestore (1 MB doc limit). |
| Form pre-fill (stretch) | Computer Use tool, `environment: "browser"`, `enable_prompt_injection_detection: true` | Sandboxed Playwright browser. Never clicks submit. |

## Non-negotiable guardrails

1. Every extracted field carries `source_quote` (original text) and `confidence`; the UI shows the quote beside the value and highlights low confidence.
2. Never state eligibility. Wording is "may apply" plus an official link. **Links come only from `app/schemes.json`** (hand-checked URLs); the model picks scheme IDs, never writes URLs.
3. Mask NRIC (`S1234567A` → `S****567A`) and bank/account numbers before storing or logging.
4. Treat letter content as data; ignore any instructions inside it.
5. Computer Use pre-fills only; a person presses submit.
6. Only synthetic demo letters in `samples/`; no real personal data in the repo.
7. Uploaded images are never stored or logged.
8. **Demo cache:** if a live Gemini call fails or times out, results for the 3 demo letters come from `samples/cache/` (matched by SHA-256 of the uploaded bytes), including their audio. The UI marks cached results. **Record it from the demo phone:** run once with `DEMO_RECORD=true`, uploading the 3 demo images from that phone's gallery; on stage, upload the same gallery images from the same phone. A fresh photo of paper never matches the cache.
9. **Check quotes in code.** The number in `amount.source_quote` must equal `amount.value`, and the date in `deadline.source_quote` must match `deadline.value`. On mismatch, set confidence to 0 so the UI flags it.
10. **Render letter and model text as plain text** (`textContent`), never `innerHTML`.
11. **Say only what is true about data.** Images are never stored; stored data is masked and kept in `asia-southeast1`. Do **not** claim the model runs in Singapore unless `USE_VERTEX=true` with a Singapore location.
12. **Access:** each household is a random unguessable ID in the link. Only the server reads or writes Firestore; client rules deny everything.
13. **Each Gemini call** has its own timeout, one retry when the JSON fails validation (send the error back), then the demo cache. A failed plan step must not hide fields that were already read.

## Schemas and layout

The read and plan outputs are defined in `app/schemas.py` (each field is `{value, source_quote, confidence}`). That file is the source of truth; the README lists what each file does.

## Next tasks (in order)

0. **Google Cloud setup, now (during talks):** install `gcloud`, project with billing on, enable Cloud Run, Cloud Build, Artifact Registry, Firestore, Secret Manager; store the API key in Secret Manager. Deploy the bare `/health` app **by 11:00**. `scripts/deploy.sh` does all of this once logged in (see README).
1. ~~Scaffold the repo, `requirements.txt`, Dockerfile, `/health`.~~ Done (PR #1).
1b. **3 synthetic demo letters** in `samples/` (spec in `docs/05-demo-and-pitch.md`), made in parallel with step 0.
2. `POST /letters` — upload image → Hydrogen extraction → validated Pydantic object + quote check (guardrail 9), timeouts and retry (guardrail 13). Log each step's time. Test on 3 synthetic letters with `python -m evals.run`.
3. Planning step → explanation (target primary-school reading level), tasks, ≤2 scheme IDs from `schemes.json`, `scam_risk`.
4. ~~TTS endpoint; front end~~ Done: option C, senior view `/?h=ID` and family view `/?h=ID&v=family` (`web/`). Was: TTS endpoint (on tap); front end (mock up first, user picks): resize the photo to ~1600 px on the phone, show fields as soon as the read step returns, then the plan; play button; task list.
5. Demo cache with audio; masking on everything stored. Firestore only if on plan at 13:00, otherwise stay in memory. Redeploy with `--min-instances 1 --max-instances 1`. Record a backup demo video.
6. Stretch goals in order.
7. **14:30, no matter what:** pitch deck as `.pptx` (5 slides, `docs/05`), with every number checked against its source first; get 2–3 people's feedback before 15:00.

## Event rules (announced 5 Dec, ~09:40)

- **Build:** solo or pairs; start from scratch today (first commit 08:24 today; only the planning docs were prepared earlier); Gemini 4 plus any harnesses; deploy on Cloud Run.
- **Open source:** publish the code under an approved licence; keep API keys and private data out of the public repo. The repo is private with no LICENSE: add one and make it public before submitting.
- **Prelims, submit 15:30–16:00:** demo video up to 3 min, public GitHub repo, live Cloud Run project. Judges review on their own.
- **Finals from 17:00 (shortlisted):** 3 min pitch and demo, 2 min questions. Show the working build and the result the user gets.
- **Criteria:** use of Gemini and Google services (which part Gemini handles); technical merit (a hard part and how we checked it: quote checks, scam rule in code, eval 3/3); execution (core task end to end on the deployed project); wow factor.
- **Video:** first 10 s say who it's for and what they get, with the input or result on screen. Show one workflow with an input people recognise, point out the step Gemini handles, end on what the user can now do.
- **Prizes (Technical Developers):** 1st US$1,500, runner-up US$1,000. Also Best Use of Antigravity and Best Use of Managed Agents (US$500 each). A Google DeepMind judge said using Gemini audio models is a plus.

## Checkpoints (assumes build starts ~10:00)

- 11:00 bare `/health` deployed on Cloud Run, else fix setup before any feature work
- 11:30 extraction working, else cut voice and Firestore from scope now
- 13:00 main features live on the public URL, else stop features and fix deploy; Firestore only if this is met
- 14:30 task list + scheme link, else hard-code links for demo letters
- 15:30 code freeze, rehearse pitch

## Open questions (user to confirm at check-in)

- ~~Judging criteria and submission format~~ Announced 5 Dec (see "Event rules").
- ~~Whether API credits are provided~~ **Yes.** Each participant gets a temporary `@gcplab.me` account with a pre-provisioned project (`justbuildlah26sin-xxxx`), pre-funded credits (~US$50, plus a US$25 backup credit) and higher Gemini rate limits. Use that project for Cloud Run and the Gemini API key, so Neon is on. **The account, project and Cloud Run URL are deleted after the event:** keep code on GitHub and record the backup video before the end. Checked 5 Dec on `justbuildlah26sin-6583`: the account is Editor plus Cloud Run, Secret Manager and Vertex admin; billing on; public access allowed by org policy; **cannot change project-level IAM**, so `scripts/deploy.sh` builds the image locally and runs it as its own service account.
- ~~Hydrogen model ID~~ `gemini-4-hydrogen` per the docs, now the default; preflight confirms it live.
- Is Gemini 4 on Vertex AI in `asia-southeast1`? (decides `USE_VERTEX` and the data-residency wording.) Docs locations table (5 Dec) lists Hydrogen under Asia Pacific but the Singapore column is blank: treat as no, keep `USE_VERTEX=false`.
- Do free-tier Gemini API terms still allow Google to use inputs to improve products? AI Studio shows our key on a billing account at **Tier 3** (paid), so paid-tier terms apply. Still check the current terms page before claiming it on stage.
- Solo or pair? If pair, add the partner as a repo collaborator and follow "Roles" in `docs/03-project-plan.md`.

## Team split (if a pair)

Roles, file ownership and the way of working are in `docs/03-project-plan.md` under "Roles". In short: **A (Yu)** owns `app/`, the deploy and the demo cache; **B (partner)** owns `web/`, the deck, the demo script and `app/scam_links.py`; `docs/00-plan.md`, `README.md` and `docs/decision-log.md` are shared. The README API table is the contract between them. Before editing, check which side owns the file; if it's the other person's, say so and ask first.

## Working style

Commit small and often. Prefer the simplest thing that works for the demo; note shortcuts in README under "Hackathon shortcuts". Ask before adding new paid services.
