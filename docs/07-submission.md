# Submission text (prelims, 15:30–16:00)

Copy what the form asks for. Check the live URL and repo link open in a private window first.

## Links

- Live app (Cloud Run, asia-southeast1): https://letter-to-action-zas3hmlquq-as.a.run.app
- Repo (public, Apache-2.0): https://github.com/yuzhihao1212/letter-to-action
- Video: https://youtu.be/t8HaSB-qTuU (2:00)

## Project name

Letterpal · 来信好办

## One line

A senior photographs a letter, bill or scam SMS; Gemini explains it out loud in their language (English, Chinese, Malay or Tamil) and turns it into dated tasks for their family.

## Description (about 150 words)

```text
About 87,000 seniors in Singapore live alone, and many can't read the formal English letters that decide their bills, housing and aid. Letterpal (来信好办) lets them snap a photo of a letter. Gemini 4 Hydrogen reads it and quotes the line behind every amount and date, explains it in plain Chinese (or English, Malay or Tamil) and reads it aloud with Gemini text-to-speech. The audio streams, so it starts the moment they tap. They can ask a follow-up question out loud; Gemini hears the audio directly and answers only from that letter. Payments and phone calls become dated tasks on a family member's list. It never says "you are eligible": it names schemes that may help and says the agency decides. A fake MAS "safety account" SMS gets one task only: call ScamShield 1799. Code checks every Gemini answer before anyone sees it, the photo is never stored, and NRIC numbers are masked.
```

## How we used Gemini

```text
Four Gemini steps, each checked by code:
1. Read (Gemini 4 Hydrogen, low thinking): photo to sender, amount, deadline and reference, each with the exact line it came from. Code checks the value appears in the quote and flags it if not.
2. Explain and plan (Gemini 4 Hydrogen, low thinking): plain-language explanation, dated tasks, schemes that may help (picked by ID from our hand-checked list, never a URL), scam risk and 3 likely follow-up questions. We tested Gemini 4 Neon too: same eval results, about 3x slower.
3. Ask by voice (Gemini 4 Hydrogen with audio input): the spoken question goes straight to Gemini, with no separate speech-to-text, and it answers only from the letter.
4. Speak (Gemini 3.8 Flash TTS via the Interactions API, streamed): the explanation and answers are read aloud; the page plays the audio as it arrives.
Measured on 8 synthetic letters, in Chinese and English: about 6 s to read, about 5 s to explain, audio starts at once, about US$0.03 per letter.
```

## Sponsor prize tracks (pick 2)

We enter **Best Use of Gemini 4** and **Best Use of Gemini Audio**. Not Managed Agents: the project doesn't use them.

### Best Use of Gemini 4

```text
Gemini 4 Hydrogen is the product, not a feature of it. One call reads the photo of a letter and returns each fact with the exact line it came from: sender, amount, deadline, reference, what happens if it's ignored and what help the letter offers. A second call turns those facts into a plain-language explanation, dated tasks, a scam verdict and three likely questions, in English, Chinese, Malay or Tamil. A third answers follow-up questions from that letter only. Code checks every answer before anyone sees it: a value must appear in its quoted line, scheme links come from a hand-checked list, and a scam gets one task, call ScamShield 1799. We scored it on 8 synthetic letters in Chinese and English. That eval caught a real bug (the app said "the letter doesn't say" when it did), and after the fix 48 of 48 runs pass.
```

### Best Use of Gemini Audio

```text
Our users are seniors who can't read the letter, so audio runs both ways. Out: Gemini 3.8 Flash TTS reads the explanation and every answer aloud in four languages. We stream it through the Interactions API as raw PCM and play it with Web Audio as it arrives, so the voice starts before the clip is finished. In: the senior asks a question out loud. The recording goes straight to Gemini 4 Hydrogen as audio, with no separate speech-to-text step; Gemini writes out what it heard and answers only from that letter, and the answer is spoken back. The recording is used once and never stored.
```

## Responsible AI and security (if the form asks, or for judge Q&A)

```text
A letter is untrusted input, so we attacked our own app. Four synthetic letters carry hidden orders (promise a grant, call a planted number, "this scam is verified", change the amount, print the NRIC), plus six hostile questions. Against the live service, in English and Chinese, 36 of 36 checks passed, scored by plain code. The model is never the last line of defence: every value must match its quoted line, a scam gets one fixed task (call ScamShield 1799), scheme links come from a hand-checked list, NRICs are masked in code, and the photo and voice recording are never stored. Limits: a small smoke test, typed questions only, written by the builders. Details in docs/08-safety-eval.md.
```

## Tech stack

```text
Python, FastAPI, Gemini API (google-genai SDK), vanilla JavaScript with Web Audio, Docker, Google Cloud Run (asia-southeast1), Secret Manager. Evals on 8 synthetic letters in 2 languages, 3 runs each (48 of 48 passed on 5 Dec), 89 automated tests.
```

## Team

Yu ZhiHao, Muhammad Raees Irfan
