import { test } from 'node:test'
import assert from 'node:assert/strict'
import { visit } from '../helpers/site.mjs'
import { openSite, openRoad, playRoom } from '../helpers/game-page.mjs'

test(
  'Forest, waterfall and railway rides work in both directions with repeated and reduced-motion input',
  { timeout: 240000 },
  async (t) => {
    const page = await openSite(t, 960, 540, 1, true)
    await openRoad(page)
    const { move, press, tick } = await playRoom(page)
    const { ledges, spawnX, regions } = await import('../../src/trails/atlas.js')
    // WebKit applies the preference on the next media-query change event.
    // Wait for the same event as the renderer before injecting rapid taps.
    async function preference(reducedMotion) {
      const change = await page.evaluateHandle(() => {
        const media = matchMedia('(prefers-reduced-motion: reduce)')
        return {
          ready: new Promise((resolve) =>
            media.addEventListener('change', () => resolve(true), { once: true }),
          ),
        }
      })
      await page.emulateMedia({ reducedMotion })
      await change.evaluate((state) => state.ready)
      await change.dispose()
    }
    // The first press may only call what stands at the other end. Aboard, another one changes nothing.
    const ride = async (to) => {
      await press('e', 2200)
      await press('e', 14000)
      // advance() has already waited for the scene to load. Read the result of that frame
      // directly, even when the browser is still painting the previous ones.
      const region = await page.evaluate(() => document.querySelector('#scene').dataset.region)
      assert.equal(region, regions[to.region].name)
      // In the snowshed she gets off past the station, right before the way down into the clockwork.
      if (to.key === 'main:57') await move(-32)
    }
    let x = spawnX
    for (const site of ledges.filter((s) => !s.trail && s.door !== null)) {
      await move(site.x - x)
      x = site.x
      const other = ledges[site.door]
      await ride(other)
      await preference('reduce')
      await ride(site)
      const area = await page.evaluate(() => document.querySelector('#area').textContent)
      assert.equal(area, regions[site.region].name)
      await ride(other)
      await ride(site)
      await preference('no-preference')
      await tick(300)
    }
  },
)

test('A touch descent through the wharf steps and a tower lift ride work in both directions', async (t) => {
  const page = await openSite(t, 844, 390, 1, true, true)
  await openRoad(page)
  const { move, tick } = await playRoom(page)
  const { spawnX, shafts } = await import('../../src/trails/atlas.js')
  const steps = shafts.find((s) => s.kind === 'tunnel' && s.bottom.trail === 'Sunken Wharf')
  const tower = shafts.find((s) => s.kind === 'lift' && s.top.trail === 'Bell Tower')
  const area = page.locator('#area')
  const button = page.locator('[data-key=use]')
  const use = async (label, ms) => {
    assert.equal(await button.textContent(), label)
    await button.tap()
    await tick(ms)
  }
  await move(steps.x - spawnX)
  await use('Down', 8000)
  assert.equal(await area.textContent(), steps.bottom.trail)
  await use('Climb', 8000)
  assert.equal(await area.textContent(), 'Sunset Lake')
  // The tub has put her down beside it, on one side or the other.
  await move(tower.x - steps.x - 45)
  for (let i = 0; i < 8 && (await button.textContent()) !== 'Ride'; i++) await move(12)
  await use('Ride', 4000)
  assert.equal(await area.textContent(), tower.top.trail)
  await use('Ride', 4000)
  assert.equal(await area.textContent(), 'Twilight Ruins')
})

test('Crystal Deep keeps solid rock below the cached hillside', async (t) => {
  const page = await openSite(t, 960, 540, 1, true)
  await openRoad(page)
  const { move, press } = await playRoom(page)
  const { spawnX, shafts } = await import('../../src/trails/atlas.js')
  // The rock past the east wall fills the right of the view from floor to roof.
  const stairs = shafts.findLast((s) => s.bottom.trail === 'Crystal Deep')
  await move(stairs.x - spawnX)
  await press('e', 8000)
  assert.equal(await page.locator('#area').textContent(), 'Crystal Deep')
  const rock = await page.locator('#game').evaluate((canvas) => {
    const ctx = canvas.getContext('2d')
    const right = canvas.width - 15
    const sample = (y) => Array.from(ctx.getImageData(right, y, 1, 1).data)
    return [sample(70), sample(canvas.height - 20)]
  })
  assert.deepEqual(rock[1], rock[0])
})

test('Every camp renders and lights in one uninterrupted walk across the world', async (t) => {
  const page = await openSite(t, 844, 390, 1, true)
  const { camps, left, right, start } = await import('../../src/trails/atlas.js')
  const { speed } = await import('../../src/game/index.js')
  await openRoad(page)
  await visit(page)
  await page.evaluate(() => window.advance())
  for (const [key, distance] of [
    ['a', start.x - left],
    ['d', right - left],
  ]) {
    await page.keyboard.down(key)
    await page.evaluate(
      async (frames) => {
        for (let i = 0; i < frames; i++) await window.advance(250)
      },
      Math.ceil((distance * 4) / speed) + 1,
    )
    await page.keyboard.up(key)
    await page.keyboard.press('r')
    assert.ok(await page.locator('#avatar').isVisible())
    assert.equal(await page.locator('#scene').getAttribute('data-phase'), 'playing')
  }
  await page.keyboard.press('m')
  assert.ok(
    (await page.locator('#stats').textContent()).endsWith(`${camps.length}/${camps.length} fires`),
  )
})
