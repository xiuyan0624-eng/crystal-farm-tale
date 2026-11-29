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
const h0 = await p.evaluate(() => document.body.scrollHeight)
// 滚到商店区
await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('种子商店'))
  btn?.scrollIntoView({ block: 'center' })
})
await p.waitForTimeout(400)
await p.screenshot({ path: '/tmp/fold-a.png' })
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('种子商店'))?.click())
await p.waitForTimeout(400)
await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('牧场商店'))
  btn?.scrollIntoView({ block: 'center' })
})
await p.waitForTimeout(300)
await p.screenshot({ path: '/tmp/fold-b.png' })
const h1 = await p.evaluate(() => document.body.scrollHeight)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('牧场商店'))?.click())
await p.waitForTimeout(400)
const h2 = await p.evaluate(() => document.body.scrollHeight)
console.log(JSON.stringify({ h0, h1, h2, errs: errs.slice(0, 2) }))
await b.close()
