import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), base)
const p = await ctx.newPage()
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1200)
async function tapScene(sx, sy) {
  const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
  const x = r.x + (sx / 1280) * r.w
  const y = r.y + (sy / 720) * r.h
  await p.touchscreen.tap(x, y)
  await p.waitForTimeout(450)
  return p.evaluate(() => {
    const el = Array.from(document.querySelectorAll('.card-float')).find(x => /空地|选一种种子|浇水|施肥|退耕/.test(x.textContent || ''))
    return el ? (el.textContent || '').slice(0, 80) : ''
  })
}
const hit = await tapScene(140, 250)
await p.screenshot({ path: '/tmp/m3-popup.png' })
// 底部栏
const harvest = await p.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('收获')); b?.click(); return !!b })
await p.waitForTimeout(600)
const toasts = await p.evaluate(() => Array.from(document.querySelectorAll('[class*="toast"], .card-float')).map(x => x.textContent?.trim()).filter(Boolean).slice(0, 3))
console.log(JSON.stringify({ hit, harvest, toasts }))
await b.close()
