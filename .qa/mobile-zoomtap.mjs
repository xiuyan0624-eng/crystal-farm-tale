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
await p.waitForTimeout(1400)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1200)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim() === '放大')?.click())
await p.waitForTimeout(300)
// 滚动容器右移 120px
await p.evaluate(() => { document.querySelector('.overflow-x-auto').scrollLeft = 120 })
await p.waitForTimeout(200)
const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
// 场景 (83,199) 的地块在放大+滚动后的屏幕位置
const x = r.x + (83 / 1280) * r.w, y = r.y + (199 / 720) * r.h
await p.mouse.click(x, y)
await p.waitForTimeout(500)
const pop = await p.evaluate(() => {
  const el = Array.from(document.querySelectorAll('.card-float')).find(e => /选一种种子|空地/.test(e.textContent || ''))
  if (!el) return null
  const b = el.getBoundingClientRect()
  return { left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom), vw: innerWidth, vh: innerHeight }
})
await p.screenshot({ path: '/tmp/mz-popup.png' })
console.log(JSON.stringify({ rect: { x: Math.round(r.x), w: Math.round(r.w) }, tap: { x: Math.round(x), y: Math.round(y) }, pop }))
await b.close()
