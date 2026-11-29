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
p.on('pageerror', e => errs.push(String(e).slice(0, 300)))
p.on('console', m => { if (m.type() === 'error') errs.push('console:' + m.text().slice(0, 200)) })
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1800)
console.log(JSON.stringify({ errs, text: (await p.evaluate(() => document.body.innerText)).slice(0, 120), canvas: await p.evaluate(() => !!document.querySelector('canvas')) }))
await p.screenshot({ path: '/tmp/smoke.png' })
await b.close()
