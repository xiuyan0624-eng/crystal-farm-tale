import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 3000, hp: 3000, atk: 260, def: 300, spd: 60, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 50, team: ['a'], sprites: [mk('a', 'yanzhao', 'fire')], enemyKills: { slime: 3, boar: 2, wolf: 1, turtle: 1, golem: 1, dragon: 1, slime_elite: 2, boar_elite: 1, wolf_elite: 1, turtle_elite: 1, golem_elite: 1, dragon_elite: 1 } }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1200 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(600)
await p.screenshot({ path: '/tmp/elite-list.png' })
await p.evaluate(() => { const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('荧光史莱姆')); btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) })
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/elite-battle.png' })
console.log('ok')
await b.close()
