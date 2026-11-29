import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 40, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 5000, hp: 5000, atk: 120, def: 200, spd: 30, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 40, team: ['a', 'b'], sprites: [mk('a', 'yanzhao', 'fire'), mk('b', 'haixi', 'water')], inventory: { crop_carrot: 5 } }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1150 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(800)
await p.evaluate(() => {
  const card = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('熔岩巨像') && (x.textContent || '').includes('推荐'))
  card?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
})
await p.waitForTimeout(800)
const lines = []
for (let i = 0; i < 6; i++) {
  await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
  await p.waitForTimeout(650)
  const t = await p.evaluate(() => document.querySelector('[class*="max-h-[196px]"]')?.innerText ?? '')
  lines.push(t.split('\n').filter(l => l.includes('引导') || l.includes('释放')).join(' | '))
}
await p.screenshot({ path: '/tmp/ultimate.png' })
console.log(JSON.stringify({ lines: lines.filter(Boolean), errs: errs.slice(0, 2) }))
await b.close()
