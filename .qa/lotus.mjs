import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import fs from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('/Users/wfxy/.dsh/profiles/desktop/node_modules/playwright-core')
const file = pathToFileURL(resolve(process.cwd(), 'single/index.html')).href
const base = JSON.parse(fs.readFileSync('.qa/save.json', 'utf8'))
const now = Date.now()
const plot = (cropId, plantedAgoSec, extra = {}) => ({ cropId, plantedAt: now - plantedAgoSec * 1000, waterCount: 1, fertilizer: 1, level: 2, kind: 'soil', ...extra })
const save = {
  ...base, farmLevel: 30, team: ['a'], snacks: {},
  plots: [
    plot('lotus', 600, { kind: 'pond' }),
    plot('lotus', 150, { kind: 'pond' }),
    plot('lotus', 400, { kind: 'pond' }),
    plot('orchid', 600, { kind: 'greenhouse' }),
    plot('carrot', 120),
  ],
  sprites: [{ id: 'a', speciesId: 'chanraoteng', name: 'a', element: 'wood', level: 20, exp: 0, stats: { nature: 2, vigor: 2, mana: 2 }, maxHp: 900, hp: 900, atk: 200, def: 0, spd: 20, job: 'harvest', stamina: 100 }],
}
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const ctx = await b.newContext({ viewport: { width: 1312, height: 1000 } })
await ctx.addInitScript(s => localStorage.setItem('crystal-farm-save-v1', JSON.stringify(s)), save)
const p = await ctx.newPage()
const errs = []
p.on('pageerror', e => errs.push(String(e).slice(0, 200)))
await p.goto(file, { waitUntil: 'load' })
await p.waitForTimeout(1600)
await p.evaluate(() => Array.from(document.querySelectorAll('button')).find(x => (x.textContent || '').includes('小莓'))?.click())
await p.waitForTimeout(1500)
await p.screenshot({ path: '/tmp/lotus-farm.png' })
const info = await p.evaluate(() => {
  const c = document.querySelector('canvas'); const r = c.getBoundingClientRect()
  return { w: r.width, h: r.height, dpr: window.devicePixelRatio }
})
console.log(JSON.stringify({ info, errs: errs.slice(0, 3) }))
await b.close()
