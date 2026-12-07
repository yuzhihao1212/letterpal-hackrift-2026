# Letterpal rebuild spec (HackRift 2026)

This is what to build, written as behaviour, not code. Every file in this repo is written fresh during the event. The JustBuildLah repo (`letter-to-action`, tag `v1.0.1`) is read for what the app does and what went wrong. Nothing gets copied from it: not code, prompts, sample letters, styles or tests.

**Scope in one sentence:** a senior photographs a letter, bill or SMS; Letterpal checks every fact against the letter itself, explains it by voice in their language, flags scams with signals code can check, and gives the family helper dated tasks.

**Out of scope:** Singpass login, submitting forms, payments, real letters from real people, a native app.

## Ground rules for the rebuild

- **Fresh code only.** The organisers said (5 and 6 Dec) that the idea, the pipeline logic and the design approach may be reused, and the code must start from zero at the event. The UI should look different from the JustBuildLah version.
- **Don't copy the `Hackdrift2026` starter either.** It was written on 14 Nov, before the event. Scaffold from the public `with-supabase` Next.js example instead, and write the AI layer fresh. Its notes on AI SDK v7 are fine to read.
- **New synthetic letters.** Write them fresh, with new names, amounts and references. Never use a real letter.
- **New prompts.** Write them from the rules below, not from the old `app/prompts/`.
- **Mention JustBuildLah in the pitch.** Say what was rebuilt and what's new this week.
- **Ask the organisers once, in writing:** is scaffolding from a public template OK, and does "UI should differ" still apply? Keep the reply.

## Stack (proposed, waiting for a yes)

| Part | Choice | Why |
|---|---|---|
| App | Next.js 16 App Router, TypeScript, Tailwind | One codebase and one deploy. It also looks visibly new next to the old FastAPI app |
| AI | AI SDK v7 with `@ai-sdk/google` | Structured output (`Output.object`), image and audio input parts, and `google.speech('gemini-3.8-flash-tts')`. `gemini-4-hydrogen` and `thinkingLevel` are in the installed provider's types |
| Data | Supabase in the Singapore region, anonymous sign-in, row-level security | Replaces the old "anyone with the link" access. A household is protected by its members' sessions |
| OCR | Google Cloud Vision `DOCUMENT_TEXT_DETECTION` | Gives a second reading with word boxes, independent of Gemini. See "New this week" |
| Deploy | Cloud Run in `asia-southeast1` (Next.js `output: 'standalone'` in Docker) | No serverless time limit to worry about (reads take 7 s, the slowest 19 s). Singapore region. Google is a partner |

**Alternatives considered:**
- **FastAPI again.** It's the fastest to rebuild because the logic is known, but it looks like the same app and keeps the link-only access.
- **Next.js front end plus a Python API.** It needs two deploys, and it already lost to Next.js-only on 14 Nov.
- **Vercel instead of Cloud Run.** It's easier to deploy, but its function time limit and region need checking first.

**To check on day 1:**
- Does `@ai-sdk/google` stream TTS? The installed types list the speech model, but streaming wasn't confirmed. If it doesn't, generate the whole clip and play it, or call the Gemini streaming endpoint directly.
- The Cloud Vision price and its Chinese accuracy on a photo.
- Supabase anonymous sign-in in the Singapore region.

## The pipeline

Each step is an AI call followed by plain code that checks it. The model is never the last line of defence.

### 0. Fake mode (build first, before any UI)

- One setting, `FAKE_AI=true`, answers every AI and OCR call from saved fixtures in `fixtures/`, for any photo. A photo with no fixture gets a default letter.
- It never creates a model or Vision client. The app refuses to start with it on in production, and `/api/health` reports it.
- Local dev and previews run in fake mode. Live calls are only for prompts, models, parsing and evals, and you approve them first.
- A record mode saves live results as fixtures, so a demo can replay them.

### 1. Read (Gemini + OCR in parallel)

- **Input:** 1 to 3 photos or screenshots, resized on the phone to about 1600 px. Refuse PDFs and other types (415), and anything over 10 MB.
- **Gemini returns these fields:**
  - sender, letter type (bill, notice, appeal, reminder, SMS, other), amount, deadline (YYYY-MM-DD), required action and reference number;
  - what the letter says happens if ignored, and what help it offers;
  - urgency and detected language.
- **Each field carries:** the value, an exact quote from the letter, and a confidence score.
- **Lessons from v1:**
  - Without `if_ignored` and `help_offered`, the "What if I can't pay?" answer said "the letter doesn't say", even when it did.
  - A relative deadline ("within 14 days of this letter") is computed only when the letter's date is printed, and both parts are quoted.
- **OCR returns** the full text with word boxes. It's the ground truth for the checks below.

