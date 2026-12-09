# User test: Google Form (filled in by the senior)

One short page of general impressions, filled in on the iPad after the senior tries Letterpal on one of the 5 printed sample letters (`letterpal-user-test-kit.pdf`). Everything is a tap: agree-to-disagree scales, pick-one and tick-any questions, no typing and no email. About 2 to 3 minutes. Read any line aloud if they'd like.

[`make-google-form.gs`](make-google-form.gs) builds it in your Google account (paste it into script.google.com and run `makeForm`; the steps are at the top of the file). The Form is a normal Form in your Drive, so edit it freely afterwards. Replace `[your SIT email]` in the description with your address. It lives only in the Form, not in this repo.

## Settings (the script sets these)

- **Collect email addresses:** off, so responses stay anonymous.
- **Limit to 1 response:** off (on forces a Google sign-in).
- **Show link to submit another response:** on.
- **Confirmation message:** `Thank you! 谢谢您！`

## Questions (one page, in order)

The description holds the intro, "About 3 minutes, all taps, no typing", the scam-safety line ("This project never asks for money, bank details, OTPs or your IC… 1799") and the contact, in English and Chinese.

| # | Question | Type | Options |
|---|---|---|---|
| 1 | I agree to take part. 我同意参加。 | Tick (required) | I agree 我同意 |
| 2 | Which letter did you try? 您试了哪封信？ | Pick one | A · Housing bill / B · Hospital bill / C · GST Voucher / D · CPF matching scheme / E · Text message |
| 3 | Letterpal helped me understand the letter. | 5-point agree scale | Strongly agree 非常同意 / Agree 同意 / Neutral 一般 / Disagree 不同意 / Strongly disagree 非常不同意 |
| 4 | It was easy to use. | 5-point agree scale | same |
| 5 | Hearing it read aloud helped me. | 5-point agree scale | same |
| 6 | I trust what it told me. | 5-point agree scale | same |
| 7 | I would use it for my own letters. | 5-point agree scale | same |
| 8 | I'd like my family to see my to-dos on their phones. | 5-point agree scale | same |
| 9 | What was most useful? Tick any. | Tick any | Reading it aloud / Explaining it in my language / Telling me what to do and by when / Warning me about scams / My family can see my to-dos |
| 10 | Who usually helps you with letters? Tick any. | Tick any | No one / Family / Friend or neighbour / Centre staff / Other |
| 11 | Your age | Pick one | 60–69 / 70–79 / 80+ / Prefer not to say |
| 12 | The language you read best | Pick one | 中文 / English / Malay / Tamil / Other |
| 13 | May Yu take a photo of you using the app? | Pick one | No photo / Hands and phone only / My face may show |

Every question has its Chinese alongside in the Form; see the script for the exact wording. Only question 1 is required, so anyone can skip what they don't want to answer.

## What each letter asks (for you, if they ask afterwards)

| Letter | What it asks |
|---|---|
| A · Housing bill (`letter-1-hdb-arrears.png`) | Pay $1,240.50 by 19 Dec 2026 |
| B · Hospital bill (`letter-2-hospital-bill.png`) | Pay $860 by 28 Dec 2026 ($3,420 is the total before subsidies) |
| C · GST Voucher (`letter-10-gstv-letter.png`) | Nothing; the money comes by itself |
| D · CPF matching scheme (`letter-13-mrss-zh.png`) | If family tops up by 31 Dec 2026, the government matches, up to $2,000; no need to apply |
| E · Text message (`letter-3-mas-scam-sms.png`) | It's a scam: don't reply or tap; call 1799 or ask family |

## What to say (not printed)

- **Ask:** "Auntie / Uncle, I'm an SIT student testing an app that helps seniors with letters. Can I have 3 minutes? No name needed." / 「安娣／安哥，我是 SIT 的学生，在测试一个帮乐龄人士看信的应用。可以给我 3 分钟吗？不用名字。」
- **Choose:** lay out the 5 letters. "Pick one you'd find hard to read." / 「挑一封您觉得难看懂的信。」
- **With Letterpal:** set the app to their language and hand over the phone. A, B and E also have sample buttons ("HDB bill", "Hospital bill", "Scam SMS") if they'd rather not take a photo; C and D need a photo.
- **Photo:** follow their answer in the Form. Faces only if they chose "My face may show".
- **If someone asks about their own letter:** stop, and point them to family, the sender or 1799. Don't read their real letter.

## Bring

iPad with the Form open, phone hotspot, the 5 printed letters, a phone charged with the live app open in a test household, and your student card.

## Before person 1

- Do one test submission on the iPad, check it shows under Responses, then delete it (Responses → ⋮ → Delete all responses).
- Delete or rename the earlier Form that the script made on 9 Dec.

## After the session

- **Export:** Responses → Link to Sheets, or download the CSV.
- **Privacy:**
  - Keep photos off GitHub, and delete any photo someone asks you to.
- **Reporting:**
  - Give counts, e.g. "6 of 7 agreed or strongly agreed Letterpal helped them understand the letter." With a handful of people, counts read better than percentages or averages.
  - Call it first impressions from a small group of seniors on sample letters, not proof that it works. The accuracy claim rests on the eval runs, not on this.
