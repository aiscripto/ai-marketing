# AI Marketing Suite: lead-generation demo plan

> **Target viewer (assumed):** owners and marketing leads at US small and mid-size businesses (home services, dental, restaurants, real estate, legal, fitness, veterinary, e-commerce) and the agencies that serve them. If your ideal client is different (for example, agencies only, or enterprise teams), the hook, use cases, and CTA are the parts to change. All of them live in `narration/scenes.json` and `studio/card.html`.

---

## Step 1: Understand the project

### What it does
AI Marketing Suite (by AIScripto) turns a website address into a complete marketing picture. Five AI specialists review a business's website in parallel, score it out of 100 across six weighted categories, compare it with named competitors, and produce a prioritized action plan. The same workspace then generates the marketing to act on that plan: social calendars, email sequences, ad drafts, landing-page reviews, launch plans, proposals, and client-ready reports.

### Who it's for
- **Small and mid-size business owners** who know their website "isn't working" but can't say why.
- **Marketing agencies and freelancers** who need fast, repeatable, client-ready audits and deliverables across many clients.
- **In-house marketing teams** that want one place for evidence, plans, and content.

### The problem it solves
Most local businesses lose customers on their website without knowing it: no tap-to-call button on mobile, vague headlines, no location pages, competitors with better offers. A traditional marketing audit takes weeks and costs thousands. This product gives a clear score, the exact fixes in priority order, and the content to execute them, in minutes.

### Tech stack (for the team, not the video)
React 18 + TypeScript + Vite + Tailwind front end; Express + Prisma + PostgreSQL API; Redis/BullMQ job queue with live Server-Sent Events; a Python worker for crawling, competitor scanning, PDF extraction, and PDF reports; OpenAI or Anthropic as the AI provider (keys encrypted per workspace). Docker Compose for local and production.

### Features and user flows, ranked by business value to a client

| Rank | Feature | Client value | Route |
|---:|---|---|---|
| 1 | **Five-agent website audit** with a weighted 0–100 score (content 25%, conversion 20%, SEO 20%, competitive 15%, brand 10%, growth 10%) | Shows exactly why the website isn't producing leads | `/app/audit` → `/app/executions/:id` → `/app/audit/results/:taskId` |
| 2 | **Prioritized recommendations and roadmap** | Knows what to fix first; turns analysis into action | Audit results page |
| 3 | **Client-ready reports** (Markdown, PDF, JSON, CSV; compare reports over time) | Share with a boss or client; prove progress | `/app/reports`, `/app/reports/:id` |
| 4 | **Local SEO intelligence** | Find the searches customers actually type, plus quick wins | `/app/tools/seo` |
| 5 | **Competitor intelligence** | See where competitors are winning and where you can beat them | `/app/tools/competitors` |
| 6 | **30-day social content calendar** (editable, per platform) | A month of posts without writing them | `/app/content`, `/app/tools/social` |
| 7 | **Email sequences** (welcome, nurture, launch) | Turn one-time buyers into repeat customers | `/app/tools/emails` |
| 8 | **Ad campaign drafts** (Google, Meta, LinkedIn) | Ready-to-launch ad copy, audiences, keywords | `/app/tools/ads` |
| 9 | **Landing page CRO and sales funnel analysis** | More conversions from the same traffic | `/app/tools/landing`, `/app/tools/funnel` |
| 10 | **Client proposals** | Agencies close deals faster | `/app/tools/proposal` |
| 11 | **Multi-project, multi-workspace agency management with team roles** | One login for every client; safe team access | `/app/projects`, `/app/team` |
| 12 | **Brand intelligence, launch plans, quick audit, marketing copy** | Consistent voice; faster launches | `/app/tools/*` |
| 13 | **Live agent log, execution history, inbox notifications** | Trust and transparency; nothing is a black box | `/app/executions`, `/app/inbox` |
| 14 | **AI agent configuration and provider integrations** | Control and data privacy (admin only) | `/app/agents`, `/app/integrations` |

---

## Step 2: Demo plan (3:06 final cut)

Structure: **Hook → Solution intro → Feature walkthrough (one scene per feature) → Use cases → Results/benefits → Call to action.** Timestamps are from the rendered video.

