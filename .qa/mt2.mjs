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
const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
console.log('canvas rect', r)
for (const [sx, sy] of [[83, 199], [153, 199], [223, 199]]) {
  const x = r.x + (sx / 1280) * r.w, y = r.y + (sy / 720) * r.h
  await p.mouse.click(x, y)
  await p.waitForTimeout(400)
  const open = await p.evaluate(() => {
    const el = Array.from(document.querySelectorAll('div')).filter(d => d.className.includes('card-float'))
    return el.map(e => ({ cls: e.className, txt: (e.textContent || '').slice(0, 40), rect: e.getBoundingClientRect().toJSON() }))
  })
  console.log(JSON.stringify({ sx, sy, x: Math.round(x), y: Math.round(y), open }))
  if (open.length) break
}
await p.screenshot({ path: '/tmp/m4-popup.png' })
await b.close()
