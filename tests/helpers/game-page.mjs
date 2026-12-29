import { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { browserName, launch } from '../../tools/browser.mjs'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { holdClock, patience, serve, visit } from './road-site.mjs'

let browser
before(async () => {
  browser = await launch()
})
after(async () => {
  await browser?.close()
})

// Whatever the road can be shut with is open, for whoever walks far along it.
export const openRoad = (page) =>
  page.addInitScript((found) => {
    const key = 'hermretro.world404.camp.v2'
    const game = { carts: [], fires: [], seen: [], errands: [], discoveries: [] }
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({ ...game, country: { found } }))
  }, allOpen)

export async function openSite(t, width, height, dpr = 1, controlTime = false, touch = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: touch,
    isMobile: touch && browserName !== 'firefox',
  })
  const errors = await serve(page)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(patience)
  if (controlTime) await holdClock(page)
  await page.goto('https://site.test/')
  await page.evaluate(() => document.fonts.ready)
  assert.deepEqual(errors, [])
  return page
}

export async function reachCabin(page) {
  await page.keyboard.down('a')
  await page.evaluate(async () => {
    for (let i = 0; i < 18; i++) await window.advance()
  })
  await page.keyboard.up('a')
  await page.evaluate(() => window.advance())
}

export async function playRoom(page) {
  const tick = (ms = 50) =>
    page.evaluate(async (ms) => {
      for (; ms > 250; ms -= 250) await window.advance(250)
      await window.advance(ms)
    }, ms)
  const move = async (distance) => {
    const key = distance > 0 ? 'd' : 'a'
    await page.keyboard.down(key)
    await tick((Math.abs(distance) * 1000) / 196)
    await page.keyboard.up(key)
    await tick(300)
  }
  const press = async (key = 'e', ms = 50) => {
    await page.keyboard.press(key)
    await tick(ms)
  }
  await visit(page)
  await tick()
  return { tick, move, press }
}
