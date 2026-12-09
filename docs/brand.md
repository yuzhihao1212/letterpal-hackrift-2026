# Brand and colour rules

Read this before you change anything you can see in `web/`. `tests/test_brand.py` checks the stylesheet against these rules, so `pytest` fails if a change breaks one.

## Name

- **Letterpal** in English, **来信好办** in Chinese ("a letter came? no problem").
- The wordmark is lowercase, `letterpal`. The Cloud Run service is `letterpal` too.
- Not slang, so it reads the same to Chinese, Malay and Tamil speakers. ("Kaki", for example, means "leg" in Malay.)

## Logo

| File | Use |
|---|---|
| `web/brand/mark.svg` | The mark: an envelope whose flap is a smile, ink on a yellow tile. Favicon and in-app header. |
| `web/brand/icon-180.png`, `icon-192.png`, `icon-512.png` | Home-screen icons (iOS, Android). Full-bleed squares; the phone rounds the corners. |

The PNGs are drawn from the SVG's geometry by `python3 -m scripts.brand_icons`. If you change the mark, change both.

## Illustrations

| File | Use |
|---|---|
| `web/brand/pal.svg` | Pal, the mark as a character: waving, holding a highlighter. The landing page, empty states, slides. |
| `web/brand/household.svg` | Three Pals holding hands: a senior with a cane (yellow), a caregiver (white) and a child (soft yellow). The "whole family" story. |

Both are built from the mark's own geometry: a rounded envelope at the mark's 42:29 ratio, with the smile flap starting 8/42 in from each side. Use only ink, paper, white, `--hl` and `--hl-soft`. They're for the landing page, slides, stickers and merch, not the app's working screens, where yellow stays under 5% (rule 2).

## The mascot

A white envelope with round reading glasses: the pal who reads the letter with you. Four poses, one per moment, each drawn on a 140 × 112 box. `mascot(pose)` in `web/app.js` places one, small, beside the words of a moment; it's decorative (`alt=""`), because the words beside it say the same thing.

| File | Pose | Where |
|---|---|---|
| `web/brand/mascot-wave.svg` | Waving hello | The landing's opening line and last step; "No letters yet" in Family and beside Scan |
| `web/brand/mascot-point.svg` | Pointing at the highlighted line of a letter | The first setup step, choosing a language |
| `web/brand/mascot-stop.svg` | A raised hand, a phone with a red message | The scam alert; the landing's scam step |
| `web/brand/mascot-done.svg` | Pleased, beside a tick | Family's "All caught up" |

Its colours keep their app meanings and nothing else: yellow only on the highlighted line (look here), `--danger` only on the scam message, `--ok` only on the tick. Every one also has a shape (the line, the "!", the tick), so it still reads in greyscale (rule 4). Never use it on its own as the only sign of a state, and never colour the mascot itself. The SVG files hold the token values as hex, like `mark.svg`, so change them there if a token changes.

## Colour: the idea

Ink on paper, with one yellow highlighter, the way you'd mark the important line on a letter.

This idea came from comparing seven government design systems: Singapore's SGDS and Singpass, GOV.UK, NHS, USWDS, Korea's KRDS and New Zealand. Every one names colours by their job, not by hue. GOV.UK and the NHS use yellow with black to mean "look here". The NHS uses a tinted page instead of white, to reduce glare. Sources are at the end.

## Tokens

Use these CSS variables, from `:root` in `web/styles.css`. **Never write a colour value anywhere else** (no hex, `rgb()` or named colours in rules, JS or inline styles). The page's content security policy blocks inline styles anyway.

