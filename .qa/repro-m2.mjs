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
await p.waitForTimeout(1100)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(800)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('草丛史莱姆') && (x.textContent || '').includes('推荐'))?.click())
await p.waitForTimeout(700)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim() === '出击')?.click())
await p.waitForTimeout(800)
await p.screenshot({ path: '/tmp/m-battle.png' })
const inBattle = await p.evaluate(() => document.body.innerText.includes('战斗中'))
console.log(JSON.stringify({ inBattle, errs }))
await b.close()
