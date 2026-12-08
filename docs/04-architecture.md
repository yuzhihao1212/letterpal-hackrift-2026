# Architecture

_Written on 5 Dec 2026 for an earlier version of Letterpal, and may be out of date. The [README](../README.md#what-gemini-does-and-what-code-checks) shows the current checks._

> **Updated 5 Dec 2026 (see `decision-log.md`):** for the hackathon build, Cloud Storage and Cloud Scheduler are dropped (images are never stored; due dates show on the task list), ADK is used only for the Computer Use stretch, and scheme links come from a fixed `app/schemes.json`. The diagram below is the full design.

> **Updated after the architecture review (5 Dec 2026):** model calls go to the Gemini API by default, which is not pinned to Singapore; `USE_VERTEX=true` switches to Vertex AI in a chosen region. Audio is generated on tap and never stored. Tasks live in memory on one Cloud Run instance first; the Firestore model below is used only if on plan at 13:00. See guardrails below and `decision-log.md`.

## Overview

```mermaid
flowchart LR
    U[Senior or caregiver<br/>phone browser] -->|photo / screenshot| FE[Web app<br/>Cloud Run asia-southeast1]
    FE --> API[API + ADK agent<br/>Cloud Run]
    API -->|1. Read| H[Gemini 4 Hydrogen<br/>structured extraction]
    API -->|2. Plan| N[Gemini 4 Neon<br/>explain + actions + schemes]
    API -->|3. Speak| T[Gemini 3.8 Flash TTS]
    API -->|stretch: 4. Pre-fill| CU[Computer Use<br/>sandboxed browser]
    API --> FS[(Firestore<br/>tasks, masked letters)]
    API --> GCS[(Cloud Storage<br/>images, short retention)]
    SCH[Cloud Scheduler] -->|deadline reminders| API
    CU -.->|person reviews and submits| U
```

## Steps and models

| Step | Model / service | Input | Output |
| --- | --- | --- | --- |
| 1. Read | Gemini 4 Hydrogen (low thinking) | Image or PDF | JSON: `sender`, `letter_type`, `amount`, `deadline`, `required_action`, `reference_no`, `urgency`, `source_quotes` (original text per field), `confidence` per field |
| 2. Explain and plan | Gemini 4 Neon (High thinking) — fall back to Hydrogen if no credits | Step 1 JSON + user language | Plain explanation (target: primary-school reading level), task list with dates, up to 2 schemes that "may apply" with official URLs, scam warning signs |
| 3. Speak | Gemini 3.8 Flash TTS | Explanation text + language | Audio |
| 4. Pre-fill (stretch) | Computer Use tool, `enable_prompt_injection_detection: true` | Task + approved fields | Filled form, stopped before submit |

## Data model (Firestore)

> **Updated 6 Dec 2026:** built as `FirestoreStore` in `app/store.py`, switched on with `STORE=firestore`. One document per household instead of one per letter and task, so the Family page's 5-second refresh reads one document. The plan below this note was the build-day design.

```
households/{householdId}
  id, caregiver_name, created_at, expire_at (TTL: deleted after 90 days untouched)
  letters: {letterId: {language, read{...}, plan{...}, cached, created_at}}   # masked
  tasks:   {taskId: {letter_id, title, due_date, status: "todo" | "done", ...}}
  answers: {answerId: {letter_id, question, answer, source_quote, created_at}}
ids/{letterId | taskId | answerId}
  household_id, kind     # which household an ID in an API path belongs to
```

A household document holds about 100 letters before Firestore's 1 MiB document limit.

Build-day design, kept for reference:

```
households/{householdId}
  members: [{name, role: "senior" | "caregiver", language}]
letters/{letterId}
  householdId, createdAt, sender, type, amount, deadline,
  summary, fields{...}, sourceQuotes{...}, maskedText, imagePath, expiresAt
tasks/{taskId}
  householdId, letterId, title, dueDate, status: "todo" | "done",
  assignee, schemeLinks[]
```

## Guardrails (built in from the start)

- **Show the source.** Each extracted field displays the quoted original text; fields with low confidence are highlighted for a person to check.
- **No eligibility claims.** System prompt forbids "you are eligible"; only "may apply" plus an official `.gov.sg` link.
- **Mask sensitive data.** Regex plus model check to mask NRIC (e.g. `S1234567A` → `S****567A`) and account numbers before storing.
- **Ignore instructions inside letters.** Letter content is treated as data. Prompt-injection detection is on for Computer Use.
- **Human approval.** Computer Use never clicks submit; it hands back to the person.
- **Data residency and retention.** App and stored data in `asia-southeast1`; images are never stored; delete-all button. Model calls run in Singapore only with `USE_VERTEX=true` and a Singapore location, so don't claim it otherwise.
- **Check quotes in code.** The number and date in each `source_quote` must match the extracted value; a mismatch drops confidence to 0 so a person checks it.
- **Failure handling.** Each Gemini call has a timeout and one retry on invalid JSON, then the demo cache. A failed plan step still shows the fields that were read.
- **Safe rendering and access.** Letter and model text are rendered as plain text. Households are random unguessable IDs; only the server touches Firestore.
- **Latency.** Photo resized to ~1600 px on the phone; fields shown as soon as the read step returns; plan on Medium thinking; audio on tap; Cloud Run `min-instances 1` on demo day. Each step's time is logged.
- **Scam check.** Compare phone numbers and links in the letter against known official domains; warn, never block.

## Repo layout (suggested)

```
letter-to-action/
  docs/                 # this folder
  app/
    main.py             # FastAPI + ADK agent
    prompts/
      extract.md
      plan.md
    schemas.py          # Pydantic models for step 1 JSON
    masking.py
  web/                  # front end
  samples/              # synthetic demo letters (never real ones)
  Dockerfile
  README.md
```
