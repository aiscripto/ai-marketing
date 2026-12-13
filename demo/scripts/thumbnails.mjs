#!/usr/bin/env node
// Renders three video thumbnails from real app screens (needs the demo server running).
// Writes demo/output/thumbnails/thumbnail-{1,2,3}.png at 1920x1080 and 1280x720 (YouTube size).
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.argv.find((a) => a.startsWith('--base='))?.slice(7) || 'http://localhost:4173'
const THUMBS = path.join(ROOT, 'output', 'thumbs')
const OUT = path.join(ROOT, 'output', 'thumbnails')
fs.mkdirSync(THUMBS, { recursive: true }); fs.mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const app = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5 })
await app.addInitScript(() => localStorage.setItem('auth_token', 'demo-token'))
const crop = async (url, selector, file, pad = 0) => {
  await app.goto(BASE + url)
  const el = app.locator(selector).first()
  await el.waitFor(); await app.waitForTimeout(1200)
  await el.screenshot({ path: path.join(THUMBS, file) })
}
await crop('/app/audit/results/peak-comfort-audit', '.scorecard-layout', 'score.png')
await crop('/app/executions/exe_001', '.agent-execution-surface', 'agents.png')
await crop('/app/reports/denver-hvac-competitors', '.report-paper table', 'competitors.png')

for (const [w, h, suffix] of [[1920, 1080, ''], [1280, 720, '-1280x720']]) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: w / 1920 })
  for (const v of [1, 2, 3]) {
    await page.goto(`${BASE}/studio/thumbnail.html?v=${v}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
    await page.screenshot({ path: path.join(OUT, `thumbnail-${v}${suffix}.png`) })
  }
  await page.close()
}
await browser.close()
console.log(`Thumbnails written to ${OUT}`)
