import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { launch } from '../../tools/browser.mjs'
import { arrive, patience } from '../helpers/site.mjs'
import manifest from '../../dist/manifest.json' with { type: 'json' }

// Serve the real export at a missing nested page. Stall only post-startup
// modules, without depending on the bundler's private chunk names.
async function open(t, { startupOnly = false } = {}) {
  const browser = await launch()
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const scene = page.locator('#scene')
  const seen = new Set(),
    errors = []
  const hold = Promise.withResolvers()
  let late = false,
    fail = false
  t.after(async () => {
    hold.resolve()
    await browser.close()
    assert.deepEqual(errors, [])
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(patience)
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'https://example.test') return route.abort()
    if (pathname === '/not/found')
      return route.fulfill({
        status: 404,
        contentType: 'text/html',
        body: readFileSync('dist/404.html'),
      })
    const name = pathname.slice(1)
    if (!Object.hasOwn(manifest.files, name)) return route.abort()
    seen.add(name)
    if (late && name.endsWith('.js')) {
      await hold.promise
      if (fail) return route.abort('internetdisconnected')
    }
    return route.fulfill({ path: 'dist/' + name })
  })
  await page.addInitScript(() => {
    let callback,
      now = 0
    window.requestAnimationFrame = (cb) => {
      callback = cb
      return 1
    }
    window.advance = (ms = 50) => callback((now += ms))
  })
  const response = await page.goto('https://example.test/not/found')
  assert.equal(response.status(), 404)
  await page.evaluate(() => document.fonts.ready)
  const run = (n) =>
    page.evaluate((n) => {
      for (let i = 0; i < n; i++) window.advance()
    }, n)
  await arrive(page)
  await run(1)
  // Whatever is not needed at the lake stays where it is until she comes near it.
  const scripts = Object.keys(manifest.files).filter((f) => f.endsWith('.js'))
  const here = scripts.filter((f) => seen.has(f))
  assert.ok(scripts.length - here.length >= 8)
  const bytes = here.reduce((n, f) => n + statSync('dist/' + f).size, 0)
  assert.ok(bytes < 1600 * 1024, 'The first minutes exceeded their budget: ' + bytes)
  if (startupOnly) return
  // The lake arrives on the way to the jetty. Only the voyage is left to stall.
  await page.keyboard.down('d')
  for (let i = 0; i < 80; i++) {
    await run(1)
    await page.locator('#scene:not([data-stream])').waitFor()
  }
  late = true
  await run(42)
  await page.keyboard.up('d')
  await run(1)
  const use = async () => {
    await page.keyboard.press('e')
    await run(1)
  }
  assert.equal(await page.locator('[data-key="use"]').textContent(), 'Voyage')
  await use()
  await page.locator('#scene[data-stream="loading"]').waitFor()
  return {
    page,
    scene,
    run,
    use,
    release(offline = false) {
      fail = offline
      hold.resolve()
    },
    restore() {
      fail = false
    },
  }
}

test('The missing page defers distant regions and stays within its startup budget', async (t) => {
  await open(t, { startupOnly: true })
})

playtest(
  'Delayed voyage keeps the live image through rotation and resumes on the correct shore',
  async (t) => {
    const { page, run, release, scene } = await open(t)
    await run(60)
    await page.keyboard.press('e')
    const before = await page.locator('#game').evaluate((c) => [c.width, c.height])
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    assert.deepEqual(await page.locator('#game').evaluate((c) => [c.width, c.height]), before)
    release()
    await page.locator('#scene:not([data-stream])[data-region="Forgotten Coast"]').waitFor()
    await run(3)
    assert.equal(await scene.getAttribute('data-region'), 'Forgotten Coast')
    assert.equal(await page.locator('[data-key="use"]').textContent(), 'Sunset Lake')
    assert.equal(await scene.getAttribute('data-phase'), 'playing')
    assert.equal(await page.locator('#game').evaluate((c) => c.height), 370)
  },
)

playtest('Returning to the checkpoint supersedes a late region', async (t) => {
  const { page, scene, release, run } = await open(t)
  await page.keyboard.press('r')
  release()
  await page.waitForLoadState('networkidle')
  await run(5)
  assert.equal(await scene.getAttribute('data-stream'), null)
  assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
})

playtest(
  'An interrupted fetch can retry or explicitly reload when the browser caches a failure',
  async (t) => {
    const { page, release, restore, use, scene, run } = await open(t)
    await page.keyboard.press('e')
    release(true)
    await page.locator('#scene[data-stream="failed"]').waitFor()
    await run(3)
    assert.equal(await scene.getAttribute('data-stream'), 'failed')
    const button = page.locator('[data-key="use"]')
    assert.equal(await button.textContent(), 'Retry')
    restore()
    await use()
    await page.locator('#scene:not([data-stream="loading"])').waitFor()
    if ((await scene.getAttribute('data-stream')) === 'reload') {
      assert.equal(await button.textContent(), 'Reload')
      const refreshed = page.waitForEvent('load')
      await use()
      await refreshed
      await arrive(page)
      assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
    } else {
      assert.equal(await scene.getAttribute('data-region'), 'Forgotten Coast')
    }
    assert.equal(await scene.getAttribute('data-stream'), null)
  },
)
