# Project Plan — Hackathon Day

_Written on 5 Dec 2026 for an earlier version of Letterpal, and may be out of date. See the [README](../README.md) for the current build and [build-plan.md](build-plan.md) for the current plan._

## Goal

A deployed, working **main path** and a 3-minute demo that judges believe.

## Scope

**Main path (must ship):**

> Photo of a letter → plain explanation with voice → deadline and actions on a family task list → one linked support scheme

**Stretch goals, in this order:**

1. Scam check ("Is this real?")
2. Form pre-fill with Computer Use (person presses submit)
3. Dialect voices

**Out of scope today:** Singpass login, real user accounts, real letters, native mobile app, payments.

Why this order: Dutiful's user interviews found reminders mattered more than translation, so deadlines and actions are the centre of the demo.

## Questions to answer at check-in

| Question | Why it matters | If the answer is... |
| --- | --- | --- |
| What are the judging criteria? | Decides what to show | Heavy on "push Gemini 4" → move Computer Use up |
| Are API credits provided? | Neon and Carbon are paid only | No credits → run everything on Hydrogen (free tier) |
| Exact Hydrogen model ID? | Avoid wasted calls | Check in AI Studio |
| Submission format and deadline? | Plan the freeze time | Adjust the 15:30 freeze |

## Timeline and go/no-go points

Assumes building starts around 10:00 (the event page gives no times).

| By | Must be true | If not |
| --- | --- | --- |
| Now (talks) | `gcloud` installed; project with billing; APIs enabled; API key in Secret Manager | Ask a Google mentor at once; nothing else matters until this works |
| 10:00 | Repo set up; API key works; 3 demo letters ready | Use the sample letters in `05-demo-and-pitch.md` |
| 11:00 | Bare `/health` app deployed on Cloud Run | Fix setup before any feature work |
| 11:30 | Photo → structured fields (sender, amount, deadline, action) working | Cut voice and Firestore from scope now; show text only |
| 13:00 (lunch) | Main features live on the public URL | Stop adding features; fix the deployment |
| 14:30 | Task list with reminders and scheme link | Hard-code the scheme links for the 3 demo letters |
| 15:30 | **Code freeze.** Rehearse the pitch twice | Show stretch features as slides, not live |

**Computer Use rule:** only attempt it if ahead of plan at 13:00. Otherwise show it as a mock-up slide.

## Roles

**If a pair** (updated 5 Dec, after the backend and both views were built):

- **A — Yu: backend, Gemini and cloud.** Owns the event Google Cloud project and the deploy. Live-test the 3 demo letters against real Gemini and tune `app/prompts/` until results match `samples/README.md`; deploy to Cloud Run; record the demo cache from the demo phone (`DEMO_RECORD=true`); Firestore only if on plan at 13:00; stretch: Computer Use.
- **B — Partner: front end, demo and story.** Test both views on real phones (camera, share sheet, audio) and polish; add Malay and Tamil labels in `web/app.js`; print the demo letters and put the images in the demo phone's gallery; `.pptx` deck from 14:30 with every number checked against its source; 2–3 user quotes; backup video; owns the 3-minute script. Stretch: full scam check in a new `app/scam_links.py`.
- If B joins late, B takes the B list as it stands then; A keeps everything else.

| A owns | B owns | Shared (edit with care) |
| --- | --- | --- |
| `app/*` except `scam_links.py`, `Dockerfile`, `requirements*.txt`, `samples/cache/` | `web/*`, `docs/05-demo-and-pitch.md`, `deck/`, `app/scam_links.py` | `docs/00-plan.md`, `docs/decision-log.md`, `README.md` |

**Contract:** the API table in `README.md`. B shouldn't need backend changes; if B does, B asks A rather than editing `app/`.

**Working together:**

1. Yu adds B as a repo collaborator (write access). The "Protect main" ruleset applies to B too.
2. Keep 0 required approvals so nobody waits; skim each other's PRs at the 13:00 merge.
3. Each person uses their own `@gcplab.me` API key in their own `.env` (separate rate limits). Only A's project is deployed.
4. Small PRs, one branch per task, `git pull --rebase` on `main` before branching, merge as soon as tests pass.
5. Decision-log entries both go at the top; on a merge conflict keep both entries.
6. Before starting, B reads `docs/00-plan.md` and `docs/decision-log.md`.

- Merge at 13:00.

**If solo:** follow the timeline in order; start the pitch deck (`.pptx`) at 14:30 no matter what. Keep tasks in memory and add Firestore only if on plan at 13:00.

## User feedback (10 minutes, before 15:00)

Show the working main path to 2–3 people (a mentor, anyone who cares for an ageing parent). Ask:

- "Would you trust this with your mum's letters?"
- "What would stop you from using it?"

Put one real quote in the pitch.

## Definition of done

- [ ] Public Cloud Run URL works on a phone
- [ ] All 3 demo letters produce correct fields, explanation and tasks
- [ ] Every extracted field shows the original text beside it
- [ ] No eligibility claims anywhere ("may apply" + official link)
- [ ] Pitch rehearsed twice, under 3 minutes
- [ ] README in repo explains how to run it
