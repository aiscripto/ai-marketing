#!/usr/bin/env node
// Renders social covers with the AIScripto logo (needs the demo server running):
// output/covers/cover-16x9.jpg (1920x1080), cover-4x5.jpg (1080x1350), cover-9x16.jpg (1080x1920).
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = process.argv.find((a) => a.startsWith('--base='))?.slice(7) || 'http://localhost:4173'
const OUT = path.join(ROOT, 'output', 'covers')
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(path.join(ROOT, 'output', 'thumbs'), { recursive: true })

const browser = await chromium.launch()
// Fresh app screenshot for the device mockup
const app = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 })
await app.addInitScript(() => localStorage.setItem('auth_token', 'demo-token'))
await app.goto(`${BASE}/app/audit/results/peak-comfort-audit`)
await app.locator('.scorecard-layout').first().waitFor(); await app.waitForTimeout(1500)
await app.screenshot({ path: path.join(ROOT, 'output', 'thumbs', 'app-scorecard.png') })

for (const [r, w, h] of [['16x9', 1920, 1080], ['4x5', 1080, 1350], ['9x16', 1080, 1920]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } })
  await page.goto(`${BASE}/studio/cover.html?r=${r}`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(OUT, `cover-${r}.jpg`), type: 'jpeg', quality: 92 })
  await page.close()
}
// Background frame for the vertical video edit (render-vertical.sh)
const fr = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
await fr.goto(`${BASE}/studio/cover.html?r=frame`); await fr.evaluate(() => document.fonts.ready); await fr.waitForTimeout(500)
await fr.screenshot({ path: path.join(ROOT, 'output', 'thumbs', 'frame-9x16.png') })
await browser.close()
console.log(`Covers written to ${OUT}`)
