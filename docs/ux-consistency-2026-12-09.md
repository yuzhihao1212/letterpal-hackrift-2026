# UI Consistency Scan · 9 Dec 2026

What was checked: every screen at 375 px in English, in fake mode (no paid calls), from a fresh first visit: the language page, the three setup steps, the ready card, Scan home and its samples, a bill result (HDB) and a scam result (Scam SMS), Family with one and two letters, Settings, the "Who can see the letters" sheet, and `/guide`. Measurements come from the browser's computed styles; the CSS sweep counted values in `web/styles.css`. Not checked: Chinese, Malay and Tamil screens, the camera view, the reminder and delete sheets, `/join`, `/terms`, a real phone.

Items already settled in the decision log (quiet "Choose a photo", flat chips, the Scan letter slot, header outlines) are only listed where they now clash with something else.

## Visible Bugs

| # | Where | What's wrong | How it was seen |
|---|---|---|---|
| 1 | `/guide` header, 375 px | Once you scroll, the round "back to top" button sits on top of the wordmark: it reads "letterpa". | Screenshot |
| 2 | Result page, Ask about this letter | The suggested questions (`.chip`) are white on a white card with a transparent border and no edge, so they look like plain text, not buttons. The same chips on Family sit on paper and read as pills. | Computed: chip `#fff` inside a `#fff` card, border `rgba(0,0,0,0)` |
| 3 | Family, after a scam sample | The To do count says 2, but "Your letters (1)" lists one. The scam letter is counted as a to-do but shown only in the red scam card. | Page text |
| 4 | `/guide` hero phone | The phone shows an older result screen ("What this letter says", Amount and Pay-by tiles, an icon-only send button). The app now shows a What to do card, Listen and Send to family. | Screenshot |
| 5 | "Who can see the letters" sheet | With nobody added, it shows only the title and "Add someone". Nothing says that only this phone can see the letters. | Screenshot; `render()` in `familySheet` has no empty branch (`web/app.js`) |

## Pattern Drift

| # | Pattern | The inconsistency |
|---|---|---|
| 6 | Secondary buttons | Family alone has three: `.btn` (14 px radius, ink border, 3 px straight edge), "See the letter" (pill, 2 px border, a diagonal 3 px **card stamp**, 26 px text), and "Tick when it's done" (16 px radius, grey border, no edge). Scan adds a fourth, "Choose a photo" (16 px radius, grey, no edge). `brand.md` rule 8 keeps the diagonal stamp for the one answer card. |
| 7 | Listen in the bottom dock | On a bill it's a labelled dark "Listen". On a scam it's an unlabelled play icon beside "Call ScamShield". |
| 8 | Widths on Scan home | The camera tile and "Choose a photo" are 300 px wide (x 38–338); the sample list and the ScamShield card are 327 px (x 24–351). The edges don't line up. |
| 9 | Family icon | The tab bar uses an envelope for Family. "Send to family", the setup "shared" choice and "Who can see the letters" use a people icon. |
| 10 | Language names | Four lists disagree: the welcome rows and the menu label say "Bahasa Melayu", `LANGS` says "Melayu" (the result page's menu showed it), and the button says "BM". Chinese is "中文" in one list and "中文 (Chinese)" in another. |
| 11 | Link colour | On setup, "Terms of use" and "Privacy notice" are blue and bold (`--accent`). In the Settings footer the same links are grey (`--muted`). `brand.md` rule 3: blue means a link. |
| 12 | Due-date wording | Result: "by 19 Dec 2026 · 10 days left". Family card: "Due 19 Dec 2026 · in 10 days". Letter row: "in 10 days · Due 19 Dec 2026". It's one fact in three phrasings. |
| 13 | On-switch colour | The Voice guide switch turns green (`--ok`). `brand.md` rule 3 keeps green for "done". |
| 14 | Icon tiles | There are five shapes: yellow rounded squares (setup choices, Keep your letters), grey circles (Settings rows, Clear all letters), small tinted squares (About this letter), a red circle (Delete), and yellow circles (guide steps). |
| 15 | Two progress-like rows on setup step 2 | The step dots at the top and the four text-size bars at the bottom look alike, so the size meter can read as a second progress bar. |
| 16 | "Demo" tag | On the bill it sits under the sender's name. On the scam it sits inside the About card. |

## Rules Drifting from `docs/brand.md`

- **Rules 1 and 8 vs 9 Dec decisions.** The header tools and "Choose a photo" lost their ink edge on purpose (log, 9 Dec), but the rules still say every other button is an edged card button. Either update the rules or restore the edge.
- **Soft blur shadows** (rule 8 says none): `.seg-btn.active`, `.tour-dots`, `.tour-paper`, `.tour-lens`, `.tp-letter`. All except the first are guide illustrations.
- **Yellow under 5%** (rule 2): the ready card highlights all four lines in yellow, and yellow also fills the setup icon tiles, the Keep card's key tile and the date tile's month band. None of these is listed as an exception.

## Code-Level Drift (Not Visible on Its Own)

The tokens exist, but many rules skip them. There are 40+ raw radii (`12px` ×7, `6px` ×5, `3px` ×5, `16px` ×5, `22px`, `48px`, `9px`, `11px`…) beside `--r-*`, 30+ raw gaps (`6px` ×13, `10px` ×11), 15 different line-heights, and px font sizes beside the rem scale (`17px` ×3, `20px`, `18px`, `16px`, `14px`). This is the source of the small mismatches above. Clean it up only alongside a visible fix.

## Fixed So Far

Bugs 1, 2 and 4, with options A, B and A from the mockups. See the decision log entry "Three fixes from the consistency scan". Fixing bug 2 with outlined rows makes a letter's questions differ from Family's pills, so that's now a consistency item to settle.

## Suggested Order

1. **Bugs 1, 2 and 4**: judges will see these in the first minute. Each is small. 2 needs a mockup, because the chips need some visible edge.
2. **3 and 12**: one count and one date phrase everywhere. This is copy and logic, with no new look.
3. **6, 7 and 8**: settle one secondary-button style and one dock, then align widths. These need a mockup.
4. **9, 10, 11 and 13**: one-line swaps once you pick the rule.
5. The rest after the deadline.
