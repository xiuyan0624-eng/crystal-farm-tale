import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 22, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 900, hp: 900, atk: 300, def: 40, spd: 20, job: 'harvest', stamina: 100 })
const save = { ...base, farmLevel: 24, team: ['a', 'b'], inventory: { crop_carrot: 3 }, sprites: [mk('a', 'chanraoteng', 'wood'), mk('b', 'huajing', 'wood')] }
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
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(700)
await p.screenshot({ path: '/tmp/mb-list.png' })
await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('草丛史莱姆'))
  const ev = new MouseEvent('dblclick', { bubbles: true }); btn?.dispatchEvent(ev)
})
await p.waitForTimeout(800)
await p.screenshot({ path: '/tmp/mb-battle.png' })
console.log(JSON.stringify({ errs: errs.slice(0, 2) }))
await b.close()
