# Market Analysis

_As of 5 Dec 2026. Existing solutions and what we can claim updated 8 Dec 2026, after finding LetterKey._

## Executive summary

Singapore's support system works when claiming is simple and breaks down when it involves paperwork. Letter-to-Action turns any official letter into plain-language, tracked actions for seniors and the family members who help them.

- **21.4%** of citizens are 65 or older in 2026; Singapore is now a super-aged society ([population.gov.sg](https://www.population.gov.sg/our-population/population-trends/longevity/)).
- **About 87,000** seniors 65+ lived alone in 2024, with no one at home to read their mail ([MOH](https://www.moh.gov.sg/newsroom/data-on-seniors-aged-65-and-above-living-alone-and-plans-for-new-initiatives-to-prevent-unattended-deaths/)).
- **97.7%** of households claim CDC Vouchers, which need only an SMS link, but **about 4 in 5** eligible older Singaporeans do not apply for means-tested ComCare aid ([MCCY](https://www.mccy.gov.sg/about-us/news-and-resources/sg60-vouchers-utilisation-and-outreach-measures-/); [SMU](https://research.smu.edu.sg/news/2026/feb/four-five-older-singaporeans-not-taking-public-aid-despite-qualifying)).
- **40%** of older adults with no plans to make a Lasting Power of Attorney say the process is too complex or time-consuming, and **45%** of online applicants needed help ([SMU ROSA](https://rosa.smu.edu.sg/sites/rosa.smu.edu.sg/files/Briefs/May26/Patterns%20in%20awareness%20and%20uptake%20of%20the%20LPA%20among%20older%20adults%20in%20Singapore.pdf)).
- **$242.9M** was lost to government-impersonation scams in 2025, and 34% of victims were 65 or older ([SPF](https://www.police.gov.sg/-/media/SPF/Advisories/Scams/Annual-Scam-and-Cybercrime-Brief-2025.pdf)).

**The gap:** chat.gov.sg explains schemes in general but will not read personal letters, check eligibility or help submit anything. Reading a letter for a senior has already been piloted in Singapore: LetterKey (GovTech Build for Good 2025) reached 150 seniors at a community centre and an Active Ageing Centre. Its own pilot found the slowest part is what comes after understanding: the follow-up actions. That step, shared with the family member who helps, is where Letterpal is different ([build.gov.sg](https://www.build.gov.sg/bfg25-accelerator/letterkey/)).

## The problem Letter-to-Action solves

1. **Read.** It accepts a photo of a paper letter or a screenshot of an SMS or email, from HDB, CPF, IRAS, a hospital, a town council or ComCare. It pulls out the sender, the amount, the deadline and the required action.
2. **Explain.** It explains the letter in plain words, by voice, in English, Mandarin, Malay, Tamil or a dialect.
3. **Check.** It flags signs that the message may be a scam and links to the agency's official page.
4. **Act.** It adds the tasks to a family list with reminders, and suggests support schemes that may apply, each with its official link.
5. **Approve.** With a family member's approval it can pre-fill a form, but a person always presses submit.

The government's own AI assistant covers general questions about schemes. It does not read a household's own letters, check eligibility or help submit anything. Steps 1, 4 and 5 are that gap.

## Who is affected in Singapore

| Group | Size | Why official letters are hard for them | Source |
| --- | --- | --- | --- |
| Residents aged 65+ | 789,600 (June 2025) | Most letters are in formal English; many seniors read best in Mandarin, a dialect, Malay or Tamil | [SingStat](https://www.singstat.gov.sg/find-data/explore-data-themes/population/elderly-youth-and-sex-profile/latest-news-data) |
| Seniors 65+ living alone | About 87,000 (2024) | No one at home to read or explain a letter | [MOH, Oct 2025](https://www.moh.gov.sg/newsroom/data-on-seniors-aged-65-and-above-living-alone-and-plans-for-new-initiatives-to-prevent-unattended-deaths/) |
| Seniors 75+ living alone or only with other seniors | About 40% of this age group (2025); 1 in 4 of them need help with at least one daily activity | Frailty on top of isolation | [MOH, 2026](https://www.moh.gov.sg/newsroom/meeting-the-evolving-care-and-living-needs-of-seniors/) |
| Seniors 60+ who prefer dealing with the Government online | 24%, against 64% of all residents | Most still depend on paper and in-person help | [IMDA Digital Society Report 2023](https://www.imda.gov.sg/assets/df67e0d4-3a1d-4fe1-a438-51ca36ab9b3a.pdf) |
| Older adults (48–79) who are also caregivers | 1 in 7 | They handle a parent's or spouse's paperwork on top of their own | [SMU ROSA, Apr 2025](https://news.smu.edu.sg/news/2025/04/09/smu-report-nearly-14-older-adults-are-caregivers-over-half-aged-60-and-above) |
| Full-time-employed caregivers giving 20+ hours of care a week | About 6 in 10 (2025) | Little spare time to chase deadlines and forms | [MOM, May 2026](https://www.mom.gov.sg/newsroom/parliament-questions-and-replies/2026/0506-written-answer-to-pq-on-employed-caregivers-who-provide-substantial-informal-care) |

Seniors' digital skills are rising but still uneven. 78% of seniors 60+ paid online and 67% used the Singpass app in 2022, yet only 44% felt at least moderately confident spotting scams on messaging apps ([IMDA](https://www.imda.gov.sg/assets/df67e0d4-3a1d-4fe1-a438-51ca36ab9b3a.pdf)). So a phone camera and a voice reply suit them better than a portal.

## Evidence of need

When a scheme is simple and universal, almost everyone claims it. When it involves paperwork, take-up falls sharply, and it falls furthest for the least educated and the poorest.

| Finding | Number | What it shows | Source |
| --- | --- | --- | --- |
| CDC Vouchers, claimed by SMS link with no means test | 97.7% average claim rate across 7 tranches (2021–2025) | A simple process reaches almost everyone | [MCCY, Mar 2026](https://www.mccy.gov.sg/about-us/news-and-resources/sg60-vouchers-utilisation-and-outreach-measures-/) |
| ComCare Long-Term Assistance, means-tested | About 4 in 5 eligible older Singaporeans do not apply; an estimated 18,000 qualifying households go without, against 4,078 served in FY2020 | Aid that needs an application goes unclaimed | [SMU, Feb 2026](https://research.smu.edu.sg/news/2026/feb/four-five-older-singaporeans-not-taking-public-aid-despite-qualifying) |
| Lasting Power of Attorney (LPA), adults 49–80 | 69% are aware of it but only 31% have one. 40% of those with no plans to make one say the process is too complex or time-consuming. 45% of online applicants needed help | Knowing a scheme exists is not the barrier; the paperwork is | [SMU ROSA, May 2026](https://rosa.smu.edu.sg/sites/rosa.smu.edu.sg/files/Briefs/May26/Patterns%20in%20awareness%20and%20uptake%20of%20the%20LPA%20among%20older%20adults%20in%20Singapore.pdf) |
| LPA uptake by education level | 39.8% (university) vs 20.6% (no formal or primary education) | The gap is widest where reading and digital skills are lowest | [SMU ROSA, May 2026](https://rosa.smu.edu.sg/sites/rosa.smu.edu.sg/files/Briefs/May26/Patterns%20in%20awareness%20and%20uptake%20of%20the%20LPA%20among%20older%20adults%20in%20Singapore.pdf) |
| Global non-take-up | About 34% of eligible French households miss the minimum-income benefit each quarter; about 20% of eligible US families miss the EITC tax credit | The OECD blames complex entitlement rules, information gaps and cumbersome procedures | [OECD, 2024](https://www.oecd.org/en/publications/modernising-access-to-social-protection_af31746d-en/full-report/component-4.html) |
| Government-official impersonation scams | 3,363 cases in 2025 (+123.6%), $242.9M lost, $72,229 average loss; 34% of victims were 65+ | Seniors struggle to tell a real official message from a fake one | [SPF Annual Scam Brief 2025](https://www.police.gov.sg/-/media/SPF/Advisories/Scams/Annual-Scam-and-Cybercrime-Brief-2025.pdf) |

**Two caveats to state honestly in the pitch:**

- The ComCare study names stigma, not paperwork, as the main reason people don't apply. Private help at home may lower that barrier, but this is our hypothesis, not a finding.
- Most impersonation scams arrive by phone call or WhatsApp, not by post. An "Is this real?" check is a supporting feature, not the core pitch.

Official notices are also moving off paper. Since May 2025 the CDCs no longer post notification letters for CDC Vouchers; they rely on SMS, ads and community posters instead ([MCCY, Oct 2025](https://www.mccy.gov.sg/about-us/news-and-resources/notification-letters-for-may-2025-tranche-of-cdc-vouchers-scheme/)). Letter-to-Action should therefore accept SMS and email screenshots as well as photos of paper letters.

## Existing solutions and the gap

| Solution | What it does | What it leaves undone |
| --- | --- | --- |
| [chat.gov.sg](https://www.misslobang.com/article/chat-gov-sg-singapore-government-ai-chatbot-2026) (ServiceSG + GovTech, public beta since Jul 2026) | Free AI answers about schemes in 4 languages, with official source links, no login | Won't check eligibility, make decisions or submit anything; asks users not to type personal details; can't read a personal letter |
| [LifeSG](https://www.tech.gov.sg/products-and-services/for-citizens/digital-services/lifesg/) (GovTech) | 100+ services, benefits view, inbox for messages from 400 agencies; 1.5M+ users | Covers only digital government messages; doesn't read paper letters, bills, hospital or private-sector notices |
| [ServiceSG Centres](https://psd.gov.sg/servicesg) | Officers help with close to 600 government services; walk-in | 10 centres, mostly Mon–Sat 9am–6pm; needs travel, which is hard for frail seniors |
| [SG Digital Community Hubs](https://www.mddi.gov.sg/newsroom/digital-first-but-not-digital-only/) | Digital Ambassadors teach seniors digital skills at 37 hubs and 200 roving counters | Teaches skills; doesn't handle a specific letter at home when it arrives |
| [Dutiful](https://devpost.com/software/dutiful) (US, iOS, Sep 2026) | Photo of a letter → plain summary, due date, reminders, filing per family member; built on Gemini | US-focused; no Singapore agencies, schemes or dialects; its own user research found caregivers had already built workarounds |
| [xPlainly](https://play.google.com/store/apps/details?id=app.xplainly) (Germany) | Explains German official letters in 26 languages; EU data storage | Germany only |
| [LetterKey](https://www.build.gov.sg/bfg25-accelerator/letterkey/) (GovTech Build for Good 2025; [letterkey.sg](https://letterkey.sg/)) | Kiosk and WhatsApp bot: scan a letter, get a short summary and audio in English, Mandarin, Malay, Tamil, Hokkien and Cantonese. Pilots at Bukit Panjang CC (People's Association) and Senja Fei Yue AAC: 150 users, 300+ documents, 13 document types, 25% WhatsApp retention | Stops at understanding. Its AAC partner said follow-up actions take staff the most time, and its roadmap names that as the next step. No shared task list for a family helper, and no published check of its answers against the letter (read 8 Dec; page dated 26 Aug 2025) |
| HelpMeRead (GovTech, 2025), ReadLiao (hack.gov.sg, 2024) | Letter summarisers and translators built at government hackathons | No published pilot results found (search summaries only, not opened) |
| [ScamShield](https://www.scamshield.gov.sg/) (OGP, SPF, NCPC) | Blocks scam calls, flags scam SMS, report bot | Doesn't read letters or bills. A partner, not a rival: Letterpal sends scam cases to its 1799 helpline |

**What we can uniquely claim** (updated 8 Dec; the 5 Dec list claimed "built for Singapore" with dialects and form filling, but LetterKey is also built for Singapore and has dialects, and Letterpal does neither dialects nor form filling):

1. **From understanding to done.** Each letter becomes dated tasks, shared with the family member who helps. This is the follow-up step LetterKey's AAC partner called the most time-consuming.
2. **Every fact is checked against the letter.** An independent OCR read (Cloud Vision) has to contain each amount, date and reference the model reports; anything that can't be traced is marked "check".
3. **Scam signs are checked in code, not only by the model.** Links, numbers and requests in the letter's text can overrule a calm model, and a scam gets one instruction: call ScamShield on 1799.
4. **Nothing to install, nothing kept.** It opens in the phone's browser with no account, and photos are read once and never saved.

**Not ours to claim:** being the first letter reader for Singapore seniors (LetterKey piloted one in 2025), dialects (LetterKey has Hokkien and Cantonese; Letterpal has English, Chinese, Malay and Tamil), or filling in forms (not built).

Two lessons from Dutiful's research to plan for: reminders mattered more than translation to most people interviewed, and whether people will pay is unproven. Lead the demo with deadlines and actions, not translation.

## Market sizing

| Layer | Count | Unit | Source |
| --- | --- | --- | --- |
| Market: all resident households | 1,487,100 | households (2025) | [SingStat](https://www.singstat.gov.sg/find-data/explore-data-themes/households/resident-households/latest-news-data) |
| Core segment: residents aged 65+ | 789,600 | people (June 2025) | [SingStat](https://www.singstat.gov.sg/find-data/explore-data-themes/population/elderly-youth-and-sex-profile/latest-news-data) |
| First customers: seniors 65+ living alone | 87,000 | people (2024) | [MOH](https://www.moh.gov.sg/newsroom/data-on-seniors-aged-65-and-above-living-alone-and-plans-for-new-initiatives-to-prevent-unattended-deaths/) |
| Year-1 target: 1% of 65+ | 7,900 | people | Team assumption, not a forecast |

**Cost to run** (measured 5 Dec from real token counts on the 3 demo letters, at list prices). Reading a letter with Gemini 4 Hydrogen ($1.50 / $7.50 per million tokens, thinking counted as output) costs about $0.010; explaining it about $0.010; speaking the explanation with Gemini 3.8 Flash TTS (about 830 audio tokens at $9 per million) about $0.008. That is about **US$0.03 per letter**, plus about $0.01 per spoken question, or roughly $0.30 a month for a household that gets 10 letters. (The first estimate, US$0.04 with Neon planning, is replaced: planning moved to Hydrogen.)

**Who pays (hypothesis).** The app is free for seniors and families. It is paid for by the organisations that already help them: Active Ageing Centres, social service agencies and hospital medical social workers, who use it as a caseworker tool. Charging families directly is unproven; Dutiful's founder lists willingness to pay as still untested.

**Global backdrop** (vendor estimates that differ widely between firms; context only):

- Intelligent document processing: US$2.69B (2025) to US$7.18B (2031). Asia-Pacific is the fastest-growing region at 19.75% a year ([Mordor Intelligence](https://www.mordorintelligence.com/industry-reports/intelligent-document-processing-market)).
- Elderly care apps: US$6.84B (2025) to US$19.51B (2033), 14.0% a year ([SkyQuest via GII](https://www.giiresearch.com/report/sky2003796-elderly-care-apps-market-size-share-growth.html)).

## Risks and responsible AI

| Risk | Why it matters | Control in the design |
| --- | --- | --- |
| Wrong amount or deadline | A missed payment or appeal costs money | Show the original text next to each extracted field; flag low-confidence fields for a person to check |
| Wrong scheme advice | An app cannot decide eligibility; chat.gov.sg deliberately does not | Say "may apply" and link to the official page; never state that someone is eligible |
| Personal data (NRIC, bank details, medical details) | These letters carry sensitive data covered by the PDPA | Mask NRIC and account numbers before storing; keep data in asia-southeast1; store only with consent and offer delete-all |
| Agent submits the wrong thing | A form submitted in error is hard to undo | Computer Use only pre-fills; a person reviews and presses submit |
| Scam letters and prompt injection | A fake letter could carry hidden instructions to the AI | Turn on Gemini's prompt-injection screenshot scanning; never follow instructions found inside a letter; check numbers and links against official .gov.sg sources |
| Over-reliance | Seniors may stop asking family or officers | Every task has an "Ask a person" route to the caregiver, an Active Ageing Centre or a ServiceSG Centre |

The OECD makes the same point about public services: data and AI can widen access, but only with guardrails on privacy, bias and exclusion ([OECD, 2024](https://www.oecd.org/en/publications/modernising-access-to-social-protection_af31746d-en.html)).

## Sources

**Government and official data**

- [Longevity trends, 2026 — NPTD](https://www.population.gov.sg/our-population/population-trends/longevity/)
- [Elderly, youth and sex profile, 2025 — SingStat](https://www.singstat.gov.sg/find-data/explore-data-themes/population/elderly-youth-and-sex-profile/latest-news-data)
- [Resident households, 2025 — SingStat](https://www.singstat.gov.sg/find-data/explore-data-themes/households/resident-households/latest-news-data)
- [Seniors aged 65+ living alone, PQ reply, Oct 2025 — MOH](https://www.moh.gov.sg/newsroom/data-on-seniors-aged-65-and-above-living-alone-and-plans-for-new-initiatives-to-prevent-unattended-deaths/)
- [Meeting the evolving care and living needs of seniors, 2026 — MOH](https://www.moh.gov.sg/newsroom/meeting-the-evolving-care-and-living-needs-of-seniors/)
- [Singapore Digital Society Report 2023 — IMDA](https://www.imda.gov.sg/assets/df67e0d4-3a1d-4fe1-a438-51ca36ab9b3a.pdf)
- [Employed caregivers, PQ reply, May 2026 — MOM](https://www.mom.gov.sg/newsroom/parliament-questions-and-replies/2026/0506-written-answer-to-pq-on-employed-caregivers-who-provide-substantial-informal-care)
- [SG60 Vouchers utilisation and outreach, Mar 2026 — MCCY](https://www.mccy.gov.sg/about-us/news-and-resources/sg60-vouchers-utilisation-and-outreach-measures-/)
- [Notification letters for CDC Vouchers, Oct 2025 — MCCY](https://www.mccy.gov.sg/about-us/news-and-resources/notification-letters-for-may-2025-tranche-of-cdc-vouchers-scheme/)
- [Annual Scam and Cybercrime Brief 2025 — SPF](https://www.police.gov.sg/-/media/SPF/Advisories/Scams/Annual-Scam-and-Cybercrime-Brief-2025.pdf)
- [ServiceSG Centres — PSD](https://psd.gov.sg/servicesg)
- [Digital first, but not digital only — MDDI](https://www.mddi.gov.sg/newsroom/digital-first-but-not-digital-only/)
- [LifeSG — GovTech](https://www.tech.gov.sg/products-and-services/for-citizens/digital-services/lifesg/)

**Research**

- [Four in five older Singaporeans not taking up public aid despite qualifying, Feb 2026 — SMU](https://research.smu.edu.sg/news/2026/feb/four-five-older-singaporeans-not-taking-public-aid-despite-qualifying)
- [Patterns in awareness and uptake of the LPA, May 2026 — SMU ROSA](https://rosa.smu.edu.sg/sites/rosa.smu.edu.sg/files/Briefs/May26/Patterns%20in%20awareness%20and%20uptake%20of%20the%20LPA%20among%20older%20adults%20in%20Singapore.pdf)
- [1 in 7 older adults are caregivers, Apr 2025 — SMU ROSA](https://news.smu.edu.sg/news/2025/04/09/smu-report-nearly-14-older-adults-are-caregivers-over-half-aged-60-and-above)
- [Modernising Access to Social Protection, 2024 — OECD](https://www.oecd.org/en/publications/modernising-access-to-social-protection_af31746d-en/full-report/component-4.html)

**Market and competitors**

- [chat.gov.sg explainer, Aug 2026 — MissLobang](https://www.misslobang.com/article/chat-gov-sg-singapore-government-ai-chatbot-2026)
- [Dutiful — Devpost](https://devpost.com/software/dutiful)
- [xPlainly — Google Play](https://play.google.com/store/apps/details?id=app.xplainly)
- [LetterKey, Build for Good 2025 Accelerator, Aug 2025 — GovTech](https://www.build.gov.sg/bfg25-accelerator/letterkey/)
- [Intelligent Document Processing Market — Mordor Intelligence](https://www.mordorintelligence.com/industry-reports/intelligent-document-processing-market)
- [Elderly Care Apps Market — SkyQuest via GII](https://www.giiresearch.com/report/sky2003796-elderly-care-apps-market-size-share-growth.html)
- Gemini 4 prices: [emergent.sh](https://emergent.sh/news/gemini-4-neon-release-date), [Root-Nation](https://root-nation.com/en/news-en/it-news-en/en-google-launches-gemini-4-neon-with-carbon-quality-at-flash-speeds/)
