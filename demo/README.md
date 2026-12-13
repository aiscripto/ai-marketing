# Demo video kit: AI Marketing Suite

Everything needed to produce the client-facing lead-generation video: realistic US demo data, an automated 1920x1080 screen recording, a natural local AI voiceover, an energetic music bed, sound effects, captions, and the final mix.

| File | What it is |
|---|---|
| [`DEMO_PLAN.md`](DEMO_PLAN.md) | Product summary, ranked features, and the scene-by-scene script (Steps 1–2) |
| [`LEAD_GEN_KIT.md`](LEAD_GEN_KIT.md) | CTA lines, cold email, LinkedIn messages, titles and thumbnail text (Step 5) |
| `narration/scenes.json` | The single source of truth for scenes, voiceover lines, and on-screen callouts |
| `mock-api/` | Demo server: the built web app plus a fake API full of fictional US data |
| `studio/` | Animated title cards (`card.html`) and the recording overlay (cursor, zoom, callouts, wipes) |
| `scripts/` | `setup.sh`, `make-video.sh`, `voiceover.py`, `music.py`, `record.mjs`, `assemble.py` |
| `remotion/` | Optional Remotion project for editing the title cards and CTA in React |

## Quick start (one command after setup)

Needs Node 20+, Python 3.10+, ffmpeg, and Chromium for Playwright.

```sh
bash demo/scripts/setup.sh        # once: Python venv, Kokoro models (~350 MB), Playwright, app build
bash demo/scripts/make-video.sh   # ~4 minutes: voiceover -> recording -> music -> final mix
```

Output in `demo/output/`:
- `ai-marketing-suite-demo.mp4`: final 1920x1080, 30 fps, H.264, AAC, loudness-normalized to -14 LUFS (YouTube, LinkedIn)
- `ai-marketing-suite-demo.srt`: captions to upload separately (most social viewers watch muted)
- `raw/walkthrough.webm`, `timeline.json`, `voice/`, `audio/`, `mix.wav`: intermediate files

---

## Step 3: Run the project and get the screens demo-ready

### Option A (used for the video): demo mode, no database or AI keys

```sh
VITE_API_URL=/api/v1 npm --prefix web-app/frontend run build
node demo/mock-api/server.mjs          # http://localhost:4173
```

Open `http://localhost:4173/login`, then sign in with any email and password (demo mode accepts anything) or run `localStorage.setItem('auth_token','demo')` in the console and open `/app`.

The mock API serves the same response shapes as the real backend, so the real React app renders unchanged. It also **simulates a live five-agent audit**: starting an audit streams agent progress over SSE for ~15 seconds (set `DEMO_SPEED=2` to go faster) and ends on the scorecard.

### Option B: the real stack

```sh
cp web-app/.env.example web-app/.env     # set JWT_SECRET, ENCRYPTION_KEY, WORKER_API_KEY (openssl rand -hex 32)
cd web-app && docker compose up --build  # http://localhost:5173
```

Add an OpenAI or Anthropic key in **Settings → Integrations** before running workflows. Real audits take 2–4 minutes and cost AI credits; record those scenes separately and speed them up in editing, or use Option A.

### Demo data (all fictional, US market)

Agency workspace **Northstar Marketing Co.** (user Taylor Brooks) running eight client projects:

| Business | City | Industry | Score |
|---|---|---|---:|
| Peak Comfort Heating & Air (hero) | Denver, CO 80216 | Home services · HVAC | 58 |
| Lone Star Smile Dental | Austin, TX 78704 | Dental | 74 |
| Harbor & Vine Bistro | San Diego, CA 92101 | Restaurant | 70 |
| Brightline Realty Group | Scottsdale, AZ 85251 | Real estate | 77 |
| Maple Street Injury Law | Columbus, OH 43215 | Legal | 67 |
| IronPeak Fitness | Charlotte, NC 28202 | Gym | 70 |
| Evergreen Pet Wellness | Portland, OR 97209 | Veterinary | 71 |
| Coastal Threads Boutique | Charleston, SC 29401 | E-commerce | 73 |

Plus 24 competitors, ~90 workflow runs over six months (so charts look alive), 13 reports (audit, local SEO with keyword volumes, competitor matrix, proposal with USD pricing), a 30-day December social calendar, a 5-email nurture sequence, team members, and inbox notifications. Phone numbers use the reserved 555-01xx range, prices are in USD, dates are relative to "today". **No real customer data, credentials, or API keys are used anywhere.** The business names and domains are invented; check them before publishing if you want to be certain none match a real company in your market.

Edit `mock-api/data.mjs` to rename businesses, swap in your own case study, or change scores.

### Screens to avoid or fix before recording

