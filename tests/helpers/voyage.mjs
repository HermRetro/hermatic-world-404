import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { holdClock, patience, revisit, serve, visit } from './site.mjs'

export async function openVoyage(t) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  t.after(() => browser.close())
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  page.setDefaultTimeout(patience)
  const errors = await serve(page)
  t.after(() => assert.deepEqual(errors, []))
  await holdClock(page)
  await visit(page)
  const button = page.locator('[data-key="use"]')
  const prompt = () => button.evaluate((el) => (el.hidden ? '' : el.textContent))
  const notice = () => page.locator('#area').textContent()
  const region = () => page.locator('#scene').getAttribute('data-region')
  const tick = (ms = 50) =>
    page.evaluate(async (ms) => {
      for (; ms > 250; ms -= 250) await window.advance(250)
      await window.advance(ms)
    }, ms)

  // Count separate appearances of the same prompt. Adjacent puzzle stations
  // share a label, and a boat initially offers Dismount on its starting bank.
  async function seek(label, key = 'd') {
    await page.keyboard.down(key)
    try {
      await page.evaluate(async (label) => {
        const button = document.querySelector('[data-key="use"]')
        const prompt = () => (button.hidden ? '' : button.textContent)
        let departed = prompt() !== label
        for (let i = 0; i < 100; i++) {
          await window.advance(150)
          if (prompt() !== label) departed = true
          else if (departed) return
        }
        const region = document.querySelector('#scene').dataset.region
        throw Error(`Could not reach "${label}" in ${region}, last prompt "${prompt()}"`)
      }, label)
    } finally {
      await page.keyboard.up(key)
    }
  }

  async function use(label, touch = true) {
    assert.equal(await prompt(), label)
    assert.ok(await button.isVisible(), label)
    if (touch) await button.tap()
    else await page.keyboard.press('e')
    await tick()
  }

  async function enter(reload = false) {
    if (reload) await revisit(page)
    await tick()
    assert.equal(await region(), 'Sunset Lake')
    await seek('Voyage')
    await use('Voyage')
    await tick(900)
  }

  async function progress(signals, stars = signals) {
    await page.keyboard.press('m')
    assert.equal(await page.locator('#stats').textContent(), `${signals}/12 signals · ${stars}/12 stars`)
    const location = await page.locator('#location').textContent()
    assert.equal(location.includes('Pip is home'), signals === 12, location)
    await page.keyboard.press('m')
    await tick()
  }

  return { page, tick, seek, use, enter, progress, region, notice, prompt }
}
