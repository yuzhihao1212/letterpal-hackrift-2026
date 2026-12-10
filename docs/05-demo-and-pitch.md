# Demo and Pitch

_Written on 5 Dec 2026 for an earlier version of Letterpal, and may be out of date. See the [README](../README.md) for the current build and [10-pilot-and-scaling.md](10-pilot-and-scaling.md) for the current pilot and cost story._

## Demo letters (synthetic — never use real letters)

Make these as images (print and photograph, or render to PNG). Use made-up names, NRICs and reference numbers.

| # | Letter | What it shows | Expected output |
| --- | --- | --- | --- |
| 1 | **HDB arrears notice** in formal English (fictional resident, $1,240.50 owed, pay by a date 14 days out) | Extraction, deadline, action | Plain explanation in Mandarin by voice; task "Pay HDB arrears $1,240.50 by <date>" assigned to the caregiver; link to HDB's official payment/help page |
| 2 | **Hospital bill** (polyclinic or hospital, $860 after subsidy) | Scheme matching | Task to pay or appeal; "MediFund / CHAS may apply" with official links; never says "you are eligible" |
| 3 | **Fake "MAS officer" SMS** asking to move money to a "safety account" (stretch) | Scam check | Red warning: real officials never ask this; "Call ScamShield 1799"; no tasks created |

The final deck is `docs/pitch/letterpal-hackrift.pptx` (14 slides; PDF in `docs/pitch/letterpal-hackrift.pdf`). The 6-slide draft this section describes was replaced. The video script is `docs/06-demo-video.md`.

## 3-minute demo script

1. **(0:00–0:30) The problem.** "Mdm Tan, 78, lives alone. This letter arrived. She can't read formal English, and her son works full-time."
2. **(0:30–1:30) Live demo, letter 1.** Snap the photo → fields appear with the original text beside each → tap play to hear Mandarin → the task shows on the son's list with the deadline.
3. **(1:30–2:10) Letter 2.** Hospital bill → "MediFund may apply" with the official link. Point out: "We never decide eligibility. A person always checks."
4. **(2:10–2:40) Letter 3 or Computer Use** (only if working). Otherwise show slide 4.
5. **(2:40–3:00) Close.** Cost per letter, who pays, the line: "When claiming takes one SMS tap, 97.7% claim. When it takes an application, as few as 1 in 5 do. We help with the application part."

## 5-slide pitch

1. **The problem:** 97.7% of households claim CDC Vouchers (one SMS tap); about 1 in 5 eligible older Singaporeans take up ComCare long-term aid (an application). Different groups and more than one cause (the ComCare study points mainly to stigma), so present it as a contrast, not proof that paperwork is the cause. Check both figures against their sources before the slide is final.
2. **Who it's for:** 87,000 seniors living alone; 1 in 7 older adults is also a caregiver.
3. **Live demo.**
4. **Why this isn't chat.gov.sg, and how it stays safe:** reads *your* letter, tracks *your* deadline, a person approves before submit; source text shown, no eligibility claims, the photo is never stored and saved data stays in Singapore (masked).
5. **Cost and model:** about US$0.03 per letter to read, explain and speak (Gemini 4 Hydrogen and Gemini 3.8 Flash TTS, measured from token counts at list prices on 5 Dec), about 1 cent more per question; free for families, paid by Active Ageing Centres, social service agencies and medical social workers.

**Why now (one sentence):** Singapore turned super-aged this year, notices are moving from paper to SMS, and Gemini 4 can now read a crumpled letter, reason over it and fill a form, all for about four cents.

## Judge Q&A

- **"Doesn't chat.gov.sg already do this?"** It explains schemes in general. It does not read your own letter, track your deadlines or help you submit. We hand off to official pages rather than compete with them.
- **"Who pays?"** Active Ageing Centres, social service agencies and medical social workers, as a caseworker tool. Seniors and families use it free.
- **"What if the AI is wrong?"** Every figure is shown next to the original text, eligibility is never stated, and a person always presses submit.
- **"Isn't this just like letter-explainer apps overseas?"** Yes, those apps prove the need. None knows Singapore's agencies, schemes, languages or dialects, and none is built around the caregiver.
- **"Does paperwork really cause low take-up?"** For LPA, 40% of those with no plans cite complexity. For ComCare, the study points mainly to stigma; private help at home may lower that, but it's our hypothesis to test.
- **"Privacy?"** We never store the photo. NRIC and account numbers are masked before anything is saved, saved data stays in Singapore, and there's a delete-all button. For production we'd switch model calls to Vertex AI in Singapore (one config flag) so nothing leaves the region.
- **"Does the model run in Singapore?"** Today it calls the Gemini API, which isn't pinned to a region. Answer honestly and point to the Vertex switch.
- **"What if the AI misreads the amount?"** Code checks that the amount and date match the quoted original text; if not, the field is flagged for a person.
- **"Why Hydrogen and not your bigger model?"** We tested both on the same letters: Neon on medium thinking and Hydrogen on low passed the same checks, and Hydrogen explains a letter in about 5 s instead of about 17 s. For a senior holding a phone, speed matters more. Switching back is one setting.
- **"What did Gemini do that code couldn't?"** Read a photo of a formal letter, explain it in plain Chinese, hear a spoken question with no separate transcription step, and speak the answer. Code only checks its work: quotes match values, scheme links come from our own list, no eligibility claims, scams always get ScamShield 1799.
- **"What happens if Gemini is down during the demo?"** The 3 demo letters fall back to saved results, marked "cached" on screen, including the audio. It matches a re-encoded photo by a coarse brightness fingerprint, not exact bytes.
- **"Can it take more than one user?"** One Cloud Run instance served 5 uploads at once in 10–12 s each, the same as one alone (measured 5 Dec). The store is in memory, so a restart clears households; production would use Firestore.
- **"How much does it cost?"** About 3 US cents a letter, speech included, at list prices; about 1 cent per follow-up question.
