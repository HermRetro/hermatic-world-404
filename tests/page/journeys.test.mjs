import assert from 'node:assert/strict'
import { test } from 'node:test'
import { launch } from '../../tools/browser.mjs'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { arrive, holdClock, patience, serve, visit } from '../helpers/road-site.mjs'

const key = 'hermretro.world404.camp.v2'
const rest = { land: 'marsh', x: -4392, y: 132 }
const save = { country: { found: [...allOpen, 'fire:marsh-1'], rest } }

test('A land that was cut off on the way to it is asked for again, and Wind on takes her there', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } })
  page.setDefaultTimeout(patience)
  await holdClock(page)
  const scene = page.locator('#scene')
  const button = page.locator('[data-key="use"]')
  const state = () => scene.getAttribute('data-stream')
  const settled = () => page.locator('#scene:not([data-stream="loading"])').waitFor()
  // From the journey on nothing new arrives until the connection is back.
  let offline = false
  let refused = 0
  await serve(page, (name) => {
    if (!offline || !name.endsWith('.js')) return true
    refused++
    return false
  })
  await page.goto('https://site.test/')
  await page.evaluate(([key, save]) => localStorage.setItem(key, save), [key, JSON.stringify(save)])
  await visit(page)
  // The clock of the page rejects where the picture is held, which is what is looked for here.
  const run = async (frames) => {
    for (let i = 0; i < frames && !(await state()); i++)
      await page.evaluate(() => window.advance().catch(() => {}))
  }
  const windOn = async () => {
    await page.keyboard.down('a')
    await run(7)
    await page.keyboard.up('a')
    await run(6)
    await page.keyboard.down('s')
    await run(40)
    assert.equal(await button.textContent(), 'Wind on')
    await page.keyboard.press('e')
    await run(1)
    await page.keyboard.up('s')
  }
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('a')
  await run(2)
  await page.waitForLoadState('networkidle')
  offline = true
  await windOn()
  for (let i = 0; i < 40 && !(await state()); i++) {
    await run(1)
    await page.waitForLoadState('networkidle')
  }
  await settled()
  assert.ok(refused > 0)
  assert.equal(await state(), 'failed')
  assert.equal(await button.textContent(), 'Retry')
  offline = false
  await page.keyboard.press('e')
  await page.evaluate(() => window.advance().catch(() => {}))
  await settled()
  // Some browsers never ask again for a module that has failed once.
  if ((await state()) === 'reload') {
    assert.equal(await button.textContent(), 'Reload')
    const loaded = page.waitForEvent('load')
    await page.keyboard.press('e')
    await page.evaluate(() => window.advance()).catch(() => {})
    await loaded
    await arrive(page)
    assert.deepEqual(
      await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).country.rest, key),
      rest,
    )
    await windOn()
  }
  for (let i = 0; i < 60 && (await scene.getAttribute('data-region')) !== 'The Marsh'; i++) {
    await run(1)
    await page.waitForLoadState('networkidle')
  }
  await run(40)
  assert.equal(await state(), null)
  assert.equal(await scene.getAttribute('data-region'), 'The Marsh')
})
