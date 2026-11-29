import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), base)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(b => (b.textContent || '').includes('种子商店'))?.scrollIntoView({ block: 'start' }))
await p.waitForTimeout(400)
await p.screenshot({ path: '/tmp/fold-desk.png' })
const info = await p.evaluate(() => {
  const crops = Array.from(document.querySelectorAll('button')).filter(b => /胡萝卜/.test(b.textContent || '')).length
  return { crops, h: document.body.scrollHeight }
})
console.log(JSON.stringify({ info, errs: errs.slice(0, 2) }))
await b.close()