| Screen | Problem | Status |
|---|---|---|
| **Integrations** (`/app/integrations`) | Shows API-key fields and many "unavailable" connectors. Looks unfinished and invites security questions. | Avoided in the video |
| **Ad campaign and proposal results** (`/app/tools/ads/results/…`, `/proposal/…`) | Render as a raw JSON editor. Not client-friendly. | Avoided; fix by rendering structured cards |
| **Content studio month view** | Weekday headers start on Monday but the grid started on Sunday, so every post sat under the wrong day. | **Fixed in this PR** (`weekStartsOn: 1`) |
| **Content studio post chips** | Platform code ran into the title ("FAFurnace…"). | **Fixed in this PR** (badge style) |
| **Breadcrumb on detail pages** | Shows the raw last URL segment, e.g. "Tsk_…" or a UUID. | Demo data uses readable IDs; real fix is a label map in `AppShell.tsx` |
| **Report detail** | "Save name" button wraps onto two lines at 1920 px. | Minor; not fixed |
| **Audit results → Agent outcomes** | Per-agent scores aren't shown, only status. | Minor |
| **Email sequence result** | Labels emails by send day ("Email 1, Email 3…"), which reads like missing emails. | Minor |
| **Any page with no AI key (Option B)** | Workflows fail with a configuration error; a new workspace shows empty states everywhere. | Use Option A or seed data first |
| **Settings, Team** | Show real email addresses from your workspace. | Avoided |

---

## Step 4: Automation details

### 1. Voiceover: Kokoro, local and free
`scripts/voiceover.py` renders each sentence separately with [Kokoro-82M](https://github.com/thewh1teagle/kokoro-onnx) (ONNX, runs on CPU in seconds), joins them with natural breaths, and saves exact sentence timings for captions and for cueing on-screen actions.

```sh
demo/.venv/bin/python demo/scripts/voiceover.py                        # uses the voice in scenes.json
demo/.venv/bin/python demo/scripts/voiceover.py --voice af_bella --speed 1.05
```

The default is a blend, `af_heart:0.7,af_bella:0.3` (warm and confident). Other American female voices: `af_nicole`, `af_sarah`, `af_nova`, `af_sky`. Fix pronunciations with the `say` map in `scenes.json` (for example "AIScripto" is spoken as "A.I. Scripto").

### 2. Screen recording: Playwright
`scripts/record.mjs` opens Chromium at 1920x1080, records video, and walks through every scene. Each scene lasts exactly as long as its narration, and actions are cued to the sentence they illustrate (for example, the zoom on the "tap to call" fix lands on "Like this."). The injected overlay (`studio/overlay.js`) adds a visible cursor with click ripples, smooth eased mouse paths, spotlight rings, smooth zooms, smooth scrolling, gradient wipe transitions, and feature callouts. It writes `output/timeline.json` with scene times and sound-effect cues.

### 3. Music and sound effects
`scripts/music.py` synthesizes an energetic 124 BPM corporate-tech track (four-on-the-floor kick, claps, hats, driving bass, supersaw chords, 16th-note arpeggio, sidechain pump, opening impact) plus whoosh, click, pop, chime, and impact effects. It's all generated from code, so it's royalty-free. To use a licensed track instead:

```sh
MUSIC=~/Downloads/upbeat-corporate.mp3 bash demo/scripts/make-video.sh
```

### 4. Final mix: ffmpeg
`scripts/assemble.py` places each narration clip at its scene start, ducks the music under the voice, adds sound effects, burns in styled captions (and writes an `.srt`), trims the first blank frames, and encodes H.264/AAC normalized to -14 LUFS. The core ffmpeg call is:

```sh
ffmpeg -ss <trim> -i output/raw/walkthrough.webm -i output/mix.wav -map 0:v -map 1:a \
  -vf "fps=30,format=yuv420p,ass=captions.ass" -c:v libx264 -preset slow -crf 18 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -movflags +faststart ai-marketing-suite-demo.mp4
```

### Customize
- **Change words:** edit `narration/scenes.json`, then rerun `make-video.sh`. Timing adapts automatically.
- **Change title cards:** edit `studio/card.html` and preview at `http://localhost:4173/studio/card.html?scene=cta`.
- **Change the click path:** edit the `actions` object in `scripts/record.mjs`. Re-record one scene with `--only=scorecard` for quick checks.
- **Vertical cut for Reels/Shorts:** `ffmpeg -i output/ai-marketing-suite-demo.mp4 -vf "crop=1080:1080:420:0,pad=1080:1920:0:420:0x0E0B24" vertical.mp4`, or re-record with a 1080x1920 viewport.

### Optional: Remotion
`remotion/` contains a small Remotion project with the intro, feature caption, and CTA as React components in the same brand style, for teams who prefer editing in code. It isn't needed for the pipeline above. See `remotion/README.md`.

## Opening, transitions and thumbnails

- The video opens on a branded poster frame (headline + 58/100 score) that cuts into an AIScripto logo sting (`studio/card.html?scene=open`).
- Every screen change uses a purple wipe that carries the AIScripto logo (`studio/overlay.js`).
- `scripts/thumbnails.mjs` renders three thumbnail designs to `output/thumbnails/` (1920x1080 and 1280x720). Thumbnail 1 is embedded as the MP4 cover art by `assemble.py`.

## Social media assets

- `scripts/covers.mjs` renders `output/covers/cover-16x9.jpg`, `cover-4x5.jpg` and `cover-9x16.jpg` (logo, headline, app mockup, score) plus the vertical video frame.
- `scripts/social_cuts.py` makes `output/social/demo-full-9x16.mp4` (full video on a branded vertical frame) and a 61-second `teaser-16x9.mp4` / `teaser-9x16.mp4` for platforms with shorter limits (X free accounts, YouTube Shorts, Reels).
