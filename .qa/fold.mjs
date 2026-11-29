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
await p.waitForTimeout(1500)
await p.evaluate(() => window.scrollTo(0, 900))
await p.waitForTimeout(300)
await p.screenshot({ path: '/tmp/fold-closed.png' })
const before = await p.evaluate(() => ({ h: document.body.scrollHeight, crops: !!Array.from(document.querySelectorAll('button')).find(b => (b.textContent||'').includes('胡萝卜\n10 金币')) }))
// 展开种子商店
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('种子商店'))?.click())
await p.waitForTimeout(400)
await p.screenshot({ path: '/tmp/fold-open.png' })
const after = await p.evaluate(() => ({ h: document.body.scrollHeight }))
// 桌面端：默认应展开
const ctx2 = await b.newContext({ viewport: { width: 1280, height: 900 } })
await ctx2.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), base)
const p2 = await ctx2.newPage()
await p2.goto(file, { waitUntil: 'load' })
await p2.waitForTimeout(1500)
const desk = await p2.evaluate(() => ({ crops: !!Array.from(document.querySelectorAll('button')).find(b => (b.textContent||'').includes('胡萝卜\n10 金币')) }))
console.log(JSON.stringify({ before, after, desk, errs: errs.slice(0, 2) }))
await b.close()
