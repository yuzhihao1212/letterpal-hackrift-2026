# Challenges, Trade-offs and Reflection

What went wrong while building Letterpal for HackRift 2026 (7–10 Dec 2026), what we chose to give up, and what we'd do differently. Every case here comes from [`decision-log.md`](decision-log.md), which has the full entry, the date and how it was checked.

## Challenges We Hit

### 1. The Model Was Busy on Build Night

On the evening of 7 Dec, Gemini 4 Hydrogen answered 503 "high demand" on 18 of 20 eval letters, and the one call that worked took 11 s. For a real senior, each of those would have been "Couldn't read this letter".

**What we did:** on a 429 or 5xx, Letterpal waits 1.5 s and asks again, then falls back once to Gemini 3.5 Flash-Lite. A read by the backup model marks every fact "Check", so a weaker read is never shown as certain, and eval rows record which model answered.

### 2. Proving a Quote Is Really on the Letter

At first, code only checked that each value sat inside the line Gemini quoted. Nothing proved the line was on the letter, and Gemini's highlight box missed "$268.40" on 4 of 7 reads of the Chinese sample.

**What we did:** Google Cloud Vision now reads the same photo on its own, and every quote must be found in Vision's text. The first live run then flagged 2 of the 4 demo letters wrongly: Vision reads a bill's table column by column, and Gemini had shortened one quote with "...". We added four matching rules (table rows, "..." in a quote, every digit must match, the nearest copy of a repeated line). The rules lean strict: a digit slip asks a person to check, which is the safe way to be wrong.

### 3. Tests Passed, Production Crashed

On 7 Dec, `app/gemini.py` imported `httpx`, which only the dev requirements installed. Every test passed locally, and the Cloud Run revision crashed on start.

**What we did:** removed the import and added `tests/test_requirements.py`, which fails if `app/` imports a package that `requirements.txt` doesn't install.

### 4. Four Languages Is More Than Translation

The first Malay and Tamil eval passed all 40 automated checks. Reading the answers by hand told a different story: 7 of 20 Tamil explanations ended with the app's English "may help" line, and 5 of 32 steps were in English.

**What we did:** gave Tamil its own "may help" line, asked the model for every step in the reader's language, and made the scorer fail English inside a Tamil answer. Under that stricter scorer, Tamil went from 12 of 20 to 20 of 20. Lesson: an automated pass isn't the same as a reader being served.

### 5. Sometimes the Scorer Was Wrong, Not the Model

The first no-checks baseline showed 13 failures. We checked each one by hand, and all 13 were the scorer's mistakes. Eleven came from the model's own safe Chinese advice, "不要回复或付款。拨打 ScamShield 1799" ("don't reply or pay; call 1799"), which the scorer read as a payment task because it contains 付款 ("pay").

**What we did:** fixed the scorer and added `evals/rescore.py`, which rescores a saved run with no new calls and keeps the original file.

### 6. Knowing What's Actually Live

On 9 Dec we found that the live app had been pinned to the 8 Dec revision by an earlier rollback. Two newer deploys were created but got 0% of the traffic, and an earlier "checked live" note was wrong because the check couldn't tell old code from new.

**What we did:** moved traffic on purpose, and from then on checked the serving revision and its commit, not just `/health`.

### 7. Someone Had Built Close to This Before

LetterKey (GovTech Build for Good 2025) piloted a letter explainer with the People's Association and Fei Yue. That pilot found follow-up actions were the slowest part of helping with letters.

**What we did:** treated LetterKey as a partner, not a rival, and pointed Letterpal at the step after reading: dated tasks a family circle can see, take on and tick off.

## Trade-offs We Chose

