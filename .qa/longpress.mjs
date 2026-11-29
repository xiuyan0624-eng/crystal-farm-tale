import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
// 两块地：一块胡萝卜缺水、一块空格
const plots = base.plots.map((pl, i) => i === 0 ? { ...pl, cropId: 'carrot', plantedAt: Date.now() - 15000 } : { ...pl, cropId: null })
const save = { ...base, farmLevel: 24, plots, sprites: base.sprites, gender: 'girl' }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1200)
const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
const at = (sx, sy) => ({ x: r.x + (sx / 1280) * r.w, y: r.y + (sy / 720) * r.h })
// 长按有作物的地块（plot0 中心 83,199）
const t1 = at(83, 199)
await p.mouse.move(t1.x, t1.y); await p.mouse.down()
await p.waitForTimeout(700)
await p.mouse.up()
await p.waitForTimeout(600)
// 长按空格地块（plot1）
const t2 = at(153, 199)
await p.mouse.move(t2.x, t2.y); await p.mouse.down()
await p.waitForTimeout(700)
await p.mouse.up()
await p.waitForTimeout(900)
const st = await p.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('crystal-farm-save-v1'))
  return { water: s.plots.map(x => x.waterCount), popups: Array.from(document.querySelectorAll('.card-float')).map(e => (e.textContent || '').slice(0, 20)) }
})
await p.screenshot({ path: '/tmp/lp-farm.png' })
console.log(JSON.stringify({ st, errs: errs.slice(0, 2) }))
await b.close()
