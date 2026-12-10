# Submission text (HackRift 2026, draft)

Submitted on Devpost. Opens 12:00 am SGT Wed 9 Dec 2026; **closes 11:00 am SGT Thu 10 Dec 2026** (organiser announcement, 8 Dec). Check every link opens in a private window first: the judges must be able to open all of them.

## Devpost checklist (status checked 09:40 SGT, 10 Dec)

Ready:
- [x] Joined HackRift on Devpost solo with the registered SIT email; organisers OK'd solo (8 Dec). The 3–5 team rule doesn't apply.
- [x] **Repo is public:** https://github.com/yuzhihao1212/letterpal-hackrift-2026 (`gh repo view`, 09:38).
- [x] **Live app is up:** https://letterpal-n64wsjkiaa-as.a.run.app returned 200 in 0.13 s (09:38).
- [x] **Video file is under 3 min:** `docs/video/promo/out/letterpal-demo-voice-yu.mp4`, 2:45.5, 28 MB: the v2 picture with Yu's own voice, built 09:39 on 10 Dec (copy in `submission/letterpal-demo-v2.mp4`). `letterpal-demo-voice.mp4` has the Sulafat voice; `letterpal-demo.mp4` is music only.
- [x] **Deck PDF:** `docs/pitch/letterpal-hackrift.pdf`, 14 slides, exported 09:34 with no deck-source changes since. `letterpal-hackrift-new.pdf` (09:08) is the older copy; don't upload it.
- [x] Title, tagline, description and the extra sections: copy from the blocks below.

Only Yu can do these, in order:
1. [x] Uploaded `letterpal-demo-voice-yu.mp4` to YouTube as **Unlisted**: https://youtu.be/_cBdz9eEGhQ (the link resolves without signing in, checked 09:51 on 10 Dec). Still worth opening it in a private window to check it plays.
2. [ ] Devpost → My projects → create the project.
3. [ ] Enter the **exact registered HackRift team name** (from the registration email).
4. [ ] Paste title, tagline, description; add the YouTube link, repo link and live-app link.
5. [ ] Upload `docs/pitch/letterpal-hackrift.pdf`.
6. [ ] Optional: tester photo in the Devpost gallery only, location data off. Caption: "A tester aged 50–59 trying Letterpal on the live app, 9 Dec 2026 (hands and phone only, with consent)."
7. [ ] Open every link once from a private window, then click **Submit project before 11:00 am SGT**.

After submitting: commit the deck and video sources so the public repo matches what was submitted. Set Cloud Run min instances to 1 for judging only if Yu says go (it's a live cloud change and costs money while idle).

## Links

- Live app (Cloud Run, asia-southeast1): https://letterpal-n64wsjkiaa-as.a.run.app
- Repo: https://github.com/yuzhihao1212/letterpal-hackrift-2026 (public; Apache-2.0)
- Video: https://youtu.be/_cBdz9eEGhQ (YouTube, unlisted). File: `docs/video/promo/out/letterpal-demo-voice-yu.mp4`
- Deck (PDF): `docs/pitch/letterpal-hackrift.pdf` (source `docs/pitch/letterpal-hackrift.pptx`, built by `docs/pitch/deck/export_pdf.sh`)

## Project title

Letterpal · 来信好办

## Tagline

A senior photographs a letter, bill or SMS; Letterpal explains it out loud in their language, checks the facts against the letter and turns it into dated tasks for their family circle.

## Description (about 150 words)

```text
About 87,000 seniors in Singapore live alone, with no one at home to read their mail. Letterpal (来信好办) lets them photograph a letter, bill or SMS. Gemini reads it and quotes the line behind every amount and date, and Google Cloud Vision reads the same photo again so code can check those quotes are really there. Letterpal then explains the letter in English, Chinese, Malay or Tamil, reads it aloud and answers spoken questions about it. Payments and calls become dated tasks that their family circle (family, a friend or a social worker they let in) can see, take on and remind them about. Scam signs such as look-alike links or a request for an OTP are checked in code as well as by the model, and a scam gets one instruction: call ScamShield 1799. It never says "you are eligible". It names schemes that may help, and the agency decides. No account, the letter's photo is never saved, and NRIC numbers are masked.
```

## Problem and impact

```text
When claiming help is simple, almost everyone does it: 97.7% of households claim CDC Vouchers, which need only an SMS link. When it takes paperwork, people drop off: about 4 in 5 eligible older Singaporeans don't apply for means-tested ComCare aid (the study names stigma as the main reason). In 2025, $242.9M was lost to government-impersonation scams, and 34% of victims were 65 or older. Letterpal is for seniors who can't easily read formal letters, and the family member who helps them.
```

Sources are in `docs/01-market-analysis.md`.

## What's different

```text
Reading a letter for a senior has been piloted in Singapore before (LetterKey, GovTech Build for Good 2025). Letterpal goes after the step that comes next. Each letter becomes dated tasks shared with the senior's family circle; every fact is checked against a second, independent reading of the photo; scam signs are checked in code; a reminder with the same reference number is linked to the first letter and shows what changed, so a chase for the same bill doesn't read like a new one; and there's nothing to install.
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
A letter is untrusted input, so the model is never the last line of defence. Values must match their quoted line, quotes are checked against a second reading, code raises its own scam warning, scheme links come from a hand-checked list, NRICs are masked in code, and the letter's photo and voice recording are never stored. On 8 Dec 2026 the live app passed 36 of 36 prompt-injection checks in English and Chinese. It's a small test written by the builders, with typed questions only.
```

## User testing

```text
On 9 and 10 Dec 2026, five people aged 50 to 79 (three in their 50s, one in their 60s, one in their 70s; reading English, Chinese or Malay best) each tried Letterpal on one sample letter and answered a short form. All five agreed or strongly agreed that it helped them understand the letter, was easy to use, that hearing it aloud helped, that they trust what it said, that they'd use it for their own letters, and that they'd like family to see their to-dos. All five picked "what to do and by when", scam warnings and family seeing their to-dos as most useful. It's a small, self-reported test run by the builder: none tried the scam letter, and we didn't time tasks. The pilot will watch people use it rather than ask.
```

Counts only; the form answers stay out of the repo.

## Tech stack

```text
Python, FastAPI, Gemini API (google-genai SDK), Google Cloud Vision, vanilla JavaScript with Web Audio and Web Push, Firestore, Secret Manager, Docker, Google Cloud Run (asia-southeast1). Eval on 20 synthetic letters, three runs each in English and Chinese (120 of 120 passed on 8 Dec 2026); Malay and Tamil, one run each (40 of 40 on 10 Dec 2026); 10 phone photos of five printed sample letters, straight and at an angle (10 of 10 read correctly on 10 Dec 2026); prompt-injection test 36 of 36 on 8 Dec 2026; 538 automated tests passed on 8 Dec 2026.
```

## Team

Yu ZhiHao (solo). Muhammad Raees Irfan built the start screen and the one-tap sample letters in an earlier version that this app grew from.
