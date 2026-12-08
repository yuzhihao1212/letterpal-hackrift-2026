# Submission text (HackRift 2026, draft)

Copy what the form asks for. Check every link opens in a private window first.

## Still to confirm

- **TODO (Yu): deadline.** Not confirmed. `docs/build-plan.md` assumes Thu 10 Dec in the morning.
- **TODO (Yu): form fields and word limits.** Not confirmed. The sections below are a guess at what a form asks.
- **TODO (Yu): does the repo have to be public?** Not confirmed. It's private today.
- **TODO (Yu): demo video and deck.** Neither exists for this build yet.
- **TODO (Yu): team members** as registered for HackRift.

## Links

- Live app (Cloud Run, asia-southeast1): https://letterpal-n64wsjkiaa-as.a.run.app
- Repo: https://github.com/yuzhihao1212/letterpal-hackrift-2026 (private for now; Apache-2.0)
- Video: TODO
- Deck: TODO

## Project name

Letterpal · 来信好办

## One line

A senior photographs a letter, bill or SMS; Letterpal explains it out loud in their language, checks the facts against the letter and turns it into dated tasks for their family.

## Description (about 150 words)

```text
About 87,000 seniors in Singapore live alone, with no one at home to read their mail. Letterpal (来信好办) lets them photograph a letter, bill or SMS. Gemini reads it and quotes the line behind every amount and date, and Google Cloud Vision reads the same photo again so code can check those quotes are really there. Letterpal then explains the letter in English, Chinese, Malay or Tamil, reads it aloud and answers spoken questions about it. Payments and calls become dated tasks that a family member can see, take on and remind them about. Scam signs such as look-alike links or a request for an OTP are checked in code as well as by the model, and a scam gets one instruction: call ScamShield 1799. It never says "you are eligible". It names schemes that may help, and the agency decides. No account, the letter's photo is never saved, and NRIC numbers are masked.
```

## Problem and impact

```text
When claiming help is simple, almost everyone does it: 97.7% of households claim CDC Vouchers, which need only an SMS link. When it takes paperwork, people drop off: about 4 in 5 eligible older Singaporeans don't apply for means-tested ComCare aid (the study names stigma as the main reason). In 2025, $242.9M was lost to government-impersonation scams, and 34% of victims were 65 or older. Letterpal is for seniors who can't easily read formal letters, and the family member who helps them.
```

Sources are in `docs/01-market-analysis.md`.

## What's different

```text
Reading a letter for a senior has been piloted in Singapore before (LetterKey, GovTech Build for Good 2025). Letterpal goes after the step that comes next. Each letter becomes dated tasks shared with a family helper; every fact is checked against a second, independent reading of the photo; scam signs are checked in code; and there's nothing to install.
```

## How we used AI

```text
Four Gemini steps, each checked by code:
1. Read (Gemini 4 Hydrogen): photo to sender, amount, deadline and reference, each with the line it came from. Code checks the value is in the line and the line is in Cloud Vision's separate reading.
2. Explain and plan (Gemini 4 Hydrogen): plain-language explanation, dated tasks, schemes that may help (picked by ID from our hand-checked list, never a URL) and scam risk. Code looks for scam signs itself and can only raise the warning.
3. Ask by voice (Gemini 4 Hydrogen with audio input): the spoken question goes straight to Gemini, with no separate speech-to-text, and the answer comes only from the household's letters.
4. Speak (Gemini 3.8 Flash TTS, streamed): the explanation and answers are read aloud.
When a model is busy, a backup model (Gemini 3.5 Flash-Lite) takes over, and its reads are marked "Check".
```

## Feasibility

```text
It runs today on Cloud Run in Singapore with Firestore. Reading, explaining and speaking a letter cost about US$0.03 at list prices (measured 5 Dec 2026, before the Cloud Vision check). Next step: a shadow-mode pilot with an Active Ageing Centre, where staff help seniors as usual and Letterpal's answers are graded before anyone relies on them. No organisation has agreed yet.
```

The plan is in `docs/10-pilot-and-scaling.md`.

## Responsible AI and security (if asked, or for judge Q&A)

```text
A letter is untrusted input, so the model is never the last line of defence. Values must match their quoted line, quotes are checked against a second reading, code raises its own scam warning, scheme links come from a hand-checked list, NRICs are masked in code, and the letter's photo and voice recording are never stored. On 5 Dec 2026 an earlier version passed 36 of 36 prompt-injection checks in English and Chinese. It hasn't been rerun since. It's a small test written by the builders, with typed questions only.
```

## Tech stack

```text
Python, FastAPI, Gemini API (google-genai SDK), Google Cloud Vision, vanilla JavaScript with Web Audio and Web Push, Firestore, Secret Manager, Docker, Google Cloud Run (asia-southeast1). Eval on 20 synthetic letters (19 of 20 passed on 7 Dec 2026, Chinese); 526 automated tests passed on 8 Dec 2026.
```

## Team

Yu ZhiHao, Muhammad Raees Irfan (TODO: confirm for HackRift).
