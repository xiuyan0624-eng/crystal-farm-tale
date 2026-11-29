import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 30, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 600, hp: 600, atk: 150, def: 40, spd: 20, job: 'harvest', stamina: 100 })
const save = { ...base, farmLevel: 30, sprites: [mk('a', 'chanraoteng', 'wood')], team: [] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 200)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1200)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/m-fight1.png' })
const btnTexts = await p.evaluate(() => Array.from(document.querySelectorAll('button')).map(b => (b.textContent || '').trim()).filter(Boolean).slice(0, 30))
// 单击第一只怪
await p.evaluate(() => {
  const card = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('草丛史莱姆') && (x.textContent || '').includes('推荐'))
  card?.click()
})
await p.waitForTimeout(700)
await p.screenshot({ path: '/tmp/m-fight2.png' })
const after = await p.evaluate(() => Array.from(document.querySelectorAll('button')).map(b => (b.textContent || '').trim()).filter(t => t.includes('出击') || t.includes('讨伐')))
console.log(JSON.stringify({ errs, btnTexts, after }))
await b.close()
