import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 20, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 900, hp: 900, atk: 200, def: 0, spd: 20, job: 'harvest', stamina: 100 })
const save = { ...base, farmLevel: 30, team: ['a'], snacks: {}, inventory: { crop_carrot: 3, crop_cabbage: 2, crop_ginseng: 1 }, sprites: [mk('a', 'chanraoteng', 'wood')] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1312, height: 1120 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 180)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1500)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1200)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(700)
await p.screenshot({ path: '/tmp/snack-select.png' })
// 选人参
await p.evaluate(() => {
  const sel = document.querySelector('select')
  if (!sel) return
  const opt = Array.from(sel.options).find(o => o.textContent.includes('人参'))
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
  setter.call(sel, opt.value)
  sel.dispatchEvent(new Event('change', { bubbles: true }))
})
await p.waitForTimeout(2600)
const snacks = await p.evaluate(() => JSON.parse(localStorage.getItem('crystal-farm-save-v1')).snacks)
// 开战看卡片显示
const pos = await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('熔岩巨像'))
  const r = btn.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
})
await p.mouse.dblclick(pos.x, pos.y)
await p.waitForTimeout(800)
const label = await p.evaluate(() => (document.body.innerText.match(/随身蔬菜：[^\n]*/) ?? [''])[0])
await p.screenshot({ path: '/tmp/snack-battle.png' })
console.log(JSON.stringify({ snacks, label, errs: errs.slice(0, 2) }))
await b.close()
