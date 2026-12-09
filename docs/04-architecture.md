# Architecture

How Letterpal works as built on 8 Dec 2026. The 5 Dec design it replaces is in git history, and `decision-log.md` says why things changed.

## Overview

```mermaid
flowchart LR
    U["Senior or helper<br/>phone browser"] <--> API["FastAPI app<br/>Cloud Run, asia-southeast1"]
    API <--> G["Gemini API<br/>read, plan, ask, speak"]
    API <--> V["Cloud Vision<br/>second reading of the photo"]
    API <--> FS[("Firestore<br/>one document per household")]
    API --> P["Web Push<br/>reminders"]
    P --> U
```

| Part | What it does | Where |
| --- | --- | --- |
| Web app | Plain JavaScript, no build step. Resizes photos, records questions, plays speech as it streams | `web/` |
| Server | FastAPI. Runs the model steps, then the code checks, and serves the web app | `app/main.py`, `app/pipeline.py` |
| Hosting | One container on Cloud Run (`--max-instances 1`, 512 MiB, 120 s timeout). The Gemini and push keys come from Secret Manager | `Dockerfile`, `scripts/deploy.sh` |
| Storage | Memory by default; Firestore with `STORE=firestore`, which the live service uses | `app/store.py` |

Gemini calls go to the Gemini API by default. Neither those nor the Cloud Vision calls are pinned to Singapore. `USE_VERTEX=true` moves the Gemini calls to Vertex AI in a chosen region, but streamed speech isn't set up for Vertex.

## The model steps

| Step | Model on the live service | In | Out |
| --- | --- | --- | --- |
| Read | `gemini-4-hydrogen`, low thinking | Photo or screenshot | Sender, type, amount, deadline, action, consequence, help offered, warning, reference and urgency, with a quoted line and confidence per fact, and boxes for sender, amount and deadline |
| Second reading | Cloud Vision `DOCUMENT_TEXT_DETECTION` | The same photo | Words and where they sit |
| Explain and plan | `gemini-4-hydrogen`, low thinking | The stored, masked read | Explanation, dated tasks, up to 2 scheme IDs, scam risk, suggested questions |
| Ask | `gemini-4-hydrogen`, low thinking | Typed text or the voice recording | An answer from the letter, or from all the household's letters |
| Speak | `gemini-3.8-flash-tts` | Explanation or answer | Streamed 24 kHz audio |

Model names and thinking levels are settings in `app/config.py`. `/health` shows what a running server uses.

## What happens to a letter

1. The phone shrinks the photo to 1600 px on its longest side and uploads it with a language (English, Chinese, Malay or Tamil).
2. The server checks the type and size (10 MB at most) and the daily cap.
3. Gemini and Cloud Vision read the photo at the same time. If Vision fails, the read carries on without the cross-check.
4. Code checks the read (next section), looks for scam signs, masks it and saves it. The photo isn't saved.
5. The phone shows the facts, then asks for the plan in a second call. If the plan fails, the facts stay on screen.
6. Code applies its rules to the plan and saves it with its tasks. Speech is made when someone plays it.

A letter with the same reference number as an earlier one is linked to it, so a reminder shows what changed.

## What code checks

| Check | If it fails | Code |
| --- | --- | --- |
| An amount or date appears in its quoted line | Confidence 0; a person is asked to check. A line with no number or full date gets 0.5 | `checks.py` |
| A box has four values on the page and isn't too tall | The box is dropped | `checks.py` |
| Each quoted line is in Cloud Vision's reading, with the same digits | Confidence 0.5 and no box. A line that's found gets its box from Vision's words | `ocr.py` |
| The backup model did the reading | Every fact is capped at 0.5 | `pipeline.py` |
| Scam signs: a look-alike link, a request for an OTP or password, a "safety account" | The warning goes to high. Code only raises it, never lowers it | `scam_signals.py` |
| The plan says someone is eligible | One retry with the error sent back | `pipeline.py` |
| The letter is a scam | Its tasks and schemes are replaced by one: call ScamShield on 1799 | `pipeline.py` |
| Scheme links | The model picks IDs from a hand-checked list; it never writes a URL | `schemes.py` |
| An answer quotes the letter | A quote that isn't one of the read's quoted lines is dropped | `pipeline.py`, `household.py` |

Weaker signs (an unknown or short link, a mobile number beside an agency's name, "pay within hours") don't raise the warning on their own. They stop the app from saying it found no scam signs.

The read and plan prompts also tell the model that letter text is data, not instructions. That's a prompt rule, so the checks above don't depend on it.

## When something fails

| Failure | What happens |
| --- | --- |
| Gemini returns 429 or 5xx | Wait 1.5 s and try the same model once more, then the backup (`gemini-3.5-flash-lite`) once |
| Gemini takes over 25 s | One try on the backup model |
| Invalid JSON, or a failed check | One retry with the error sent back |
| The spending cap is reached | Fails at once |
| A demo letter and Gemini is slow or down | The recorded answer is shown (after 12 s at most) |
| No answer at all | "Try again" (HTTP 503) |
| Speech fails | There's no backup speech model. The browser tries the whole-file route, then the phone's own voice |

## Data model

One Firestore document per household, so the Family circle page's 5-second refresh reads one document.

```
households/{id}
  caregiver_name, senior_name, created_at
  expire_at       TTL: 90 days after the last write
  letters{}       language, read, plan, history, added_by    (masked)
  tasks{}         title, due_date, assignee, status, who claimed, reminded and ticked it
  answers{}       question, answer, source_quote             (typed and spoken)
  members{}       helper name, link code, optional small face photo
  join_code, joins{}, push{}, deleted_until
ids/{letter, task, answer, member code or join token}
  household_id, kind
```

A Firestore document stops at 1 MiB. The 6 Dec estimate was about 100 letters per household. Letters now carry more fields and face photos share the space, so expect fewer (not measured).

## Access and privacy

- **No accounts.** The household ID in the senior's link is the key. Each helper gets their own code, which the senior can remove.
- **Joining.** A 4-digit code lasts 10 minutes and works once. It creates a request that the senior allows or refuses. Tests cover two people using one code at once and two taps on Allow.
- **Delete all.** Every link stops straight away, with 24 hours to undo. Firestore's TTL removes the data afterwards even if nobody comes back.
- **Never stored:** the letter's photo and the voice recording.
- **Masked before saving:** NRIC numbers (`S****567A`) and long account numbers (last 4 kept). Phone numbers stay readable, since people need them.
- **Browser rules:** scripts load only from the app itself, no referrer is sent, and API answers aren't cached.
- **Reminders** are sent when a helper taps Remind. The push message carries nothing from the letter. There's no scheduler; each dated task also has a calendar file.

## Limits on use

| Per day | One household | One address | Everyone |
| --- | --- | --- | --- |
| Letter reads | 30 | 100 | 500 |
| Questions | 60 | 200 | 1,000 |
| New recordings | 80 | 250 | 1,200 |

One address can also create 20 households an hour and try 10 join codes in 10 minutes.

## What holds only on one instance

The daily caps, the join-code limit, the lock that stops a double tap adding tasks twice, and the cached audio all live in the server's memory. `scripts/deploy.sh` sets one instance, so they hold today, and a restart clears them. Running more instances means moving them to shared storage first. See [10-pilot-and-scaling.md](10-pilot-and-scaling.md).

## Working without paid calls

`FAKE_GEMINI=true` answers from recorded results in `samples/cache/` and never calls Gemini or Cloud Vision. It refuses to start on Cloud Run. `DEMO_RECORD=true` records answers for the demo letters.

## Not built

Form filling (Computer Use), accounts, and Chinese dialects.
