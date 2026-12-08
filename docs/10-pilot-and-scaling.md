# Pilot, partners and scaling

Written 8 Dec 2026 for the rubric's Feasibility & Future Potential line (15%). Nothing here is agreed with any organisation yet. Each source is marked **[read]** (we opened the page) or **[unverified]** (seen only in a search summary or a secondary write-up). Check the unverified ones before they go on a slide.

## The short version

- **Someone has built close to this before.** LetterKey, a GovTech Build for Good 2025 team, piloted a letter explainer with the People's Association and Fei Yue. Judges may know it, so the pitch has to say how Letterpal differs.
- **LetterKey's own pilot points at our gap.** An Active Ageing Centre manager told them follow-up actions are the slowest part of helping with letters. Letterpal's dated tasks and family helper are built for exactly that step.
- **The best route in is an Active Ageing Centre (AAC) or a community centre**, with a shadow-mode pilot: staff help seniors as usual, Letterpal runs on the side, and nobody sees its answers until it has been graded.
- **No Kubernetes.** Cloud Run already scales containers. What blocks scaling is three in-memory parts of the app and the Gemini quota, not the platform.

## What already exists

| Product | What it does | Evidence | How Letterpal differs |
|---|---|---|---|
| **LetterKey** (Build for Good 2025) | Kiosk and WhatsApp bot. Scans a letter, gives a short summary and audio in English, Mandarin, Malay, Tamil, Hokkien and Cantonese. | Pilots at Bukit Panjang CC (People's Association) and Senja Fei Yue AAC: 150 users, 300+ documents, 13 document types, 25% WhatsApp retention. Seniors preferred mobile over the kiosk. Their next step is "agentic" follow-up help and working with IMDA Digital Ambassadors. Page dated 26 Aug 2025; letterkey.sg still answers. **[read]** [build.gov.sg/bfg25-accelerator/letterkey](https://www.build.gov.sg/bfg25-accelerator/letterkey/) | Dated tasks shared with a family helper; scam signs checked in code, not only by the model; every fact checked against an independent OCR read; no photos stored. LetterKey has dialects, which we don't. |
| **HelpMeRead** (GovTech, 2025), **ReadLiao** (hack.gov.sg, 2024) | Letter summarisers and translators. | No published pilot results found. **[unverified]** | Same differences as above. |
| **ScamShield** (OGP, SPF, NCPC) | Blocks scam calls, flags SMS, report bot. | **[unverified]** | A complement. Letterpal sends scam cases to the 1799 helpline rather than competing. |

**Recommendation:** email LetterKey (hello@letterkey.sg) before the pitch is final, and ask what they learned. Collaboration is worth more than an awkward question from a judge. That's a message for Yu to send; nothing has been sent.

## Who could help

| Who | Why they fit | Route in | Source |
|---|---|---|---|
| **Fei Yue Community Services** (Senja Fei Yue AAC) | Already hosted a letter-reading pilot; 7 in 10 seniors there need help with letters and follow-ups, per LetterKey. | The AAC centre manager. | **[read]** LetterKey page |
| **People's Association** (community centres) | Hosted LetterKey's kiosk at Bukit Panjang CC. | A CC management committee, or PA's active-ageing arm. | **[read]** LetterKey page |
| **IMDA SG Digital Office** (Digital Ambassadors, Seniors Go Digital) | Ambassadors already teach seniors Singpass, e-services and online safety at SG Digital community hubs. | Ask SDO to let ambassadors try it with seniors. LetterKey names the same route. | **[unverified]** [imda.gov.sg Seniors Go Digital](https://imda.gov.sg/for-community/Seniors-Go-Digital) |
| **AIC / Silver Generation Office** | Outreach to seniors 60+; refers them to AACs. | Through an AAC operator, not directly. | **[unverified]** [aic.sg SGO](https://www.aic.sg/about-us/silver-generation-office) |
| **ServiceSG centres** (Public Service Division) | Help people with government transactions; about 70% of those served are 55+ (a 2024 interview). | PSD. Fit is plausible, not confirmed. | **[unverified]** [psd.gov.sg/servicesg](https://psd.gov.sg/servicesg) |
| **Lions Befrienders** | Launched an AI voice check-in assistant (NaNA) on 30 Apr 2026, so it adopts AI tools. | Their programmes team. | **[unverified, read by the researcher]** [MDDI speech](https://www.mddi.gov.sg/newsroom/remarks-by-mos-rahayu-mahzam-at-the-launch-of-lions-befrienders--new-neighbourhood-assistant-for-nurturing-ageing--nana--ai-initiative/) |
| **TOUCH, AWWA** | Run digital programmes for seniors at their centres. | Their AAC or digital-wellness teams. | **[unverified]** |
| **CSA, SG Cyber Safe Seniors** | Scam awareness for seniors; a channel for the scam side. | CSA outreach. | **[unverified]** [csa.gov.sg](https://www.csa.gov.sg/our-programmes/cybersecurity-outreach/sg-cyber-safe-seniors/) |

**Recommendation:** start with one Fei Yue or other AAC (where the need is highest and the follow-up gap was named), and IMDA Digital Ambassadors second.

## Money for a pilot

| Route | Amount | Fits a student team? | Source |
|---|---|---|---|
| **GovTech Build for Good Accelerator** | Up to S$20,000, plus mentoring and "support to connect with partners or run pilot trials". 8 weeks. | New teams with an MVP and some real users can apply. Non-commercial, public-benefit solutions only. The 2025 round is closed; no 2026 or 2027 call found. Join the Telegram community for the next one. | **[read]** [build.gov.sg/build-for-good-accelerator](https://www.build.gov.sg/build-for-good-accelerator/). Team size, student eligibility and the "100 users" goal come from the FAQ **[unverified]**. |
| **SIT CFAM Community Leadership and Social Innovation Grant** | S$5,000–15,000 | Most likely fit for SIT students; ask CLASIC. | **[unverified]** [singaporetech.edu.sg/innovate/clasic](https://www.singaporetech.edu.sg/innovate/clasic) |
| **NCSS Tech-and-GO / Transformation Sustainability Scheme** | Up to 80% co-funding | Social service agencies only. A partner AAC could apply for a pilot. | **[unverified]** [ncss.gov.sg](https://www.ncss.gov.sg/our-initiatives/tech-and-go) |
| **Our Singapore Fund** (MCCY) | Varies | Groups of individuals can apply; not seniors-specific. | **[unverified]** |

Tote Board direct funding (over S$50,000, apply 6+ months ahead) is too big for now.

## The pilot: shadow mode first

Shadow mode is what clinical AI calls a **silent trial**: the model runs on real cases while the people doing the work are blinded to its output, so it can't influence them. It's meant to show safety and feasibility before anyone relies on it. One published example (an infant kidney model at SickKids, Toronto) found that the model's score fell from 0.90 to 0.50 in the silent trial, because the live data arrived in a different format. After fixing that, it held at 0.85–0.91 across two more silent-trial sets. The lesson for us: shadow mode catches pipeline problems, not only model mistakes. **[read]** Kwong et al., 2022, *The silent trial: the bridge between bench-to-bedside clinical AI applications*, Frontiers in Digital Health 4:929508, [doi:10.3389/fdgth.2022.929508](https://doi.org/10.3389/fdgth.2022.929508).

Two more examples the researcher found, both to verify before citing: DEPLOYR (Corbin et al., 2023, arXiv:2303.06269), where 12 models ran silently for about 5 weeks and all scored lower live than on past data; and PEACH (Ke et al., 2024, arXiv:2412.18096), a surgery chatbot whose silent deployment reached 96.7% accuracy on 240 cases, with clinicians agreeing with each other at kappa 0.61–0.78. No published rule says when to move from shadow to live; teams set their own thresholds.

The stages below are our proposal, not a standard.

| Stage | Who sees Letterpal's answer | Length (suggested) | Moves on when |
|---|---|---|---|
| **0. Dry run** | The team only, on synthetic letters and letters staff volunteer. | 1 week | The pipeline works on the centre's phones, Wi-Fi and letter types. |
| **1. Shadow** | Nobody during the session. A staff member or volunteer helps the senior as usual. Afterwards a reviewer grades Letterpal's answer against what the helper said. | 4–6 weeks, or 100–200 letters | At least 95% of facts match the helper (amount, date, what to do), **zero** harmful errors in the last 50 letters, and every scam the helper spotted was flagged. |
| **2. Assisted** | The helper sees it first and checks every answer before the senior does. | 2–4 weeks | The helper corrects fewer than 1 in 20 answers, and helpers say it saves them time. |
| **3. Limited live** | The senior, for the letter types that passed, with a helper on call and a way to report a problem. | Ongoing | Reviewed monthly. |

**What to log for each letter (no personal data):** session id, date, letter type, language; Letterpal's facts vs the helper's (match, partial, mismatch); scam flag, Letterpal vs helper; the OCR cross-check result; error type and harm grade (none, minor, could mislead, could cause loss); seconds to answer. Never the photo, never the letter's text. Letterpal already masks NRIC numbers and stores no photos, so the app's own data fits this.

**Consent:** spoken and written, in the senior's language. It says what the tool does, that this is a test, that a person helps them either way, what is kept and what isn't, and that saying no changes nothing about their help.

**When an answer is wrong:** the helper's answer always wins. Log it the same day and grade the harm. Any harmful miss on a scam pauses the stage until it's fixed and re-run. This follows the incident-reporting dimension of IMDA's framework (below).

**What the app would need for shadow mode (not built):** a pilot setting that saves the answer for grading without showing it, and a grading sheet for the reviewer. About a day of work, expected. Needs a mockup and Yu's yes first.

## Rules that apply

| Rule | What it means for the pilot | Source |
|---|---|---|
| **PDPA** and PDPC's **Advisory Guidelines on Use of Personal Data in Generative AI** | Covers collecting and using personal data with generative AI, who is responsible at each stage, and handling people's requests about their data. Read with the 2024 guidelines on AI recommendation systems and the key-concepts guidelines. We haven't read the full text; its date and detailed obligations are to verify. | **[read, summary page only]** [pdpc.gov.sg](https://www.pdpc.gov.sg/organisations/regulations-decisions/regulatory-guidance/advisory-guidelines-on-use-of-personal-data-in-generative-ai) |
| **IMDA Model AI Governance Framework for Generative AI** (2024) | Voluntary. Nine dimensions, including accountability, testing and incident reporting. The pilot's logging and pause rule map to these. | **[unverified]** [imda.gov.sg](https://www.imda.gov.sg/assets/88802b93-a04e-4a03-818b-3788226ad584.pdf) (draft annex) |
| **University ethics review** | Seniors count as potentially vulnerable. SIT's IRB covers human biomedical research; its rules for non-biomedical work weren't readable. NUS requires review of all student research with people. Ask SIT's IRB before Stage 1. | **[unverified]** [SIT IRB](https://singaporetech.edu.sg/research/institutional-review-board) |
| **The partner's own data rules** | The AAC or agency will have a data protection officer and its own terms. Their rules decide where data may go. | To ask |

## Scaling the tech: do we need Kubernetes?

**No.** Letterpal is one stateless web service, a managed database (Firestore) and calls to Gemini and Cloud Vision. Cloud Run already runs it as a container, adds copies under load, and scales to zero when idle. Kubernetes (GKE) would add nodes, YAML and upgrades to look after, for things we don't need: long-running workers, GPUs, many services talking to each other. It earns its keep only if we host our own model on GPUs, or a partner requires on-premises or multi-cloud hosting.

**What actually stops it scaling today** (checked in the code):

1. **`--max-instances 1`** in `scripts/deploy.sh`. It's there because of point 2.
2. **The daily spend caps count in memory** (`app/main.py`). With two copies, each would count on its own and the caps would double. They need to move to Firestore (about one extra read and write per paid call, expected) or to Memorystore (Redis), which costs a fixed monthly fee.
3. **Join-code tries and the voice cache are per copy** (`TryLimit`, `AudioStore`). That's acceptable: the senior's yes is the real guard, and a missing voice clip is made again.
4. **The Gemini and Vision quotas**, not the server, set the ceiling. A pilot needs a quota raise long before it needs more machines.

**Options for a bigger rollout:**

| Option | Gains | Costs | When |
|---|---|---|---|
| **A. Stay on Cloud Run, move counters to Firestore, raise max instances** (recommended) | Same code and deploy; handles thousands of seniors; still scales to zero. | Small code change and tests; about one more Firestore read and write per paid call. | Before any pilot with more than one centre. |
| **B. Gemini through Vertex AI in asia-southeast1** | Data stays in Singapore; enterprise terms on data use; regional quotas. | A different client setup; check that the models we use are offered there. | When a government or healthcare partner asks where the data goes. |
| **C. Host in the government's commercial cloud (GCC)** | The route if an agency adopts it as its own service. | Their security review, their tenancy; months, not weeks. | Only after a successful pilot. **[unverified: GCC 2.0 requirements]** |
| **D. Kubernetes (GKE)** | Full control. | Most work to run; nothing we need. | Not planned. |

**Cost at 1,000 seniors (expected, not measured at scale):** at 4 letters a senior a month and about US$0.03 a letter to read, explain and speak (worked out from token counts at list prices on 5 Dec 2026, see README), that's about US$120 a month for the AI. Questions (about 1 US cent each) and Cloud Vision come on top. Cloud Run and Firestore at this size should stay under US$20 a month.

## Next steps

1. **Pitch:** one feasibility slide: LetterKey and how we differ, the AAC shadow pilot, cost per 1,000 seniors, option A.
2. **Yu to send:** an email to LetterKey; a question to SIT's IRB and to CLASIC about the CFAM grant; join the Build for Good Telegram.
3. **After HackRift:** approach one AAC with the stage table above. Build the shadow-mode setting and move the spend counters to Firestore only once a partner says yes.
