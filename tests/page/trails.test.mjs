import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import assert from 'node:assert/strict'
import { revisit, visit } from '../helpers/site.mjs'
import { openSite, openRoad, reachCabin, playRoom } from '../helpers/game-page.mjs'

playtest('Touch interior controls open the bookcase, descend and return without a save', async (t) => {
  const page = await openSite(t, 320, 568, 2, true, true)
  const { tick, move } = await playRoom(page)
  const tap = async (label, ms = 50) => {
    await page.getByRole('button', { name: label, exact: true }).tap()
    await tick(ms)
  }
  await reachCabin(page)
  await tap('Enter')
  assert.equal(await page.locator('#area').textContent(), 'Keeper’s Cabin')
  await move(-118)
  await tap('Pull')
  await tap('Down', 1200)
  assert.equal(await page.locator('#area').textContent(), 'Root Cellar')
  await page.setViewportSize({ width: 568, height: 320 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await tap('Climb', 1200)
  await move(118)
  await tap('Leave')
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  assert.equal(await page.locator('#area').textContent(), 'Sunset Lake')
})

playtest('All interiors render from the trail and the telescope pans, pauses and closes', async (t) => {
  const page = await openSite(t, 1280, 720, 1, true)
  await openRoad(page)
  const { move, press, tick } = await playRoom(page)
  const { places } = await import('../../src/interiors/places.js')
  const { spawnX } = await import('../../src/trails/atlas.js')
  const area = page.locator('#area')
  let position = spawnX
  for (const place of places.toSorted((a, b) => a.doors[0].outside - b.doors[0].outside)) {
    const door = place.doors[0]
    await move(door.outside - position)
    await press()
    assert.equal(await area.textContent(), door.floor.name)
    assert.ok(await page.locator('#avatar').isVisible())
    if (place.id === 'observatory') break
    // Another tap while the original entrance is still in view cannot undo the crossing.
    await press()
    assert.equal(await area.textContent(), door.floor.name)
    await tick(800)
    await press()
    await tick(800)
    position = door.outside
  }
  await move(193)
  await press('w', 1200)
  assert.equal(await area.textContent(), 'Star Dome')
  await move(-205)
  await press()
  assert.equal(await area.textContent(), 'Whispering Pines')
  assert.ok(await page.locator('#avatar').isHidden())
  await press('d', 900)
  assert.equal(await area.textContent(), 'Keeper’s Cabin')
  await page.keyboard.press('m')
  assert.ok(await page.locator('#journal').isVisible())
  await page.keyboard.press('Escape')
  await tick()
  await page.setViewportSize({ width: 3440, height: 1440 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await press()
  assert.equal(await area.textContent(), 'Star Dome')
  assert.ok(await page.locator('#avatar').isVisible())
  await press('r')
  assert.equal(await area.textContent(), 'Observatory')
})

playtest(
  'Lantern Hollow streams between the lake, waterfall and wharf without a warp or early save',
  async (t) => {
    const page = await openSite(t, 1280, 720, 1, true)
    const { move, press, tick } = await playRoom(page)
    const area = page.locator('#area')
    await move(308)
    await press('s', 1800)
    assert.equal(await area.textContent(), 'Lantern Hollow')
    await move(350)
    await press()
    await move(128)
    await press('s', 1800)
    assert.equal(await area.textContent(), 'Sunken Wharf')
    await press('w', 1800)
    await move(321)
    await press('w', 1400)
    assert.equal(await area.textContent(), 'Sunset Lake')
    assert.equal(await page.evaluate(() => localStorage.length), 0)
    const { byKey } = await import('../../src/trails/atlas.js')
    const { vines } = await import('../../src/trails/regions/lantern-hollow.js')
    await move(byKey.get('main:8').fire.x - vines.find((v) => v.id === 'hollow:falls').x)
    await tick(100)
    const state = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')),
    )
    for (const id of ['roots', 'boards', 'well', 'falls'])
      assert.ok(state.discoveries.includes('hollow:' + id))
    await revisit(page)
    await tick()
    assert.equal(await page.locator('#scene').getAttribute('data-region'), 'Sunset Lake')
    await move(308)
    await press('s', 1800)
    await move(439)
    await press('e', 1800)
    assert.equal(await area.textContent(), 'Sunken Wharf')
  },
)

playtest(
  'Lantern Hollow touch controls survive rotation, a dive, a map visit and a reset',
  async (t) => {
    const page = await openSite(t, 390, 844, 2, true, true)
    const { tick, move } = await playRoom(page)
    await move(308)
    const tap = async (label) => {
      await page.getByRole('button', { name: label, exact: true }).tap()
      await tick(1900)
    }
    await tap('Down')
    await move(-147)
    await tap('Down')
    const area = page.locator('#area')
    assert.equal(await area.textContent(), 'The Blue Cistern')
    await page.setViewportSize({ width: 568, height: 320 })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    await move(-172)
    const dive = await page.locator('[data-key=drop]').boundingBox()
    await page.mouse.move(dive.x + dive.width / 2, dive.y + dive.height / 2)
    await page.mouse.down()
    await tick(1150)
    await move(-215)
    await page.mouse.up()
    await page.keyboard.press('m')
    assert.match(await page.locator('#location').textContent(), /The Blue Cistern/)
    await page.keyboard.press('Escape')
    await tick()
    await page.keyboard.press('r')
    assert.equal(await page.evaluate(() => localStorage.length), 0)
    assert.equal(await page.locator('#scene').getAttribute('data-region'), 'Sunset Lake')
    assert.ok(await page.locator('#avatar').isVisible())
    await tick()
    await move(105)
    await move(-128)
    const state = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')),
    )
    assert.ok(state.discoveries.includes('hollow:pearl'))
  },
)

async function canvas(t) {
  const page = await openSite(t, 960, 320, 1, true)
  await openRoad(page)
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return type === 'webgl2' ? null : get.call(this, type, options)
    }
  })
  const { move, press, tick } = await playRoom(page)
  const layer = page.locator('.optics:visible')
  assert.equal(await page.locator('#game').getAttribute('data-renderer'), 'canvas')
  const pixels = (x, y, w, h) =>
    layer.evaluate(
      (el, [x, y, w, h]) => {
        const data = el.getContext('2d').getImageData(x, y, w, h).data
        return data.reduce((total, n) => total + n, 0)
      },
      [x, y, w, h],
    )
  const water = await pixels(435, 258, 143, 45)
  assert.ok(water > 0)
  await tick(500)
  assert.notEqual(await pixels(435, 258, 143, 45), water)
  return { page, move, press, tick, pixels }
}

