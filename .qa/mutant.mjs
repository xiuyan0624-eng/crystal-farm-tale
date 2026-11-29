import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 2000, hp: 2000, atk: 3000, def: 300, spd: 60, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 50, team: ['a'], sprites: [mk('a', 'chanraoteng', 'wood')] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } })
// 强制变异：劫持 Math.random 前几次返回 0（<0.015）
await ctx.addInitScript(() => {
  const orig = Math.random
  let forced = true
  Math.random = () => { if (forced) { forced = false; return 0.001 } return orig() }
})
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 180)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(500)
// 复写随机，让 startBattle 的 0.015 判定命中
await p.evaluate(() => { const o = Math.random; let n = 0; Math.random = () => (n++ === 0 ? 0.001 : o()) })
await p.evaluate(() => { const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('草丛史莱姆')); btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) })
await p.waitForTimeout(800)
await p.screenshot({ path: '/tmp/mutant-battle.png' })
const info = await p.evaluate(() => ({ body: document.body.innerText.slice(0, 400), has: document.body.innerText.includes('变异') }))
// 秒杀
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
await p.waitForTimeout(1100)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('收下新形态'))?.click())
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/mutant-loot.png' })
await p.waitForTimeout(1800)
const st = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('crystal-farm-save-v1')); return { kills: s.enemyKills, muts: s.enemyMuts } })
console.log(JSON.stringify({ info: info.has, st, errs: errs.slice(0, 2) }))
await b.close()