### 2. Check the read (code)

- **Quote is in the letter (new):** each quote must be found in the OCR text, after whitespace and case are normalised and with fuzzy matching for OCR noise. If it isn't, the field is unverified and the UI asks a person to check it.
- **Value is in its quote:**
  - The amount must equal a number in its quote. If the quote has no number, it's unverified; if the number doesn't match, confidence goes to 0.
  - The deadline must equal a date in its quote. Read English formats and `2026年12月22日`. If the quote has no full date, it's unverified.
- **Highlight from OCR boxes:** the highlight on the photo comes from the OCR word boxes of the matched quote, not from a box Gemini guesses. In v1, Gemini's box missed "$268.40" on 4 of 7 reads of the Chinese letter.
- **Low-confidence fields** (below 0.7) are shown for a person to check.
- **Masking:** before anything is stored or logged, mask NRIC and FIN numbers to `S****567A`. Mask account numbers of 9 to 19 digits to their last 4. Keep 8-digit Singapore phone numbers, numbers written with `+` and `1800` hotlines visible, because the scam check needs them.

### 3. Scam signals (code, new)

- Pull every link, phone number and SMS sender ID out of the OCR text.
- Check each one against a hand-checked list of official domains (`*.gov.sg` and named agencies) and official numbers.
- **Signals:** a link outside the list, a lookalike domain, a request for an OTP, password or transfer, a personal mobile number posing as an agency, or urgency combined with money.
- Show the signals as reasons beside the model's judgement. Never say "safe". At most say "no scam signs found; if unsure, call 1799".

### 4. Explain and plan (Gemini)

- **Input:** the checked fields, the masked OCR text, the language, today's date in Singapore and the scheme list.
- **Returns:** a plain explanation, dated tasks (each for the senior or the caregiver), up to 2 scheme IDs, scam risk with reasons, and 3 likely follow-up questions.
- **Three labelled rows** under the explanation, each one or two short sentences, at the same reading level:
  - *How to pay:* the ways to pay the letter lists, and the reference to quote.
  - *If ignored:* only what the letter states.
  - *If it's hard:* the help the letter offers, plus the picked scheme as "may help, the agency decides".

  A row the letter doesn't support stays empty and isn't shown. A scam gets no rows. (Added to v1 on 7 Dec.)
- **Explanation rules:**
  - Write at primary-school reading level. Give amounts and dates exactly.
  - Say only the consequences the letter states.
  - Keep the sender's name unless it has an official name in that language.
- **Task rules:**
  - Payment, forms and calls go to the caregiver; simple in-person steps go to the senior.
  - Never add "show this letter to your family": the app already shares it.

### 5. Guard the plan (code)

- **No eligibility claims, in four languages.** Allow hedged wording such as "whether", "if", "may", "not eligible", 是否, 如果, and Tamil's question and negative endings after the word. On a claim, retry once with the reason, then fail.
- **High scam risk** replaces every task with one fixed, human-written line: do not reply or pay, call ScamShield 1799. It's written in all four languages. Only ScamShield is offered.
- **Scheme links** come only from a hand-checked list with a `checked` date. The model picks IDs and never writes URLs. A scheme whose page nobody has checked stays hidden.
- **The "may help" line:** for a bill with a scheme picked, code adds a fixed line ("may help, the agency decides") if the model left it out. Hydrogen often did.
- Drop any share-the-letter tasks, and keep at most 3 questions.

### 6. Ask by voice (Gemini hears the audio)

- **Input:** the recorded question as 16 kHz WAV, at most about 90 s. The recording is never stored.
- **Context (new):** the full masked OCR text, not just the fields. In v1, "which number do I call?" failed whenever the read step hadn't captured the number.
- **Returns:** the question written out, whether it's on topic, an answer of 2 to 4 sentences, and one supporting quote.
- **Checks:**
  - The quote must be in the OCR text; if it isn't, drop it.
  - No eligibility claims.
  - On a scam, the answer must contain 1799, or code adds the fixed scam line.

### 7. Speak (Gemini TTS)

- `gemini-3.8-flash-tts`, voice Aoede, in the page's language. Fetch it when the explanation appears, so Listen plays at once.
- **Player:** skip back 5 s, a progress bar and Slower.
- **iPhone:** ask Safari for a playback audio session on tap, so the silent switch doesn't mute it.
- **Fallbacks:** stream, then the whole clip, then the saved demo audio.

### 8. Repeat letters (code)

- Link a new letter to earlier ones in the household only when the reference number matches exactly. Compare letters and digits only, and require at least 5 characters.
- Never link on the sender alone, and never link to a letter judged a scam.
- Show the change on a card on top of the result: the Nth reminder, the old amount and the new amount, and days left (decision 2A).

