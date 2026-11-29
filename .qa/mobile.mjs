import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const save = { ...base, farmLevel: 24 }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.screenshot({ path: '/tmp/m-select.png' })
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1500)
await p.screenshot({ path: '/tmp/m-farm.png', fullPage: false })
// 量一下关键尺寸
const m = await p.evaluate(() => {
  const c = document.querySelector('canvas')?.getBoundingClientRect()
  const btns = Array.from(document.querySelectorAll('button')).map(b => b.getBoundingClientRect().height).filter(h => h > 0)
  const small = btns.filter(h => h < 32).length
  return { canvas: c && { w: Math.round(c.width), h: Math.round(c.height) }, btnCount: btns.length, smallBtns: small, docH: document.documentElement.scrollHeight, vw: innerWidth }
})
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(800)
await p.screenshot({ path: '/tmp/m-battle.png' })
console.log(JSON.stringify({ m, errs: errs.slice(0, 2) }))
await b.close()