test('The canvas fallback draws moving water at the lake', async (t) => {
  await canvas(t)
})

playtest('Canvas renderer keeps water moving, cellar lights hidden and the ladder clear', async (t) => {
  const { page, move, press, tick, pixels } = await canvas(t)
  await move(-178)
  await press('e', 800)
  assert.equal(await page.locator('#area').textContent(), 'Keeper’s Cabin')
  // A locked room must not emit through the solid bricks underneath the shelves.
  assert.equal(await pixels(350, 262, 30, 30), 0)
  await move(-118)
  await press('e', 500)
  assert.ok((await pixels(350, 262, 30, 30)) > 0)
  await move(118)
  await press('e', 600)
  await move(5160)
  await press('e', 800)
  assert.equal(await page.locator('#area').textContent(), 'Crystal Caverns')
  // The lake spans both sides of the ladder. The rails and rungs are in front.
  const x = await page
    .locator('#avatar')
    .evaluate((el) => Math.round(parseFloat(el.style.left) * 9.6) + 514 - 68)
  assert.ok((await pixels(x - 40, 254, 20, 34)) > 0)
  assert.equal(await pixels(x - 11, 254, 22, 34), 0)
  // WebKit can deliver the media-query change after emulateMedia resolves.
  // Let the game's listener repaint before advancing our synthetic clock.
  await page.evaluate(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    window.motionReady = new Promise((resolve) => {
      if (media.matches) resolve()
      else media.addEventListener('change', () => resolve(), { once: true })
    })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => window.motionReady)
  await tick(100)
  const quiet = await pixels(0, 0, 960, 320)
  await tick(1200)
  assert.equal(await pixels(0, 0, 960, 320), quiet)
})