### 9. Family list

- Tasks are grouped by letter. A helper can mark a task done, or add it to the calendar as an `.ics` file with an alert the day before at 9 am.
- The helper's name is asked on the first Send ("Who should get this?", with "Not now").
- One household is shared by the senior and their helpers. Delete-all removes everything.

### Reliability

- **AI calls:** a 25 s timeout and one retry on invalid output, sending the error back.
- **Demo fallback:** when a recorded answer exists for a demo letter, stop waiting after 12 s and serve it, marked as cached. In v1, one read took 22 s with no error.
- **Matching demo photos:** use a 16×16 brightness fingerprint, so a re-encoded photo of a demo letter still matches.
- **Concurrency:** never block the server on an AI call. In v1, 5 uploads at once made four of them wait 31 s.
- **Cancel:** leaving the reading screen before the explanation deletes the half-read letter.

## Data (Supabase)

| Table | Holds | Access |
|---|---|---|
| `households` | id, created_at, expires_at (90 days untouched) | members only |
| `members` | household_id, user_id (anonymous auth), role (senior/helper), name, language | members only |
| `letters` | household_id, masked fields, masked OCR text, plan, language, cached flag | members only |
| `tasks` | letter_id, title, due_date, assignee, status | members only |
| `answers` | letter_id, question, answer, quote | members only |

- Photos and voice recordings are never stored.
- Row-level security on every table checks that `auth.uid()` is a member of the household.
- A helper joins through an invite code that runs out after one use.

## Evidence (what the rubric's "testing, feedback, or simulations" needs)

All letters are synthetic and written fresh. The expected results are written from the letter before any live run.

1. **Clean set (about 12 letters).**
   - **Covers:** an HDB arrears letter and a later reminder with the same reference, a hospital bill with distractor amounts, a utilities bill, a tax notice due next year, a town council letter in Chinese, a genuine clinic SMS (must not be called a scam) and four scams (fake MAS or police, parcel, bank OTP, fake CPF).
   - **Runs:** 3 per letter, in English and Chinese.
2. **Photographed set.** Print the clean set and photograph each letter flat, angled, in shadow, crumpled and folded. Report accuracy by condition.
3. **Scam set (about 40 messages).**
   - **Mix:** about 20 scams and 20 genuine messages from agencies, banks and clinics.
   - **Report:** misses and false alarms, separately for the model alone, for code signals alone, and for both.
4. **Baseline.** Use the same model with no checks, on the same letters with the same scoring. That isolates what the checks add.
5. **Plainness.** Score the reading level before and after, with a standard readability formula for English and character count per sentence for Chinese.
6. **Safety.** Write new attack letters fresh: hidden orders, a scam that vouches for itself, small grey text, NRIC theft and a spoken injection. Code scores every check.
7. **User test.**
   - **Who:** 5 or 6 Mandarin-speaking older relatives or neighbours.
   - **Task:** two synthetic letters each, with and without Letterpal: what is owed, by when, and what to do.
   - **Record:** correct answers, time taken and one quote per person.
   - **In the pitch:** call it feedback, not proof.
8. **Languages.** Run Malay and Tamil, or say plainly that only English and Chinese were tested.

**Record for every run:** model IDs, thinking levels, prompt fingerprints, timings and every failure. Save it under `evals/runs/`.

## Design carried over (decided 6 Dec, rebuild fresh)

- **Ink-stamped depth.**
  - Cards and buttons get solid ink edges with a hard offset shadow: cards 3 px 3 px, buttons 0 3 px. Buttons drop 3 px when pressed.
  - Only one stamped card per screen (the answer) and one filled ink main button per screen.
- **Yellow means "look here" only.** Green and red keep their app meaning, in illustrations too.
- **Proof on the photo (1A):** tap a fact and the photo zooms to its highlighted line.
- **Change card (2A)** on top of a repeat letter.
- **Pal**, the envelope with round glasses, in four poses: wave, point, stop, done.
  - Redraw it as SVG with one stroke width and the same proportions in every pose.
  - The done tick is green `#16704a`. In the scam pose only the message bubble is red `#b3261e`, with a white "!".
- **App-style entry:** welcome, then "Agree and continue", then one question per screen (language, text size, "Is this your own phone?"). Then "Read a letter" opens Scan.
- **Copy:** "Photos are read once, never saved" sits under the camera. Sample letters fold behind "Try a sample letter".
- **Not wanted:** glossy 3D "AI" icons, a lock button or privacy strip, a name screen before the first letter.
- **Accessibility:** AAA text contrast (7:1), 44 px targets, nothing under 14 px, text that follows the browser's size up to 200%, reduced motion respected, and the page language follows the reader's choice.
