import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { chromium } from 'playwright-core'
import manifest from '../../dist/manifest.json' with { type: 'json' }

// Serve the real export at a missing nested page. Stall only post-startup
// modules, without depending on the bundler's private chunk names.
async function open(t) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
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
  page.setDefaultTimeout(6500)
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
    window.run = (n) => {
      for (let i = 0; i < n; i++) callback((now += 50))
    }
  })
  const response = await page.goto('https://example.test/not/found')
  assert.equal(response.status(), 404)
  await page.evaluate(() => document.fonts.ready)
  const run = (n) => page.evaluate((n) => window.run(n), n)
  await run(1)
  const opening = [...seen].filter((f) => f.endsWith('.js'))
  const scripts = Object.keys(manifest.files).filter((f) => f.endsWith('.js'))
  assert.ok(scripts.length - opening.length >= 8)
  const bytes = opening.reduce((n, f) => n + statSync('dist/' + f).size, 0)
  assert.ok(bytes < 255 * 1024, 'Opening JavaScript exceeded budget: ' + bytes)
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

test('Delayed voyage keeps the live image through rotation and resumes on the correct shore', async (t) => {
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
})

test('Returning to the checkpoint supersedes a late region', async (t) => {
  const { page, scene, release, run } = await open(t)
  await page.keyboard.press('r')
  release()
  await page.waitForLoadState('networkidle')
  await run(5)
  assert.equal(await scene.getAttribute('data-stream'), null)
  assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
})

test('An interrupted fetch can retry or explicitly reload when the browser caches a failure', async (t) => {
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
    assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
  } else {
    assert.equal(await scene.getAttribute('data-region'), 'Forgotten Coast')
  }
  assert.equal(await scene.getAttribute('data-stream'), null)
})