| # | Time | Scene | On screen | Click path / action | Voiceover |
|---|---|---|---|---|---|
| 1 | 0:00–0:12 | **Hook** (pain point) | Animated title card: a search bar typing "furnace repair near me", "best dentist in austin"…; then "Your competitor #1 on Google" vs "Your business, page 2"; then "Are they calling? / Or leaving?" | Title card (studio) | Right now, someone in your town is searching for exactly what you sell. The question is, are they finding you, or your competitor? And when they land on your website, are they calling, or leaving? |
| 2 | 0:12–0:26 | **Solution intro** | Logo, "AI Marketing Suite" kinetic title, five agent chips, then "In minutes, ~~not weeks~~." | Title card | Meet AI Marketing Suite, by AIScripto. Five AI marketing specialists that audit your website, size up your competitors, and hand you a clear plan to win more customers. In minutes, not weeks. |
| 3 | 0:26–0:42 | **Command center** | Overview dashboard: stat cards, activity chart, the eight US client projects | Open `/app` → spotlight stats → hover chart → scroll to projects | This is your command center. Every client, every audit, and every report, in one place. This agency runs marketing for eight local businesses across the U.S., from a Denver heating company to an Austin dental practice. |
| 4 | 0:42–0:51 | **Feature 1: Five-agent audit** | Audit form auto-filling website and competitors | Sidebar **Website audit** → choose **Peak Comfort HVAC** → spotlight URL and competitor fields → **Queue five-agent audit** | Let's audit Peak Comfort Heating and Air in Denver. Pick the project, and the website and competitors fill in for you. Then, one click. |
| 5 | 0:51–1:07 | **Feature 1: live** | Five agent cards spinning, live "agent conversation" with warnings (no tap-to-call, duplicate titles), all agents complete with scores, success chime | Zoom on agent cards → scroll to the live log → wait for **Completed** | Now five AI specialists go to work at the same time. They read every page, test the phone buttons and forms on mobile, check what Google sees, and compare your offers with the competition. All of it, live, right in front of you. |
| 6 | 1:07–1:23 | **Feature 2: Clear score** | Score 58/100 zoomed, six category bars, then the #1 critical fix highlighted | **Open audit results** → zoom on score → scroll to recommendations → zoom and spotlight "Add a sticky Call now button…" | A few minutes later, you get one clear score out of one hundred, and exactly where you're losing customers. Like this. Mobile visitors can't tap to call. For a company that lives on emergency calls, that one fix can mean more booked jobs this month. |
| 7 | 1:23–1:30 | **Feature 2: Action plan** | Recommendations table scrolling, Critical → High → Medium | Scroll the table, spotlight it | Every recommendation is ranked by priority, so you always know what to fix first, and what can wait. |
| 8 | 1:30–1:38 | **Feature 3: Reports** | Branded audit report with scorecard and 90-day roadmap; PDF button highlighted | **Open report** → scroll → spotlight **PDF** | Need to share it with your team, or your boss? One click turns it into a polished, branded report, ready to download as a PDF. |
| 9 | 1:38–1:48 | **Feature 4: Local SEO** | Keyword table ("furnace repair denver" 2,400/mo, rank 14), on-page issues, quick wins | Sidebar **Reports & documents** → **Denver Local SEO Opportunity Report** → zoom on keyword table | The local SEO report shows the searches your customers actually type, like furnace repair Denver. Plus the quick wins that move you up in Google. |
| 10 | 1:48–2:00 | **Feature 5: Competitors** | Side-by-side table vs Mile High Air Pros, Front Range Climate, Rocky Ridge Heating; "Where Peak Comfort can win" | Open **Denver HVAC Competitor Intelligence** → zoom table → spotlight the win list | Competitor intelligence lines you up, side by side, against the businesses you're losing to. And it shows you exactly where you can win. |
| 11 | 2:00–2:07 | **Feature 6: Content calendar** | December calendar full of Facebook/Instagram/LinkedIn posts; post editor | Sidebar **Content studio** → click a post → editor | Then it creates the marketing for you. A full month of social media posts, written in your brand voice, and ready to edit. |
| 12 | 2:08–2:14 | **Feature 7: Email campaigns** | "Comfort Club" 5-email nurture sequence, editable | Open the saved email sequence result | Plus email campaigns that turn one-time buyers into loyal, repeat customers. |
| 13 | 2:14–2:24 | **All tools** | 15-workflow catalog: ads, landing pages, launch plans, proposals | Sidebar **AI marketing tools** → scroll | And that's just the start. Fifteen marketing tools, including ad campaigns, landing page reviews, launch plans, and client proposals. |
| 14 | 2:25–2:40 | **Industry use cases** | 8 animated tiles: Dental (Austin, TX), Restaurants (San Diego, CA), Real estate (Scottsdale, AZ), Law (Columbus, OH), Gyms (Charlotte, NC), Vets (Portland, OR), Online stores (Charleston, SC), Home services (Denver, CO) | Title card | It works for almost any local business. Dentists filling their schedules. Restaurants booking more tables. Realtors finding sellers. Law firms winning more cases. And gyms, vet clinics, and online stores growing every month. |
| 15 | 2:41–2:52 | **Results / benefits** | "No more guessing / No more waiting weeks", three checkmarks, "Get back to running your business." | Title card | No more guessing. No more waiting weeks for an expensive audit. You get clear answers, a step-by-step plan, and marketing that's ready to go. So you can get back to running your business. |
| 16 | 2:53–3:06 | **Call to action** | "What's holding your website back?" → "Book your free 15-minute marketing audit call" with pulsing button, perks, www.aiscripto.com | Title card | Want to know what's holding your website back? Book a free fifteen-minute marketing audit call. We'll run your website live, and show you your first three quick wins. Visit AIScripto dot com today. |

### Marketing psychology used
- **Hook in the first 3 seconds:** a pattern-interrupt question tied to loss ("your competitor", "leaving").
- **Pain → curiosity → proof:** the live audit shows the product working instead of claiming it does.
- **Specificity builds belief:** a named (fictional) Denver business, real-looking keywords, a concrete fix.
- **Loss aversion:** "exactly where you're losing customers".
- **Identification:** eight industries and cities, so every viewer sees themselves.
- **Low-friction CTA:** free, 15 minutes, no obligation, with a concrete deliverable (3 quick wins).

### Production upgrades included
- **Energetic music from the first second:** a 124 BPM corporate-tech track generated locally (royalty-free), opening impact hit, sidechain pump; ducked automatically under the voice.
- **Natural American female voice:** Kokoro (open source) blending `af_heart` (warm) and `af_bella` (confident). No credits or API keys.
- **Editing:** gradient wipe transitions, kinetic text, zoom-ins, a visible cursor with click ripples, spotlight rings, feature callouts, burned-in captions plus a separate `.srt`, and click/whoosh/pop/chime/impact sound effects.
