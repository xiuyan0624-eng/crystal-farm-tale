import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 4000, hp: 4000, atk: 6000, def: 200, spd: 50, job: 'water', stamina: 100 })
const save = { ...base, coins: 1000, farmLevel: 50, team: ['a'], sprites: [mk('a', 'yanzhao', 'fire')] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1100 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(900)
// 选第一张委托卡
const pickedName = await p.evaluate(() => {
  const btns = Array.from(document.querySelectorAll('button')).filter(x => (x.textContent || '').includes('·') && x.className.includes('border-hair'))
  btns[0]?.click()
  return btns[0]?.querySelector('span span')?.textContent ?? ''
})
await p.waitForTimeout(700)
await p.evaluate(name => {
  const card = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes(name) && (x.textContent || '').includes('推荐'))
  card?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
}, pickedName)
await p.waitForTimeout(700)
// 打两下
for (let i = 0; i < 3; i++) {
  await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
  await p.waitForTimeout(500)
}
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('收下新形态'))?.click())
await p.waitForTimeout(900)
await p.screenshot({ path: '/tmp/bounty-loot.png' })
const st = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('crystal-farm-save-v1')); return { coins: s.coins, bounty: s.bounty } })
console.log(JSON.stringify({ pickedName, st, errs: errs.slice(0, 2) }))
await b.close()
