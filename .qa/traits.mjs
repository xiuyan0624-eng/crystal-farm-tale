import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el, lv = 40) => ({ id, speciesId: sp, name: sp, element: el, level: lv, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 900, hp: 900, atk: 260, def: 40, spd: 30, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 50, team: ['w', 'f'], sprites: [mk('w', 'chanraoteng', 'wood'), mk('f', 'yanzhao', 'fire')] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 200)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(700)
await p.evaluate(() => { const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('荧光史莱姆')); btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) })
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/traits-shield.png' })
const text1 = await p.evaluate(() => document.body.innerText)
// 木系打精英：护盾应吸收
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
await p.waitForTimeout(500)
const text2 = await p.evaluate(() => document.body.innerText)
// 换到火系
await p.evaluate(() => { const chips = Array.from(document.querySelectorAll('button')).filter(x => x.className.includes('chip') && !x.disabled); chips[0]?.click() })
await p.waitForTimeout(500)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
await p.waitForTimeout(500)
const text3 = await p.evaluate(() => document.body.innerText)
await p.screenshot({ path: '/tmp/traits-ui.png' })
const lines = t => t.split('\n').filter(l => /特性|护盾|抽走|蓄力|流血|反伤|克制|造成/.test(l)).slice(-6)
console.log(JSON.stringify({ t1: lines(text1), t2: lines(text2), t3: lines(text3), errs: errs.slice(0, 2) }))
await b.close()
