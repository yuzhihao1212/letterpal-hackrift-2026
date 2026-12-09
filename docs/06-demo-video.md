# Demo video (3 minutes max)

_Written on 5 Dec 2026 for an earlier version of Letterpal, and may be out of date. See the [README](../README.md) for the current screens and labels._

Synthetic letters only (`samples/`). Labels below are the Chinese UI as of PR #53.

## Setup (10 minutes before recording)

- Phone: live Cloud Run URL open in Safari. The landing page is English only: tap **Read a letter**, then switch the language at the top to 中文. Type the helper's name `Priya` and tap 开始使用. Volume up, silent switch on (it should still speak).
- Phone: the 3 test letters saved to Photos (AirDrop from `samples/`).
- Laptop: the Family circle view of the same household open (`&v=family`), zoomed so the cards are readable.
- Record the phone with iOS screen recording (Control Center, long-press, mic on for the voice question). Record the laptop with QuickTime screen recording. Cut them together, or film the phone next to the laptop with a second phone if there's no time to edit.
- Do one full dry run first. A dry run also warms the instance.

## Script

| Time | On screen | Say (voiceover or live) |
| --- | --- | --- |
| 0:00–0:05 | The intro, `docs/video/letterpal-intro.mp4` (9 Dec): loose lines draw Pal, then the Letterpal name and tagline. Notes in `docs/video/intro/README.md` | No narration: it has its own sound. |
| 0:05–0:20 | The HDB letter on a table | "Mdm Tan is 78 and lives alone. This letter came today. It's formal English, and she reads Chinese. Her daughter-in-law Priya works full time." |
| 0:20–0:50 | Phone: tap 相册或文件 and pick the HDB letter. The highlighter runs over the letter while the status line steps through 收到照片, 找寄信人, 找金额和日期; the explanation follows | "She takes a photo. Gemini 4 Hydrogen reads it: who sent it, how much, by when. Every value is checked against the exact line it came from, so a misread number gets flagged, not shown." |
| 0:50–1:15 | Tap 听语音. It speaks Chinese at once | "Then it explains the letter in plain Chinese, out loud, with Gemini's text-to-speech. The audio streams, so it starts the moment she taps." |
| 1:15–1:45 | Tap 语音提问 and ask out loud: "如果我付不起，可以分期吗？" Tap 说完了. The answer appears with the line it came from, and plays | "She can just ask. Gemini hears her voice directly, no separate transcription step, and answers only from this letter. It never tells her she's eligible for help. It says what may help, and that the agency decides." |
| 1:45–2:10 | Phone: tap 交给 Priya. Laptop: the Family circle view shows the HDB card with the 19 Dec due date and its tick boxes; open 信件详情 for the quotes and the "may help" schemes | "Priya gets the same letter as a card: what it is, when it's due, and what to do, each traced back to the letter. Payment and calls go to her, not to Mdm Tan." |
| 2:10–2:35 | Phone: tap 再拍一封, then the scam SMS. 小心诈骗 warning, and one button: 拨打 ScamShield 1799 | "And when it isn't a real letter, it says so. No payment task, just: don't reply, call ScamShield 1799." |
| 2:35–3:00 | Closing card: the 4 Gemini steps (read, plan, ask by voice, speak), the safety test (36 of 36) and the GitHub link | "Four Gemini steps, each checked by code before anyone sees it, and tested against letters that try to trick it. Letterpal: so a letter becomes a to-do, not a worry." |

## Tips

- Keep the phone screen big; cut waiting time if the video runs long, but don't fake results.
- Say the times only if the run shows them (about 6 s to read, 5 s to explain on the eval runs).
- If Gemini is slow during recording, the demo cache answers instead and the screen shows "cached". Re-record that part rather than show the badge.
- The plan step sometimes adds a task like "Show this letter to your family member", which reads oddly on the family view. If it shows up, re-run the letter or cut the shot.
- The live URL goes away when the event's Google Cloud project is closed, so the closing card shows the GitHub link, not the URL.
- Figures: 87,000 seniors living alone (MOH), 4 in 5 not taking up ComCare long-term aid (an SMU working paper on adults aged 50 to 70) and $242.9M lost to official-impersonation scams in 2025 (SPF) were checked against their sources on 9 Dec; see the decision log. The 97.7% CDC claim rate still needs checking. None of them is in this script.
