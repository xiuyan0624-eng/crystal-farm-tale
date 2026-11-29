import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const save = { ...base, farmLevel: 50, enemyKills: { slime: 12, boar: 4, slime_elite: 3, dragon: 1 }, enemyMuts: { slime: 2 } }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1200 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('精灵图鉴'))?.click())
await p.waitForTimeout(600)
await p.evaluate(() => { const h = Array.from(document.querySelectorAll('h3')).find(x => (x.textContent || '').includes('野外图鉴')); h?.scrollIntoView({ block: 'start' }) })
await p.waitForTimeout(500)
await p.screenshot({ path: '/tmp/enemydex.png' })
const info = await p.evaluate(() => document.body.innerText.includes('野外图鉴'))
console.log(JSON.stringify({ info, errs: errs.slice(0, 2) }))
await b.close()