| Token | Value | Its job | Never |
|---|---|---|---|
| `--bg` | `#f3f1ea` | Paper: the page background | |
| `--card` | `#ffffff` | Cards and secondary buttons | |
| `--text` | `#15150f` | Ink: all text and icons | |
| `--muted` | `#4a4942` | Secondary text: labels, dates, hints | Body text a senior must read |
| `--line` | ink at 12% | Hairlines and card borders, decorative only | The only sign of a control's edge |
| `--scrim` | ink at 45% | Dims the page behind a sheet, such as the helper's-name sheet | Text, borders, any surface that isn't covering the page |
| `--primary` | `#15150f` | The main button. **One per screen.** | A second main button |
| `--on-primary` | `#ffffff` | Text and icons on `--primary`, `--ok`, `--danger` | |
| `--accent` | `#1340a8` | Links, always underlined | Buttons, headings, decoration |
| `--hl` | `#ffd60a` | Highlighter, meaning "look here": the logo tile, the focus ring, the "Check" badge | Text. Anything on paper without ink on top (1.25:1) |
| `--hl-soft` | `#fff1a6` | Background of a field the senior should check | |
| `--ok` | `#16704a` | Done: the ticked task box | Anything that isn't finished |
| `--ok-bg` | `#e1efe7` | Behind the Done count on Family, with `--ok` text | Anything that isn't finished |
| `--ok-ink` | `#0d5537` | Green text that must reach 7:1: "No scam signs found" and "Saved to family circle" on the result | Icons and ticks (they stay `--ok`) |
| `--danger` | `#b3261e` | Fills for scam, overdue and recording | Brand, decoration, "important" |
| `--danger-bg` | `#fbe9e7` | Danger banner background | |
| `--danger-text` | `#8a1c15` | Danger text | |
| `--info-bg` | `#e7edf7` | Notices and neutral tags (such as "Saved demo result") | Warnings |
| `--icon-tint` | `#c9d6ef` | The off-register tint under a duotone icon's ink line (sender badges) | Text, backgrounds, anything without ink on top |
| `--icon-tint-ok` | `#bfe0cf` | The same tint under the green "no scam signs" shield | Anything that isn't the scam check's clear result |
| `--face-sky` | `#cde3ee` | Behind a person's initial on Family (faces row and list), one of four picked from their name | Meaning of any kind: status, warnings, done |
| `--face-lilac` | `#ddd3f0` | The same, another face colour | Meaning of any kind: status, warnings, done |
| `--face-peach` | `#f3d8cb` | The same, another face colour | Meaning of any kind: status, warnings, done |
| `--face-sand` | `#eadfc8` | The same, another face colour | Meaning of any kind: status, warnings, done |

## Rules

1. **Ink does the work.** Text, icons and the one main button per screen are ink. Every other button is a white card button.
2. **Yellow has one job: "look here".** It marks the logo, keyboard focus and a field to check, because all three mean the same thing. It's always a fill behind ink, never text, and under 5% of a screen (Korea's KRDS rule), so it keeps its pull. Two deliberate exceptions, both brief brand moments: the first-visit welcome, where Pal and the highlighted name fill the middle of the screen for about 3.5 s (`welcomeOnce` in `web/app.js`), and the yellow band that sweeps across the screen for under a second when you leave the landing page for the app (`wipeTo`). A third, small and passing: the loader (`loader()` in `web/app.js`), ink drops on a yellow tile while something loads (plain yellow drops on dark and red buttons), and its sibling `thinker()`, the same tile while the AI works, with one drop motion each for listening, reading, checking and explaining. Don't add others without logging why.
3. **One colour, one meaning.** Green means done. Red means scam, overdue or recording. Blue means a link. A colour never borrows another's job, and none of them is decoration.
4. **Never colour alone.** Every status also has an icon and a word ("Check", the alert triangle, a tick), so it reads in greyscale and for colour-blind users.
5. **7:1 for text.** Our readers are seniors, so all text meets WCAG AAA (7:1). White on the danger and done fills (6.5 and 6.1) is allowed only for bold text of 18.66 px or more, or for icons. Borders and icons that carry meaning meet 3:1.
6. **Focus is a yellow ring inside an ink ring** (`outline: 3px solid var(--hl)` plus `box-shadow: 0 0 0 6px var(--text)`). The ink ring is what gives it contrast on paper. Every focusable element uses it.
7. **A new colour needs a new token.** Add it to `:root` with a comment, add its pairs to `PAIRS` in `tests/test_brand.py`, add a row to the table above, and log why in `docs/decision-log.md`.
8. **Depth is ink, never a blur.** Buttons sit on a solid ink edge (`--press`, 3 px) and drop onto it when pressed. One card per screen, the answer, is stamped with a hard ink offset (`.is-stamped`, `--stamp` 3 px right and down); every other card stays plain. No soft drop shadows.

