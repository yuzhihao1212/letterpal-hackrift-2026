# Samples

Synthetic letters only: made-up names, NRICs, addresses and reference numbers, watermarked SPECIMEN, no real logos. Never put a real letter here. Spec: `docs/05-demo-and-pitch.md`.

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

Letters 1 to 3 are the demo letters, wired to the sample buttons and the demo cache. Letter 9 has a sample button ("HDB, Nov notice") but no demo cache yet. Letters 4 to 8 exist only for the eval.

Sources are in `src/` (HTML). To re-render after editing (macOS, Chrome installed):

```bash
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=850,1200 --screenshot="$PWD/samples/letter-1-hdb-arrears.png" "file://$PWD/samples/src/1-hdb-arrears.html"
```

Re-rendering changes the image hash, so any saved demo-cache entry for that letter must be recorded again.

`cache/` holds saved results for the demo letters, one `<sha256-of-image>.json` per letter. The app serves these only when a live Gemini call fails or times out, and marks them as cached.
