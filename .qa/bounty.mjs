import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 4000, hp: 4000, atk: 4000, def: 60, spd: 40, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 30, team: ['a'], sprites: [mk('a', 'yanzhao', 'fire')], flee: { date: '2000-1-1', used: false } }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1100 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 180)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/bounty-tab.png' })
const opts = await p.evaluate(() => Array.from(document.querySelectorAll('button')).filter(x => x.className.includes('border-hair') && x.textContent && x.textContent.includes('·')).map(x => x.textContent.trim()).slice(0, 4))
// 选第一个委托
await p.evaluate(() => {
  const btns = Array.from(document.querySelectorAll('button')).filter(x => (x.textContent || '').includes('·') && x.className.includes('border-hair'))
  btns[0]?.click()
})
await p.waitForTimeout(600)
const picked = await p.evaluate(() => JSON.parse(localStorage.getItem('crystal-farm-save-v1')).bounty)
// 逃跑第一次
const fleeOk = await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim() === '逃跑')
  return !!btn
})
console.log(JSON.stringify({ opts, picked: picked && { picked: picked.picked, done: picked.done }, fleeOk, errs: errs.slice(0, 2) }))
await b.close()
