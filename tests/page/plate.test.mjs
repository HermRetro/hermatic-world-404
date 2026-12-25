// The name of a place at the top of the picture comes with her and leaves again.
import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { holdClock, patience, serve, visit } from '../helpers/site.mjs'

let browser
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
})
after(() => browser?.close())

test('A name leaves after a while, and only another place or a notice brings the plate back', async (t) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = await serve(page)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(patience)
  await holdClock(page)
  await visit(page)
  /** Lets time pass, and says at once what the plate shows and whether one sees it. */
  const plate = (steps = 1) =>
    page.evaluate(async (steps) => {
      for (let i = 0; i < steps; i++) await window.advance()
      const area = document.querySelector('#area')
      return [area.textContent, getComputedStyle(area).opacity]
    }, steps)
  const later = () =>
    page.evaluate(() => {
      for (const one of document.querySelector('#area').getAnimations()) one.finish()
    })

  await page.keyboard.down('d')
  assert.deepEqual(await plate(30), ['Sunset Lake', '1'])
  await later()
  assert.deepEqual(await plate(), ['Sunset Lake', '0'])
  await page.keyboard.up('d')

  // Her journal comes and goes over the same place.
  await page.keyboard.press('m')
  assert.equal((await plate())[0], '')
  await page.keyboard.press('m')
  assert.deepEqual(await plate(), ['Sunset Lake', '0'])

  await page.keyboard.down('a')
  let seen
  for (let i = 0; i < 40 && seen?.[0] !== 'Whispering Pines'; i++) seen = await plate(5)
  assert.deepEqual(seen, ['Whispering Pines', '1'])
})
