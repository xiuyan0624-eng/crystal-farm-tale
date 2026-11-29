import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 4000, hp: 4000, atk: 400, def: 60, spd: 40, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 30, team: ['a'], sprites: [mk('a', 'yanzhao', 'fire')], flee: { date: '2000-1-1', used: false } }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1100 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(700)
async function startBattle() {
  await p.evaluate(() => {
    const card = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('熔岩巨像') && (x.textContent || '').includes('推荐'))
    card?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
  })
  await p.waitForTimeout(700)
}
async function flee() {
  await p.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('逃跑'))
    btn?.click()
  })
  await p.waitForTimeout(700)
}
await startBattle()
await flee()
const afterFirst = await p.evaluate(() => document.body.innerText.includes('野外讨伐'))
// 第二次：这次逃跑应只有 55% 概率，先记录是否还留在战斗里
await startBattle()
await flee()
await p.waitForTimeout(2200)
const state = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('crystal-farm-save-v1')); return { flee: s.flee, inBattle: document.body.innerText.includes('战斗报') } })
console.log(JSON.stringify({ afterFirst, state, errs: errs.slice(0, 2) }))
await b.close()
