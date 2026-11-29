import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const mk = (id, sp, el) => ({ id, speciesId: sp, name: sp, element: el, level: 60, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 3000, hp: 3000, atk: 20, def: 300, spd: 60, job: 'water', stamina: 100 })
const save = { ...base, farmLevel: 60, team: ['a'], sprites: [mk('a', 'chanraoteng', 'wood')] }
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1400)
await p.evaluate(() => Array.from(document.querySelectorAll('[role="tab"]')).find(t => (t.textContent || '').includes('战斗'))?.click())
await p.waitForTimeout(500)
await p.evaluate(() => { const btn = Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('暴躁野猪')); btn?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) })
await p.waitForTimeout(700)
for (let i = 0; i < 4; i++) {
  await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').trim().startsWith('攻击'))?.click())
  await p.waitForTimeout(340)
}
await p.screenshot({ path: '/tmp/trait-boar.png' })
const info = await p.evaluate(() => {
  const box = Array.from(document.querySelectorAll('div')).find(d => (d.textContent || '').startsWith('战报'))
  return { inBattle: document.body.innerText.includes('战斗中'), log: (box?.innerText ?? '').split('\n').slice(-10) }
})
console.log(JSON.stringify(info))
await b.close()
