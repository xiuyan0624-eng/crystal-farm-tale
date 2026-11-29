import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
async function run(mobile) {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
  const opts = mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1280, height: 900 } }
  const ctx = await b.newContext(opts)
  await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), base)
  const p = await ctx.newPage()
  await p.goto(file, { waitUntil: 'load' })
  await p.waitForTimeout(1400)
  await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
  await p.waitForTimeout(1200)
  const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
  const x = r.x + (131 / 1280) * r.w, y = r.y + (246 / 720) * r.h
  await p.mouse.click(x, y)
  await p.waitForTimeout(600)
  const res = await p.evaluate(() => ({
    popup: Array.from(document.querySelectorAll('div')).filter(d => typeof d.className === 'string' && d.className.includes('card-float')).map(e => (e.textContent || '').slice(0, 30)),
    toasts: Array.from(document.querySelectorAll('div')).filter(d => typeof d.className === 'string' && d.className.includes('toast')).map(e => (e.textContent || '').slice(0, 40)),
    bodyHas: /选一种种子|空地/.test(document.body.innerText),
  }))
  console.log(mobile ? 'MOBILE' : 'DESKTOP', JSON.stringify({ rect: r, x: Math.round(x), y: Math.round(y), ...res }))
  await b.close()
}
await run(false)
await run(true)
