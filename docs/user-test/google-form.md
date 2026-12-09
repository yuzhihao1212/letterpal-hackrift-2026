# User test: Google Form

**Quickest way to build it:** run [`make-google-form.gs`](make-google-form.gs) once at [script.google.com](https://script.google.com) (steps at the top of the file). It makes the whole Form below, with the branching and settings, and logs the link to open on the iPad. Then do one test submission.

One response per person, filled in on the iPad. You tap section 1 and section 3; the senior taps section 2. About 30 seconds of tapping per person. It replaces the paper record sheet and survey. The printed kit (`letterpal-user-test-kit.pdf`) still has the info sheet, the interviewer card with the answer key, and the letters.

## Settings (set these before person 1)

- **Settings → Responses → Collect email addresses:** Do not collect.
- **Limit to 1 response:** off (it forces a Google sign-in).
- **Presentation → Show link to submit another response:** on, so you can start the next person straight away.
- **No file upload questions.** Photos stay on the iPad, never in the Form.
- The Form needs internet. Turn on your phone's hotspot if the place has no Wi-Fi.
- Google records a timestamp for each response. That's fine, since no names are collected, but don't write anything in "Anything they said" that identifies a person.

## Form

**Title:** Letterpal Quick Feedback · Letterpal 快速反馈
**Description:** No name needed. 不用写名字。

### Section 1 · Interviewer

1. **Did they agree to take part?** (multiple choice, required)
   - Yes → continue to the next question
   - No → *Submit form* (use "Go to section based on answer", so refusals are counted too)
2. **Age band** (multiple choice): 60–69 · 70–79 · 80+ · Didn't say
3. **Language they read best** (multiple choice): 中文 · English · Malay · Tamil · Other
4. **Letter WITHOUT the app** (multiple choice): HDB · Hospital
   (Alternate: odd-numbered people get HDB, even-numbered get Hospital. The response count is on the Responses tab.)
5. **Without the app, they got** (multiple choice): Amount and date · Amount only · Date only · Neither, or gave up
6. **With the app, they got** (multiple choice): Amount and date · Amount only · Date only · Neither, or gave up · The app failed
7. **With the app, the letter came in by** (multiple choice): A photo they took · The sample button
8. **Scam SMS, with the app, they would** (multiple choice):
   - Stay safe (ignore it, call 1799, ask family or the police)
   - Act unsafely (call the number, tap the link, pay, reply)
   - Not sure

*New section →* **Section 2 · 请您回答 · Your turn** (hand the iPad over; read aloud if they'd like)

9. **It was easy to use. 它很容易用。** Yes 是 · Not sure 不确定 · No 不是
10. **I would use it for my own letters. 我会用它看自己的信。** Yes 会 · Not sure 不确定 · No 不会
11. **I'd like my family to see my to-dos on their phones. 我希望家人能在手机上看到我要办的事。** Yes 是 · Not sure 不确定 · No 不是

*New section →* **Section 3 · Interviewer**

12. **Photo** (multiple choice): None · Hands only · Face (strip kept)
13. **Anything they said, word for word** (paragraph, optional)

## Answer key (also on the printed card)

| Letter | Amount | By when |
|---|---|---|
| HDB letter | $1,240.50 | 19 December 2026 |
| Hospital bill | $860, not $3,420 (the total before subsidies) or any other line | 28 December 2026 |

Amount right to the dollar; date right to the day and month.

## After the session

- **Export:** Responses → Link to Sheets, or download the CSV.
- **What to report:** counts, not percentages, e.g. "Without the app, 1 of 6 got the amount and date; with it, 5 of 6." Also say who you reached: approached (all responses), agreed (question 1 = Yes), age bands and languages.
- **Call it** feedback from a small group, not proof.
- **Privacy:** keep photos and tear-off strips off GitHub.
