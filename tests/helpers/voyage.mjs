import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

export async function openVoyage(t) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  t.after(() => browser.close())
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  page.setDefaultTimeout(3500)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  t.after(() => assert.deepEqual(errors, []))
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'https://site.test') return route.abort()
    try {
      await route.fulfill({ path: fileURLToPath(new URL('../../dist' + pathname, import.meta.url)) })
    } catch {
      errors.push(pathname)
      await route.abort()
    }
  })
  await page.addInitScript(() => {
    let frame,
      now = 0
    window.requestAnimationFrame = (callback) => {
      frame = callback
      return 1
    }
    window.advance = async (ms) => {
      const scene = document.querySelector('#scene')
      frame((now += ms))
      if (!scene.dataset.stream) return
      // Let deferred scenery arrive, then prime the reset simulation clock.
      await new Promise((resolve, reject) => {
        const observer = new MutationObserver(check)
        function check() {
          if (scene.dataset.stream === 'loading') return
          observer.disconnect()
          if (scene.dataset.stream) reject(Error('Scene import failed'))
          else resolve()
        }
        observer.observe(scene, { attributes: true, attributeFilter: ['data-stream'] })
        check()
      })
      frame(now)
    }
  })
  await page.goto('https://site.test/404.html')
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
    if (reload) await page.reload()
    await tick()
    assert.equal(await region(), 'Sunset Lake')
    await seek('Voyage', 'a')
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
