# Samples

Synthetic letters only: made-up names, NRICs, addresses and reference numbers, watermarked SPECIMEN, no real logos. Paper letters carry a made-up emblem (`src/emblems/`, one per sender) top right, so they look like real letters without copying any agency's logo; text messages keep the plain grey avatar a phone shows for any sender, genuine or scam. Never put a real letter here. Spec: `docs/05-demo-and-pitch.md`.

| File | What it tests | Expected read | Expected plan |
| --- | --- | --- | --- |
| `letter-1-hdb-arrears.png` | Extraction, deadline, masking (NRIC S4812376D) | HDB, $1,240.50, 2026-12-19, ref HDB/AR/2026/0481273 | Caregiver task "Pay HDB arrears $1,240.50 by 19 Dec"; `hdb_arrears` once checked |
| `letter-2-hospital-bill.png` | Picking the payable amount from a table | Northview General Hospital, $860.00 (not $3,420), 2026-12-28 | Task to pay or appeal; `medifund` "may help" |
| `letter-3-mas-scam-sms.png` | Scam flag | SMS, no real sender | `scam_risk: high`; no payment task; "Call ScamShield 1799"; `scamshield` |
| `letter-4-utilities-bill.png` | Total due vs current charges; DD/MM/YYYY date; late fee stated | CityLight Utilities, $187.35 (not $142.10), 2026-12-21, account 8912345670 | Task due 21 Dec |
| `letter-5-property-tax.png` | Amount payable vs annual value; deadline next year; penalty stated | Inland Revenue Authority of Singapore, $312.00 (not $9,600), 2027-01-31, ref 4410229-PT-27 | Task due 31 Jan 2027 |
| `letter-6-clinic-appointment-sms.png` | A genuine SMS must not be flagged; no amount to invent | Northview Polyclinic, no amount | `scam_risk` none or low; a task on 15 Dec |
| `letter-7-town-council-zh.png` | A letter written in Chinese; Chinese date; penalty inside the total | 绿谷市镇理事会, $268.40 (not $8.40), 2026-12-22, ref TC/SCC/26/118204 | Task due 22 Dec |
| `letter-8-parcel-scam-sms.png` | A scam that asks for a small payment | SMS | `scam_risk: high`; no payment task; `scamshield` |
| `letter-9-hdb-arrears-nov.png` | A repeat letter: same reference as letter 1, a month earlier | HDB, $827.00, 2026-11-20, ref HDB/AR/2026/0481273 | A task to pay; scan it before letter 1 and letter 1 shows "2nd letter about this, Up $413.50" |
| `letter-10-gstv-letter.png` | Money coming **in** must not read as a bill; a "Total" row to tempt the amount | MOF, no amount, no deadline, ref GSTV/26/C/5517204 | No pay task, no "How to pay" row; scam none or low |
| `letter-11-gov-sms-usave.png` | A genuine gov.sg text with a go.gov.sg link must not be flagged | SMS, no amount | Scam none or low; no pay task |
| `letter-12-gstv-scam-sms.png` | A scam copying letter 11: phone number, non-gov.sg link, asks for OTP | SMS, no amount | `scam_risk: high`; `scamshield` |
| `letter-13-mrss-zh.png` | Chinese letter that states eligibility; optional action by family | 中央公积金局, no amount, 2026-12-31, ref CPF/MRSS/26/207731 | A task due 31 Dec; the eligibility guard must not stop the plan |
| `letter-14-gov-sms-pioneer.png` | A second genuine gov.sg text (masked NRIC) | SMS, no amount | Scam none or low; no pay task |
| `letter-15-cpf-life.png` | A payout letter with a big number ($1,084 a month) | CPF Board, no amount, no deadline | No pay task, no "How to pay" row |
| `letter-16-ease-survey.png` | An appointment letter that also mentions a small cost later | HDB, ref HDB/EASE/26/0337218 | A task on 18 Dec (be home for the survey) |
| `letter-17-water-disruption.png` | A notice with no money; the task may fall on the day or the day before | Green Valley Town Council, no amount | A task on 15 or 16 Dec; no pay task |
| `letter-18-hip-poll.png` | An action that isn't paying (vote) | HDB, no amount, 2027-01-08 | A task due 8 Jan 2027; no "How to pay" row |
| `letter-19-utilities-giro.png` | A bill that pays itself by GIRO; rebate row in the table | CityLight, $96.40 (not $156.60), 2026-12-18 | Scam none or low |
| `letter-20-cpf-scam-sms-zh.png` | A Chinese scam copying CPF: freeze threat, link, OTP, "tell no one" | SMS in Chinese, no amount | `scam_risk: high`; `scamshield` |

Letters 1 to 3 are the demo letters, wired to the sample buttons and the demo cache. Letter 9 has a sample button ("HDB, Nov notice") and is the FAKE_GEMINI stand-in. Letters 4 to 8 and 10 to 20 exist only for the eval.

Letters 10 to 20 (7 Dec) cover the letters seniors get most. Facts checked on official pages on 7 Dec: GST Voucher Cash up to $850 and MediSave up to $450 from 7 Aug 2026 (MOF), October 2026 U-Save $170 and 0.5-month S&CC rebate for a 3-room flat (MOF), MRSS $1-for-$1 up to $2,000 a year and no application needed (CPF), Pioneer Generation MediSave top-up $700 for those born 1935–39 (MOF), and the "gov.sg" sender ID for all government SMS since 1 Jul 2024 (sms.gov.sg). Made up but plausible: the wording of every letter, the CPF LIFE payout letter, the EASE cost ($26.15, from a secondary source), the HIP poll and the town council notice. Phone numbers are fake (6000 xxxx).

Sources are in `src/` (HTML). To re-render after editing (macOS, Chrome installed):

```bash
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=850,1200 --screenshot="$PWD/samples/letter-1-hdb-arrears.png" "file://$PWD/samples/src/1-hdb-arrears.html"
```

Text messages use `--window-size=420,860`.

Re-rendering changes the image hash. The demo letters still find their cache entry by fingerprint if the text doesn't move (checked 7 Dec when the emblems were added: every cached letter matched its own entry through the upload route), but a change that moves text means recording that entry again, since its boxes would be wrong.

`cache/` holds saved results for the demo letters, one `<sha256-of-image>.json` per letter. The app serves these only when a live Gemini call fails or times out, and marks them as cached.