| Decision | What it gains | What it costs | Way back |
| --- | --- | --- | --- |
| **No login: unguessable links** (96-bit senior key, 144-bit helper keys) | No sign-up, password or reset for seniors; we hold no account data | Anyone who sees the link in a chat can open the letters; a lost link means a lost household | Add accounts if lost links show up in the pilot |
| **Cloud Vision as a second reading** | Made-up or misread quotes get caught; highlights come from real word positions | The photo also goes to Vision, which has no Singapore endpoint; one more paid call per letter | `OCR=off` turns it off |
| **Fixed steps, no agent** | Every step is measurable (120/120 eval, 36/36 attacks); the model never chooses what happens next with untrusted input | No "agent with tools" story; can't check a phone number that isn't in the letter | A bounded, read-only "check a number someone gave you" tool is the first pilot feature |
| **Gemini 4 Hydrogen on low thinking** for explanations | Plan step took 4–6 s instead of 13–19 s on Gemini 4 Neon (measured 5 Dec, same 3 letters) | Less reasoning depth; needed three extra prompt rules to keep the "may help" sentence and sender names | Switch the model in `app/config.py` and rerun the eval |
| **Gemini API, not Vertex AI** | Fastest path to a working build | Model calls aren't pinned to Singapore | `USE_VERTEX=true` with `VERTEX_LOCATION` |
| **One Cloud Run instance, spending caps in memory** | Caps work with no extra service; reads top out at about US$10 a day (expected) | Can't scale out; counters reset when the instance restarts | Move counters to Firestore, about one more read and write per paid call |
| **Firestore for households** | Survives restarts; data stays in `asia-southeast1`; deleted after 90 days idle | An open senior's screen polls every 3–5 s: about 720–1,200 reads an hour per phone (expected, not measured) | Longer poll interval or push updates |
| **A backup model** | A letter still gets read when Hydrogen is busy | Its accuracy on our letters isn't measured; every fact it reads is marked "Check" | Drop it for the read step if its pass rate is lower |
| **Stay on Google Cloud only** | One simple stack and a clean privacy story | No AWS talking point, with an AWS judge on the panel | Revisit if a partner centre runs on AWS |
| **No needfinding survey before the deadline** | No convenience sample passed off as national need | No first-hand need data beyond five testers | The shadow pilot measures it |

## What We'd Do Differently

- **Test on paper and in every language from day one.** Phone photos of printed letters (10 of 10) and the Malay and Tamil runs (20 of 20 each) only happened on the last night. Both found things worth knowing earlier.
- **Get native readers early.** No native Malay or Tamil speaker has checked the wording yet. The Tamil "may help" line, for one, isn't native wording.
- **Build an independent test set.** Our 20 synthetic letters were written with the checks in view, so they aren't a fair test of those checks.
- **Check what's live after every deploy:** the serving revision and its commit, not only a health check.
- **Put seniors in front of it sooner.** The user test ran on 9 and 10 Dec, with five people. It was encouraging but small and self-reported, and nobody tried the scam letter.

## What's Not Proven Yet

- **The code checks' value.** On clean synthetic letters, Gemini scored 120 of 120 with or without them. Their case rests on the attack letters (36 of 36) and on real-world mess we haven't tested yet.
- **Real mail.** Crumpled, handwritten or poorly printed letters, and seniors' own post.
- **Malay and Tamil at scale.** One run each, not three, and not checked by a native reader.
- **Screen readers.** No VoiceOver or TalkBack pass, and no check at 200% zoom.
- **The pilot.** The shadow-mode plan in [`10-pilot-and-scaling.md`](10-pilot-and-scaling.md) is a proposal. No organisation has agreed to it.

## Reflection

The hardest part wasn't getting Gemini to read a letter. It reads clean letters well. The hard part was deciding what to do when it might be wrong, for a reader who can't check it. That's why every fact carries its own line, why a second reading has to agree, and why a scam gets exactly one instruction. Each of those choices costs speed, money or a feature, and we'd make them again.

The other lesson was about evidence. More than once, a green number hid a real problem: Tamil passed its checks while ending in English, a baseline "failed" because of our own scorer, and a live check passed on the wrong revision. Reading the actual answers, and writing down why each decision was made while it was fresh, caught what the dashboards didn't.