## Contrast, measured

The WCAG 2.1 formula, computed by `tests/test_brand.py` from the values in `web/styles.css`:

| Pair | Ratio | Target |
|---|---|---|
| `--text` on `--bg` | 16.2 | 7 |
| `--text` on `--card` | 18.3 | 7 |
| `--muted` on `--bg` | 8.0 | 7 |
| `--muted` on `--card` | 9.0 | 7 |
| `--on-primary` on `--primary` | 18.3 | 7 |
| `--accent` on `--bg` | 8.0 | 7 |
| `--accent` on `--card` | 9.0 | 7 |
| `--text` on `--hl` | 13.0 | 7 |
| `--text` on `--hl-soft` | 16.0 | 7 |
| `--text` on `--info-bg` | 15.6 | 7 |
| `--danger-text` on `--danger-bg` | 7.9 | 7 |
| `--danger-text` on `--card` | 9.3 | 7 |
| `--on-primary` on `--danger` | 6.5 | 4.5, large bold text only |
| `--on-primary` on `--ok` | 6.1 | 3, icon only |
| `--ok` on `--bg` (tick box) | 5.4 | 3 |
| `--ok` on `--ok-bg` (Done count) | 5.1 | 4.5 |
| `--ok-ink` on `--bg` (green text) | 7.8 | 7 |
| `--ok-ink` on `--card` | 8.9 | 7 |
| `--ok-ink` on `--ok-bg` ("Saved" pill) | 7.5 | 7 |
| `--text` on `--bg` (focus ring) | 16.2 | 3 |
| `--text` on `--icon-tint` (icon line) | 12.5 | 3 |
| `--ok` on `--icon-tint-ok` (icon line) | 4.3 | 3 |
| `--text` on `--face-sky` (initial) | 13.8 | 4.5 |
| `--text` on `--face-lilac` (initial) | 12.8 | 4.5 |
| `--text` on `--face-peach` (initial) | 13.5 | 4.5 |
| `--text` on `--face-sand` (initial) | 13.9 | 4.5 |

## What the test checks

`tests/test_brand.py` fails when:

- a colour value (hex, `rgb()`, `hsl()` or a named colour) appears in `web/styles.css` outside `:root`, or anywhere in `web/*.js` or `web/index.html` (except the `theme-color` meta tag, which must equal `--bg`);
- a token in `:root` is missing from the table above, or a token in the table is missing from `:root`;
- any pair in `PAIRS` falls below its target;
- `--hl` is used as a text `color`;
- the manifest's colours don't match `--bg`.

It can't check meaning, such as red used for decoration or two main buttons on one screen. Those are for review.

## Not covered

There's no dark mode. The app doesn't have one, and adding it would need its own token set and contrast checks.

## Sources

- SGDS brand and semantic colour: https://designsystem.tech.gov.sg/foundations/colour/brand-colour
- Singpass button spec and brand guidelines: https://docs.developer.singpass.gov.sg/docs/getting-started/singpass-brand-guidelines
- GOV.UK colour (yellow focus `#ffdd00`): https://design-system.service.gov.uk/styles/colour/
- NHS colour (grey page "reduces overall page glare"): https://service-manual.nhs.uk/design-system/styles/colour
- USWDS grades and "magic number": https://designsystem.digital.gov/design-tokens/color/overview/
- KRDS (accent under 5%, high-clarity mode): https://www.krds.go.kr/html/site/style/style_02.html (reported by a research pass, not re-read)
- New Zealand (one hue split by job): https://design-system-alpha.digital.govt.nz/basics/colours (reported by a research pass, not re-read)
