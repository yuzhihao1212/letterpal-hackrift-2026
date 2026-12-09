# Accessibility and HCI principles

Letterpal is for seniors who get formal letters they can't easily read, and for the family member who helps them. Many of those seniors see less sharply than they used to, read Chinese, Malay or Tamil better than formal English, and don't trust themselves with apps. Their helpers are busy and check in from a phone. Every design choice below starts from those two people.

This page says which standards and principles we designed against, and how each one was checked. It is not a conformance claim: nobody has done a full WCAG audit or tested the app with a screen reader. Checks ran on 5 Dec 2026 against the live service and the code in this repo.

## WCAG 2.2

We use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C Recommendation, 12 Dec 2024). We aim for AA everywhere and AAA where it matters most to older readers: contrast and plain language.

How it was checked:

- **Test:** enforced by `pytest` on every change (`tests/test_brand.py`).
- **Measured:** on the live site at 375 × 812 px (and 320 px for reflow), on the name, Scan, result and Family screens, with a script that reads the size of every control and every piece of visible text.
- **Code:** read in `web/`, not run with the setting switched on.

| Criterion | Level | What Letterpal does | Checked by | Status |
| --- | --- | --- | --- | --- |
| 1.4.6 Contrast (Enhanced) | AAA | All text is at least 7:1 (body text 16.2:1). White on the red and green fills (6.5:1 and 6.1:1) is used only for bold text of 18.66 px or more, where the target is 4.5:1. Ratios are in [`brand.md`](brand.md) | Test | Met |
| 1.4.3 Contrast (Minimum) | AA | Covered by the AAA rule above | Test | Met |
| 1.4.1 Use of Color | A | Colour never carries meaning alone: every status also has an icon and a word (a tick, the alert triangle, "Check") | Code, review | Met by design |
| 1.4.11 Non-text Contrast | AA | Tick boxes 5.4:1, the focus ring's ink edge 16.2:1 | Test | Met for the pairs tested |
| 2.4.7 Focus Visible | AA | A 3 px yellow ring inside a 6 px ink ring on every button, tab and chip; the ink ring keeps it visible on paper-coloured backgrounds | Test, and tabbed through the Scan screen live | Met |
| 2.5.8 Target Size (Minimum) | AA | No control smaller than 24 × 24 px on the four screens measured | Measured | Met |
| 2.5.5 Target Size (Enhanced) | AAA | Every button, tab and chip is set to at least 44 × 44 px, including the header's Language and privacy buttons and the Family circle page's To do / Done tabs (40 and 36 px before 6 Dec) | Measured 6 Dec on the Scan and Family screens (Chinese, Tamil, English); result screen not re-measured | Met where measured |
| 1.4.10 Reflow | AA | No sideways scrolling at 320 px wide, in English and Chinese | Measured on the Scan screen only | Met where checked |
| 1.4.4 Resize Text | AA | The page doesn't block pinch zoom (`index.html` sets no `maximum-scale` or `user-scalable=no`) | Code | Not tested at 200% |
| 2.3.3 Animation from Interactions | AAA | With "reduce motion" on, the highlighter, the result reveal, page transitions and the landing animations are skipped (3 CSS blocks, 6 checks in `app.js`) | Code | Met by design, not run |
| 3.1.1 Language of Page | A | The page's `lang` changes with the chosen language (`en`, `zh`, `ms`, `ta`), so a screen reader picks the right voice | Measured (`zh` after switching) | Met |
| 3.1.2 Language of Parts | AA | A quote from the letter carries the letter's own language (`lang="en"` on an English line shown on a Chinese page), taken from the language the read step detects. The senior's questions carry their language too | Measured (`lang="en"` on the HDB letter's quotes and answer quote, on a `zh` page) | Met; not tested with a screen reader |
| 3.1.5 Reading Level | AAA | Plain-words explanation in the reader's own language is the product, and every explanation and answer can be heard aloud | Eval letters read by the team; no readability score | Met by design, not measured |
| 3.3.8 Accessible Authentication (Minimum) | AA | No account, password or code: a household is a private link | Code | Met |
| 1.1.1 Non-text Content | A | Icon-only buttons have an `aria-label`; decorative icons are `aria-hidden`; the letter photo has empty `alt` because the explanation and quoted lines beside it carry its content | Code | Met by design |
| 4.1.2 Name, Role, Value | A | Tabs use `role="tab"` with `aria-selected`; toggles use `aria-pressed`; folding sections use `aria-expanded` | Code | Not tested with a screen reader |
| 4.1.3 Status Messages | AA | Reading progress and errors are announced through `role="status"` and `role="alert"`, with `aria-busy` while Gemini works | Code | Not tested with a screen reader |

### Text size

WCAG sets no minimum text size, but seniors need one. The explanation, the part a senior reads, is 22 px, and the main buttons are 17–24 px. The quotes under the key details, the readable copy of each line on the photo, are 17 px. Supporting text is smaller, with a floor of 14 px: field labels, the quotes on Family cards, the tab-bar labels, the privacy line under the camera (15 px), the badges and the dates on Family cards. Before 6 Dec those labels were 11–13 px.

## Usability heuristics

We used Jakob Nielsen's [10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (Nielsen Norman Group, 1994, reviewed 2024) as a review checklist. The seven that shaped the app most:

| Heuristic | Where it shows in Letterpal |
| --- | --- |
| Visibility of system status | While Gemini reads, a highlighter moves over the letter and a status line names the step ("Finding the amount and date"). A saved demo result is labelled as one |
| Match between the system and the real world | The explanation uses the reader's language and everyday words, and each amount and date sits next to the exact line it came from in the letter |
| User control and freedom | Letterpal never pays, submits or calls anyone. The family ticks tasks off and can untick them, and one button deletes all of a household's data |
| Error prevention | Code drops any value that isn't in its quoted line, scheme links come only from a hand-checked list, and a scam message gets one action: call ScamShield 1799 |
| Recognition rather than recall | Three likely questions appear as buttons to tap, sample letters are one tap away, and each task carries its due date |
| Aesthetic and minimalist design | One card per letter on the Family circle page, with the quotes and schemes folded under "Details from the letter" |
| Help users recognize, diagnose, and recover from errors | Errors say what to do next: "Can't use the microphone. Tap a question above." |

## Designing for older readers

Beyond the two references above, these choices come from who the users are:

- **Hear it as well as read it.** Every explanation and answer can be played aloud, and a question can be asked out loud. Reading is never the only way in or out.
- **One clear action on a scam.** A worried reader gets one big button (call 1799) rather than a list of options.
- **No sign-up.** Nothing to remember, type or reset. A senior can read a letter before typing anything; the helper's name is asked once, the first time they share, and reused.
- **The family closes the loop.** Payments and calls go to the helper's task list, not to the senior.

## Not done yet

- No testing with seniors or with a screen reader (VoiceOver, TalkBack).
- No check at 200% text size, and reflow checked on one screen only.
- The 44 px targets and 14 px text floor (6 Dec) were measured locally, not yet on a deployed site, and not on the result screen.
- The landing page is in English only.
