import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el, atk) => ({ id, speciesId: sp, name: sp, element: el, level: 40, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 5000, hp: 5000, atk, def: 200, spd: 30, job: 'water', stamina: 100 })
async function run(enemyName, atk, shot, rounds) {
  const save = { ...base, farmLevel: 40, team: ['a', 'b'], sprites: [mk('a', 'yanzhao', 'fire', atk), mk('b', 'haixi', 'water', atk)], inventory: { crop_carrot: 5 } }
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
  const ctx = await b.newContext({ viewport: { width: 1280, height: 1150 } })
  await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)))
  await p.goto(file, { waitUntil: 'load' })
  await p.waitForTimeout(1500)
  await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
  await p.waitForTimeout(700)
  await p.evaluate(name => {
    const card = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes(name) && (x.textContent || '').includes('推荐'))
    card?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
  }, enemyName)
  await p.waitForTimeout(700)
  for (let i = 0; i < rounds; i++) {
    await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
    await p.waitForTimeout(520)
  }
  await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('收下新形态'))?.click())
  await p.waitForTimeout(600)
  await p.screenshot({ path: shot })
  const t = await p.evaluate(() => document.body.innerText)
  const hit = ['开始引导', '释放【', '被激怒', '濒死狂暴', '大招'].filter(k => t.includes(k))
  await b.close()
  return { hit, errs }
}
const a = await run('熔岩巨像', 120, '/tmp/ult-charge.png', 4)
const c = await run('荧光史莱姆', 200, '/tmp/elite-phase.png', 2)
console.log(JSON.stringify({ a, c }))