test('WebGL2 renderer draws the lake and recovers from context loss without restarting', async (t) => {
  const page = await openSite(t, 800, 480, 1, true)
  if (
    !(await page.evaluate(
      () => !!document.createElement('canvas').getContext('webgl2')?.getExtension('WEBGL_lose_context'),
    ))
  )
    return t.skip('WebGL2 context loss is unavailable on this browser')
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      if (type === 'webgl2')
        options = { ...options, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: false }
      return get.call(this, type, options)
    }
  })
  const { move, tick } = await playRoom(page)
  const scene = page.locator('#game')
  assert.equal(await scene.getAttribute('data-renderer'), 'webgl2')
  const layer = page.locator('.optics:visible')
  await move(170)
  const check = () =>
    layer.evaluate((el) => {
      const gl = el.getContext('webgl2')
      const data = new Uint8Array(el.width * el.height * 4)
      gl.readPixels(0, 0, el.width, el.height, gl.RGBA, gl.UNSIGNED_BYTE, data)
      return gl.getError() === gl.NO_ERROR && data.subarray(0, el.width * 4 * 55).some((v) => v)
    })
  assert.ok(await check())
  const avatar = page.locator('#avatar')
  const x = await avatar.evaluate((el) => el.style.left)
  await layer.evaluate((el) => {
    window.loss = el.getContext('webgl2').getExtension('WEBGL_lose_context')
    window.loss.loseContext()
  })
  await page.locator('#game[data-renderer=canvas]').waitFor()
  assert.ok(
    await layer.evaluate((el) =>
      el
        .getContext('2d')
        .getImageData(0, 0, el.width, el.height)
        .data.some((v) => v),
    ),
  )
  assert.equal(await avatar.evaluate((el) => el.style.left), x)
  await page.evaluate(() => window.loss.restoreContext())
  await page.locator('#game[data-renderer=webgl2]').waitFor()
  await tick(50)
  assert.ok(await check())
  assert.equal(await avatar.evaluate((el) => el.width), 104)
})

playtest('Moonstep Pool on touch keeps its exit at sunset and only persists at a camp', async (t) => {
  const page = await openSite(t, 390, 844, 2, true, true)
  const { move, tick } = await playRoom(page)
  const tap = async (id) => {
    await page.locator(id).tap()
    await tick(550)
  }
  const use = '[data-key="use"]'
  await tap('#night')
  await move(183)
  assert.equal(await page.locator(use).textContent(), 'Enter')
  await tap(use)
  assert.equal(await page.locator('#area').textContent(), 'Moonstep Pool')
  await tap('#night')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await tap(use)
  assert.equal(await page.locator(use).textContent(), 'Enter')
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')))
  assert.equal(await save(), null)
  await move(-206)
  assert.ok((await save()).discoveries.includes('nature:tide'))
  await revisit(page)
  await tick()
  await move(183)
  assert.equal(await page.locator('#scene.night').count(), 0)
  assert.equal(await page.locator(use).textContent(), 'Enter')
})

playtest(
  'The Sunset Lake voyage plays from the real page and saves a repair through reload',
  async (t) => {
    const page = await openSite(t, 960, 540, 1, true)
    await visit(page)
    const scene = page.locator('#scene')
    const button = page.locator('[data-key="use"]')
    async function frames(n = 1) {
      await page.evaluate(async (n) => {
        for (let i = 0; i < n; i++) await window.advance()
      }, n)
    }
    async function move(key, n) {
      await page.keyboard.down(key)
      await frames(n)
      await page.keyboard.up(key)
      await frames(1)
    }
    async function use(label) {
      assert.equal(await button.textContent(), label)
      assert.ok(await button.isVisible())
      await page.keyboard.press('e')
      await frames()
    }
    await frames()
    await move('d', 122)
    await use('Voyage')
    assert.equal(await scene.getAttribute('data-region'), 'Forgotten Coast')
    await move('d', 21)
    await use('Take wick')
    await move('d', 10)
    await use('Set sail')
    await page.keyboard.down('d')
    let marks = 0
    for (let i = 0; i < 85; i++) {
      await frames()
      if ((await button.isVisible()) && (await button.textContent()) === 'Haul net') {
        await use('Haul net')
        marks++
      }
    }
    await page.keyboard.up('d')
    assert.equal(marks, 3)
    await use('Dismount')
    await move('d', 8)
    await use('Light lamp')
    await page.keyboard.press('m')
    assert.match(await page.locator('#stats').textContent(), /1\/12 signals/)
    await revisit(page)
    await frames()
    // Opening the journal before walking must validate the unloaded voyage
    // rather than briefly reporting a mainland-only completion percentage.
    const { loadProgress } = await import('../../src/game/progress.js')
    const { percent } = await import('../../src/game/index.js')
    const saved = await page.evaluate(() => localStorage.getItem('hermretro.world404.camp.v2'))
    const expected = percent(loadProgress({ getItem: () => saved }))
    await page.keyboard.press('m')
    await page
      .locator('#location')
      .filter({ hasText: expected + '%' })
      .waitFor()
    await page.keyboard.press('m')
    await frames()
    await move('d', 122)
    await use('Voyage')
    await move('d', 21)
    assert.ok(await button.isHidden())
    await page.keyboard.press('m')
    assert.match(await page.locator('#stats').textContent(), /1\/12 signals/)
    await page.keyboard.press('m')
    await page.keyboard.press('r')
    assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
  },
)
