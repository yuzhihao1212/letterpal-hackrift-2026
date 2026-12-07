# Gemini 4 and Google Cloud — What We Can Use

_As of 5 Dec 2026. Confirm model IDs and prices in Google AI Studio on the day._

## Gemini 4 family

| Model | Role | Price (per 1M tokens, in / out) | Notes |
| --- | --- | --- | --- |
| **Gemini 4 Hydrogen** | Fast, everyday model (replaces Flash) | $1.50 / $7.50 | Only Gemini 4 model on the **free tier** of the Gemini API. Confirm exact model ID in AI Studio. |
| **Gemini 4 Neon** (`gemini-4-neon`) | Middle tier: reasoning, analysis | $3 / $15 | 1M-token context; 4 thinking levels (Low, Medium, High, Extra High). In Antigravity it can lead Hydrogen agents. Paid only. |
| **Gemini 4 Argon** (`gemini-4-argon`) | Frontier model for coding and knowledge work | $2 / $10 (introductory) | GA 13 Oct 2026. |
| **Gemini 4 Carbon** | Hardest, long-running agentic tasks | $4 / $20 (from 30 Nov 2026) | Overkill for our main path. |

**Pattern to copy:** Neon plans, Hydrogen does the work. This mirrors how Antigravity uses the models and shows judges we push Gemini 4 properly.

Sources: [Gemini API changelog](https://ai.google.dev/gemini/docs/changelog), [9to5Google on Neon](https://9to5google.com/2026/11/18/gemini-4-neon/), [emergent.sh model lineup](https://emergent.sh/news/gemini-4-neon-release-date), [ITdaily on Hydrogen free tier](https://itdaily.com/news/software/google-gemini-4-neon/), [Penchan on Neon orchestration](https://penchan.co/en/ai/gemini/gemini-4-neon/).

## APIs and tools

- **Interactions API** (`client.interactions.create`) with the `google-genai` SDK. This is the main entry point for models and agents.
- **Computer Use tool** — `tools: [{type: "computer_use", environment: "browser", enable_prompt_injection_detection: true}]`. Supports browser, mobile and desktop for Gemini 4 and 3.x. Each action returns a short reasoning intent. We run it inside a sandboxed Playwright browser. ([docs](https://ai.google.dev/gemini-api/docs/computer-use))
- **Managed Agents** — one Interactions call with `agent: "antigravity-preview-09-2026"` and `environment: "remote"` provisions a Linux sandbox and runs the agent loop. Supports background tasks, remote MCP and custom functions. ([quickstart](https://ai.google.dev/gemini-api/docs/managed-agents-quickstart))
- **Voice** — the Live API runs on `gemini-3.8-live` (not Gemini 4). Text-to-speech: `gemini-3.8-flash-tts` with 150+ voices. Use TTS for the read-aloud explanation.

## Google Cloud

| Service | Use in Letter-to-Action |
| --- | --- |
| **Cloud Run** (region `asia-southeast1`) | Hosts the web app and API. Data stays in Singapore. |
| **Agent Development Kit (ADK 2.0)** | Structure the agent (extract → plan → act). Can deploy to Agent Runtime later. |
| **Gemini Enterprise Agent Platform / Agent Runtime** | Managed agent hosting (formerly Vertex AI); free tier available. Stretch goal. |
| **Firestore** | Family task list, letters (masked), reminders. |
| **Cloud Storage** | Uploaded letter images (short retention). |
| **Cloud Scheduler** | Deadline reminders. |
| **Secret Manager** | Gemini API key. |

Sources: [I/O '26 agent developer news](https://cloud.google.com/blog/topics/developers-practitioners/io26-news-for-agent-developers-on-google-cloud), [Agent Platform launch](https://cloud.google.com/blog/products/ai-machine-learning/introducing-gemini-enterprise-agent-platform), [Agent Runtime docs](https://docs.cloud.google.com/gemini-enterprise-agent-platform/build/runtime).

## Event facts

- 5 Dec 2026, 8:30am–6:30pm, Google Singapore; solo or pairs; ~250 participants.
- Order of the day: check-in and talks → build → lunch → demos → judging → awards. No per-segment times published.
- Prizes: US$6,000 cash total, Google AI Pro subscriptions, merch.
- **Not published:** judging criteria, rules, submission format. Ask at check-in.

Source: [event page](https://createwith.com/event/singapore-justbuildlah-with-gemini-4-for-everyone-dec-2026).
