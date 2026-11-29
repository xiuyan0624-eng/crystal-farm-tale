import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const plots = base.plots.map((pl, i) => i === 0 ? { ...pl, cropId: 'carrot', plantedAt: Date.now() - 12000 } : { ...pl })
const save = { ...base, plots }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
const r = await p.evaluate(() => { const c = document.querySelector('canvas'); const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
const x = r.x + (83 / 1280) * r.w, y = r.y + (199 / 720) * r.h
await p.mouse.move(x, y); await p.mouse.down()
await p.waitForTimeout(760)
await p.screenshot({ path: '/tmp/lp-press.png' })
await p.mouse.up()
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/lp-toast.png' })
console.log('ok')
await b.close()
