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
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1500)
await p.screenshot({ path: '/tmp/m2-farm.png' })
// 点放大
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim() === '放大')?.click())
await p.waitForTimeout(500)
await p.screenshot({ path: '/tmp/m2-zoom.png' })
const m = await p.evaluate(() => ({ canvas: (() => { const c = document.querySelector('canvas'); return { w: Math.round(c.getBoundingClientRect().width), h: Math.round(c.getBoundingClientRect().height) } })(), tabs: Array.from(document.querySelectorAll('[role="tab"]')).map(t => t.textContent.trim()) }))
// 点地块：放大后点击第一个地块
const tap = await p.evaluate(() => {
  const c = document.querySelector('canvas'); const r = c.getBoundingClientRect()
  return { x: r.x + 60, y: r.y + 120 }
})
await p.touchscreen.tap(tap.x, tap.y).catch(() => {})
await p.waitForTimeout(700)
await p.screenshot({ path: '/tmp/m2-popup.png' })
console.log(JSON.stringify({ m, errs: errs.slice(0, 2) }))
await b.close()
