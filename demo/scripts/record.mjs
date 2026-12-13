#!/usr/bin/env node
// Records the product walkthrough at 1920x1080 with Playwright.
//
// Each scene lasts as long as its voiceover (from demo/output/voice/timing.json),
// and actions are cued to the sentence they illustrate, so the final merge stays
// in sync. Writes:
//   demo/output/raw/walkthrough.webm   raw screen recording
//   demo/output/timeline.json          scene start/end times + sound-effect cues
//
// Usage: node demo/scripts/record.mjs [--base http://localhost:4173] [--only dashboard,scorecard]
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')))
const BASE = args.base || process.env.DEMO_BASE_URL || 'http://localhost:4173'
const OUT = path.join(ROOT, 'output')
const VOICE_DELAY = 0.25   // seconds between a scene starting and its narration starting
const SCENE_TAIL = 0.55    // breathing room after the narration ends

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration', 'scenes.json'), 'utf8'))
const timing = JSON.parse(fs.readFileSync(path.join(OUT, 'voice', 'timing.json'), 'utf8'))
const voiceOf = Object.fromEntries(timing.scenes.map((s) => [s.id, s]))
const only = args.only ? new Set(args.only.split(',')) : null

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

async function main() {
  fs.mkdirSync(path.join(OUT, 'raw'), { recursive: true })
  const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--disable-lcd-text'] })
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1,
    recordVideo: { dir: path.join(OUT, 'raw'), size: { width: 1920, height: 1080 } },
    reducedMotion: 'no-preference', colorScheme: 'light',
  })
  await context.addInitScript(() => { localStorage.setItem('auth_token', 'demo-token'); localStorage.setItem('theme', 'light') })
  await context.addInitScript({ path: path.join(ROOT, 'studio', 'overlay.js') })
  const page = await context.newPage()
  const t0 = Date.now()
  const now = () => (Date.now() - t0) / 1000
  const timeline = { voiceDelay: VOICE_DELAY, scenes: [], events: [] }
  const sfx = (type, offset = 0) => timeline.events.push({ type, t: +(now() + offset).toFixed(3) })
  let mouse = { x: 1500, y: 700 }

  // ---------- helpers ----------
  // Targets are resolved by Playwright (so :has-text() and >> nth= work) and passed as rects.
  const rect = async (sel) => { const b = await page.locator(sel).first().boundingBox({ timeout: 4000 }).catch(() => null); return b && { left: b.x, top: b.y, width: b.width, height: b.height } }
  const demo = async (fn, target, ...a) => {
    const resolved = typeof target === 'string' && ['spotlight', 'zoom', 'scrollTo'].includes(fn) ? await rect(target) : target
    if (resolved === null) return
    return page.evaluate(([f, a]) => window.__demo[f](...a), [fn, [resolved, ...a]])
  }
  async function moveTo(target, { ms, dx = 0, dy = 0 } = {}) {
    let x, y
    if (typeof target === 'string') {
      const box = await page.locator(target).first().boundingBox({ timeout: 4000 }).catch(() => null)
      if (!box) return
      x = box.x + box.width / 2 + dx; y = box.y + box.height / 2 + dy
    } else ({ x, y } = target)
    const dist = Math.hypot(x - mouse.x, y - mouse.y)
    const duration = ms ?? Math.min(1100, 380 + dist * 0.55)
    const from = { ...mouse }
    // a gentle arc looks more human than a straight line; timing is wall-clock based
    // so slow round-trips never stretch a move
    const bend = { x: (y - from.y) * 0.08, y: -(x - from.x) * 0.08 }
    const begin = Date.now()
    while (true) {
      const p = Math.min(1, (Date.now() - begin) / duration)
      const t = easeInOut(p)
      const arc = Math.sin(Math.PI * t)
      await page.mouse.move(from.x + (x - from.x) * t + bend.x * arc, from.y + (y - from.y) * t + bend.y * arc)
      if (p >= 1) break
      await sleep(12)
    }
    mouse = { x, y }
  }
  async function click(target, opts) {
    await moveTo(target, opts)
    await sleep(140)
    sfx('click')
    await page.mouse.down(); await sleep(70); await page.mouse.up()
  }
  async function go(url, waitFor) {
    sfx('whoosh')
    await demo('cover').catch(() => undefined)
    await page.goto(BASE + url)
    if (waitFor) await page.locator(waitFor).first().waitFor({ timeout: 15000 })
    await page.waitForTimeout(350)
    sceneStart()
    if (url.startsWith('/studio/')) await page.evaluate(() => window.__startCard?.())
    await demo('reveal')
  }
  async function waitUntil(sec) { const ms = (sec - now()) * 1000; if (ms > 0) await sleep(ms) }

  // ---------- scenes ----------
  const card = (id) => async () => { await go(`/studio/card.html?scene=${id}&wait=1`, '.stage .layer'); await page.waitForFunction(() => window.__cardReady) }

  const actions = {
    open: async () => {
      await page.goto(`${BASE}/studio/card.html?scene=open&wait=1`)
      await page.locator('.stage .layer').first().waitFor()
      await page.waitForFunction(() => window.__cardReady)
      sceneStart()
      await page.evaluate(() => window.__startCard())
      sfx('riser', 0.2)
      sfx('impact', 1.65)
    },
    hook: card('hook'),
    intro: async () => { await card('intro')(); sfx('impact', 0.1) },
    dashboard: async ({ cue }) => {
      await go('/app', '.stat-grid')
      await page.mouse.move(mouse.x, mouse.y)
      await callout()
      await moveTo('.stat-grid', { dx: -150 })
      await demo('spotlight', '.stat-grid', 12, 1600)
      await cue(1)
      await moveTo('.hero-chart', { dx: 120, dy: 60 })
      for (const dx of [-260, -120, 40, 200, 330]) await moveTo('.hero-plot', { dx, dy: 40, ms: 420 })
      await cue(2)
      await demo('scrollTo', '.project-cards', 1600, 160)
      await moveTo('.project-card', { dx: -60 })
      await sleep(900)
      await moveTo('.project-card >> nth=1', { dx: -60 })
    },
    'start-audit': async ({ cue }) => {
      await click('a.nav-item[href="/app/audit"]')
      await page.locator('form.workflow-form select').waitFor()
      await callout()
      await moveTo('form.workflow-form select', { dx: 260 })
      await sleep(250)
      sfx('click'); await page.mouse.down(); await page.mouse.up(); await page.keyboard.press('Escape')
      await page.locator('form.workflow-form select').selectOption('peak-comfort-hvac')
      await cue(1, 0.6)
      await demo('spotlight', 'form.workflow-form input[type=url]', 8, 1200)
      await demo('spotlight', 'form.workflow-form textarea', 8, 1400)
      await cue(2, -0.6)
      await click('form.workflow-form button[type=submit]')
    },
    'live-audit': async ({ cue }) => {
      await page.locator('.agent-run-list').waitFor()
      await callout()
      await moveTo('.agent-run-list', { dx: 380, dy: 40 })
      await demo('zoom', '.agent-run-list', 1.35)
      await cue(1, 0.5)
      await demo('unzoom')
      await demo('scrollTo', '.execution-log-surface', 1400, 90)
      await moveTo('.agent-chat', { dx: 300 })
      await page.locator('.execution-banner :text("Completed")').first().waitFor({ timeout: 40000 })
      sfx('ding')
      await demo('scrollTo', 0, 900)
      await sleep(300)
      await demo('spotlight', '.agent-run-list', 10, 1500)
    },
    scorecard: async ({ cue }) => {
      await moveTo('a:has-text("Open audit results")')
      await sleep(200)
      await click('a:has-text("Open audit results")')
      await page.locator('.overall-score-block').waitFor()
      await callout()
      await sleep(300)
      await demo('zoom', '.overall-score-block', 1.9)
      await moveTo('.overall-score-block', { dx: 40 })
      await sleep(1800)
      await demo('unzoom')
      await moveTo('.category-score-grid', { dx: -300, dy: -40 })
      await cue(1, -0.4)
      await demo('scrollTo', '.recommendations-surface', 1300, 120)
      await moveTo('.recommendation-row', { dx: 120 })
      await demo('zoom', '.recommendation-row', 1.45)
      await demo('spotlight', '.recommendation-row', 6, 2600)
      await demo('unzoom')
    },
    fixes: async () => {
      await callout()
      await moveTo('.recommendation-row >> nth=2', { dx: -500 })
      await demo('scrollTo', '.recommendation-row >> nth=4', 2600, 380)
      await moveTo('.recommendation-head', { dx: -600 })
      await demo('spotlight', '.recommendation-table', 4, 1800)
    },
    report: async ({ cue }) => {
      await demo('scrollTo', 0, 900)
      await click('a:has-text("Open report")')
      await page.locator('.report-paper').waitFor()
      await callout()
      await sleep(400)
      await demo('scrollTo', '.report-paper h2', 2200, 160)
      await cue(1, 0.2)
      await demo('scrollTo', 0, 1000)
      await moveTo('button:has-text("PDF")')
      await demo('spotlight', 'button:has-text("PDF")', 8, 1800)
    },
    seo: async ({ cue }) => {
      await click('a.nav-item[href="/app/reports"]')
      await page.locator('a.table-primary').first().waitFor()
      await sleep(500)
      await click('a.table-primary:has-text("Local SEO Opportunity")')
      await page.locator('.report-paper table').waitFor()
      await callout()
      await demo('scrollTo', '.report-paper table', 1200, 260)
      await demo('zoom', '.report-paper table', 1.35)
      await moveTo('.report-paper table tbody tr', { dx: -200 })
      await cue(1, -0.2)
      await demo('unzoom')
      await demo('scrollTo', '.report-paper h2 >> nth=2', 1600, 200)
    },
    competitors: async ({ cue }) => {
      await go('/app/reports/denver-hvac-competitors', '.report-paper table')
      await callout()
      await demo('scrollTo', '.report-paper table', 1100, 200)
      await demo('zoom', '.report-paper table', 1.3)
      for (const n of [1, 2, 3]) await moveTo(`.report-paper table tbody tr >> nth=${n}`, { dx: -100, ms: 500 })
      await cue(1, -0.3)
      await demo('unzoom')
      await demo('scrollTo', '.report-paper ul', 1200, 300)
      await demo('spotlight', '.report-paper ul', 10, 1800)
    },
    content: async ({ cue }) => {
      await click('a.nav-item[href="/app/content"]')
      await page.locator('.calendar-post-chip').first().waitFor()
      await callout()
      await moveTo('.calendar-grid', { dx: -300, dy: -100 })
      await cue(1, -0.2)
      await click('.calendar-post-chip >> nth=1')
      await page.locator('.content-editor-panel').waitFor().catch(() => undefined)
      await sleep(300)
      await demo('scrollTo', '.content-editor-panel', 1300, 120)
      await moveTo('.content-editor-panel textarea', { dx: 100 })
    },
    emails: async () => {
      await go('/app/tools/emails/results/comfort-club-emails', '.email-editor-entry')
      await callout()
      await moveTo('.email-editor-entry input', { dx: 100 })
      await demo('spotlight', '.email-editor-entry', 6, 1800)
      await demo('scrollTo', '.email-editor-entry >> nth=2', 1600, 140)
    },
    tools: async ({ cue }) => {
      await click('a.nav-item[href="/app/tools"]')
      await page.locator('.tool-list-row').first().waitFor()
      await callout()
      await moveTo('.tool-list-row >> nth=0', { dx: -200 })
      await cue(1, -0.4)
      await demo('scrollTo', '.tool-group >> nth=2', 2400, 160)
      await moveTo('.tool-list-row:has-text("Advertising campaigns")', { dx: -200 })
      await moveTo('.tool-list-row:has-text("Client proposal")', { dx: -200 })
    },
    'use-cases': card('use-cases'),
    results: card('results'),
    cta: async () => { await card('cta')(); sfx('impact', 0.1) },
  }

  async function callout() {
    const scene = current
    if (!scene?.lowerThird) return
    sfx('pop', 0.2)
    await demo('callout', ...scene.lowerThird)
  }

  let current = null
  let sceneStart = () => undefined
  for (const scene of config.scenes) {
    if (only && !only.has(scene.id)) continue
    current = scene
    const voice = voiceOf[scene.id]
    if (!voice) throw new Error(`No narration for scene ${scene.id}. Run voiceover.py first.`)
    const entry = { id: scene.id, kind: scene.kind, start: null, end: null, voice: voice.duration }
    timeline.scenes.push(entry)
    let started = null
    const markStart = () => { if (started === null) { started = now(); entry.start = +started.toFixed(3) } }
    const cue = async (i, off = 0) => { markStart(); const s = voice.sentences[Math.min(i, voice.sentences.length - 1)]; await waitUntil(started + VOICE_DELAY + s.start + off) }
    // The scene clock starts when its first frame is on screen: go() starts it as the
    // wipe reveals the new page; scenes that continue on the same page start at once.
    sceneStart = markStart
    if (!['open', 'hook', 'intro', 'emails', 'competitors', 'use-cases', 'results', 'cta'].includes(scene.id)) markStart()
    try {
      await actions[scene.id]({ cue })
    } catch (error) {
      await page.screenshot({ path: path.join(OUT, 'raw', `error-${scene.id}.png`) }).catch(() => undefined)
      throw error
    }
    markStart()
    await waitUntil(started + VOICE_DELAY + voice.duration + SCENE_TAIL)
    await page.evaluate(() => window.__demo?.hideCallout()).catch(() => undefined)
    entry.end = +now().toFixed(3)
    console.log(`  ${scene.id.padEnd(12)} ${entry.start.toFixed(1).padStart(6)}s → ${entry.end.toFixed(1).padStart(6)}s`)
  }
  await sleep(1200)
  timeline.total = +now().toFixed(3)
  const video = page.video()
  await context.close()
  await browser.close()
  const raw = path.join(OUT, 'raw', 'walkthrough.webm')
  fs.renameSync(await video.path(), raw)
  fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify(timeline, null, 2))
  console.log(`Recorded ${timeline.total.toFixed(1)}s → ${raw}`)
}

main().catch((error) => { console.error(error); process.exit(1) })
