import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { launch } from '../../tools/browser.mjs'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { districts, lake, spawn } from '../../src/explore/routes.js'
import { rideSeconds } from '../../src/explore/walk.js'
import { holdClock, revisit, serve, visit } from '../helpers/site.mjs'

let browser
before(async () => {
  browser = await launch()
})
after(() => browser?.close())

const walk = 'hermretro.world404.walk.v1'
const earlier = 'hermretro.world404.camp.v2'
const oldSave = '{"fires":["main:0"],"country":{"found":["home:gold"]}}'
const state = (page) => page.locator('#scene').evaluate((node) => ({ ...node.dataset }))
const action = (page) =>
  page
    .locator('#crossing')
    .evaluate((node) => (node.hidden ? null : node.querySelector('span').textContent))
const advance = (page, ms) =>
  page.evaluate(async (ms) => {
    for (let j = 0; j < ms; j += 100) await window.advance(Math.min(100, ms - j))
  }, ms)
async function hold(page, code, ms) {
  await page.keyboard.down(code)
  await advance(page, ms)
  await page.keyboard.up(code)
  await advance(page, 140)
}

// Use the current walking distance. Keep both directions and the real
// acceleration and braking in the browser, including on the first step.
function walkWestFromStart(page, x) {
  return hold(page, 'a', Math.round(((spawn - x) * 1000) / defaultMovement.speed))
}

async function desktop(t, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1376, height: 672 }, ...options })
  const errors = await serve(page)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await holdClock(page)
  await visit(page)
  await advance(page, 1)
  return page
}

// Stage only the approach. Leave the page first so its departing save
// can't overwrite the next approach. Exercise every ride using real keys.
async function approach(page, site, x, trail) {
  await page.goto(new URL('/', page.url()).href)
  await page.evaluate(
    ([key, save]) => localStorage.setItem(key, JSON.stringify(save)),
    [walk, { id: site.id, x: x - site.left, trail }],
  )
  await visit(page)
  await advance(page, 1)
}

async function savedWalk(page) {
  // Changing time of day saves the current footing without a pause.
  await page.keyboard.press('n')
  await page.keyboard.press('n')
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), walk)
}

test('The first step, release and reversal keep the traveller close to the same point on screen', async (t) => {
  const page = await desktop(t)
  const position = () =>
    page.evaluate(() => {
      const x = parseFloat(document.querySelector('#avatar').style.left)
      return ((x - 50) * document.querySelector('#game').width) / 100
    })
  assert.ok(Math.abs(await position()) < 1)
  for (const [key, direction] of [
    ['d', 1],
    ['a', -1],
  ]) {
    await page.keyboard.down(key)
    for (let i = 0; i < 18; i++) {
      await advance(page, 17)
      const offset = (await position()) * direction
      assert.ok(offset >= -1 && offset <= 14, 'First step pulled the view by ' + offset)
    }
    await page.keyboard.up(key)
    await advance(page, 380)
    assert.ok(Math.abs(await position()) < 1.1)
  }
})

test('The overhead cables and paper glider can be interrupted, reboarded and ridden all the way to the landing', async (t) => {
  const page = await desktop(t)
  for (const site of districts.values()) {
    const line = site.cable
    if (!line) continue
    await approach(page, site, line.x)
    assert.equal(await action(page), line.name)
    await page.keyboard.press('e')
    await advance(page, 770)
    assert.equal(await action(page), null)
    await page.keyboard.press('r')
    await advance(page, 1)
    assert.equal(await action(page), line.name)
    await page.keyboard.press('e')
    await advance(page, 7200)
    const landing = await savedWalk(page)
    assert.equal(landing.x, line.to.x - site.left)
    assert.equal(landing.foot, line.to.ground.id)
    assert.equal(landing.id, site.id)
  }
})

test('A tap launches from each spring, and a second jump from a turning platform reaches the upper walk', async (t) => {
  const page = await desktop(t)
  for (const site of districts.values()) {
    const { spring, wheel } = site
    if (spring) {
      await approach(page, site, spring.x, spring.ground.trail)
      if (site.id === 'root') await page.keyboard.down('d')
      await page.keyboard.press('Space')
      await advance(page, 1222)
      if (site.id === 'root') await page.keyboard.up('d')
      await advance(page, 691)
      const landed = await savedWalk(page)
      if (site.id === 'root') {
        assert.equal(landed.foot, 'foothold')
        assert.ok(landed.x > site.obstacles[0].pieces[1].right - site.left)
      } else if (spring.kind === 'blowhole') assert.equal(landed.foot, site.floor.id)
      else assert.equal(landed.trail, (spring.landing ?? site.walks[0]).trail)
    }
    if (wheel) {
      await approach(page, site, wheel.x)
      await hold(page, 'Space', 510)
      assert.equal((await savedWalk(page)).foot, 'bucket')
      await advance(page, (Math.PI * 1000) / Math.abs(wheel.rate) - 650)
      await hold(page, 'Space', 550)
      await advance(page, 330)
      assert.equal((await state(page)).trail, site.walks[0].trail)
    }
  }
})

test('On Ceiling Road the avatar and jump turn over, including on reload. Both ends restore normal gravity', async (t) => {
  const page = await desktop(t)
  const site = districts.get('underside')
  const feet = () =>
    page.locator('#avatar').evaluate((el) => ({
      y: parseFloat(el.style.top),
      flip: new DOMMatrix(getComputedStyle(el).transform).d,
    }))
  const entries = site.stops.filter((s) => s.to.ground.inverted)
  for (const entry of entries) {
    await approach(page, site, entry.x)
    assert.equal(await action(page), 'Ceiling Road')
    await page.keyboard.press('w')
    await advance(page, 1800)
    assert.equal(await action(page), site.name)
    assert.equal((await feet()).flip, -1)
    await revisit(page)
    await advance(page, 1)
    const start = await feet()
    assert.equal(start.flip, -1)
    await page.keyboard.down('Space')
    await advance(page, 300)
    assert.ok((await feet()).y > start.y + 10)
    await page.keyboard.up('Space')
    await advance(page, 800)
    await hold(page, entry === entries[0] ? 'd' : 'a', 7530)
    assert.equal(await action(page), site.name)
    await page.keyboard.press('s')
    await advance(page, 1800)
    assert.equal((await feet()).flip, 1)
    assert.equal(await action(page), 'Ceiling Road')
    assert.equal((await savedWalk(page)).x, entries.find((s) => s !== entry).x - site.left)
  }
})

test('The viaduct takes a deliberate leap. A short hop stays below and a running drop returns to the road', async (t) => {
  const page = await desktop(t)
  const site = districts.get('edge')
  const deck = site.walks[0]
  for (const duration of [0, 50, 620]) {
    await approach(page, site, site.left + 284)
    await page.keyboard.down('d')
    if (duration) {
      await page.keyboard.down('Space')
      await advance(page, duration)
      await page.keyboard.up('Space')
    }
    await advance(page, 1280 - duration)
    await page.keyboard.up('d')
    await advance(page, 300)
    const rest = await savedWalk(page)
    assert.ok(rest.x > deck.left - site.left)
    assert.equal(rest.foot, duration === 620 ? deck.id : site.id)
  }
  await revisit(page)
  await advance(page, 1)
  assert.equal((await savedWalk(page)).foot, deck.id)
  await page.keyboard.down('ArrowRight')
  await advance(page, 150)
  await page.keyboard.press('ArrowDown')
  await advance(page, 850)
  await page.keyboard.up('ArrowRight')
  assert.equal((await savedWalk(page)).foot, site.id)
  await hold(page, 'ArrowLeft', 2570)
  const under = await savedWalk(page)
  assert.equal(under.foot, site.id)
  assert.ok(under.x < deck.left - site.left)
})

test('Holding Down catches a piling. A second press reaches the boards under it', async (t) => {
  const page = await desktop(t)
  const site = districts.get('sunset-lake')
  const pier = site.walks.find((w) => w.bay)
  const piling = site.steps.find((f) => f.gallery === pier).steps[1]
  const x = Math.round((piling.left + piling.right) / 2)
  await approach(page, site, x)
  await hold(page, 'ArrowDown', 1600)
  const rest = await savedWalk(page)
  assert.equal(rest.trail, pier.trail)
  assert.equal(rest.x, x - site.left)
  assert.equal(rest.foot, piling.id)
  await revisit(page)
  await advance(page, 1)
  await hold(page, 's', 1400)
  // A piling and its pier share a trail. Read the landing's own save,
  // before a lighting change or closing the page could overwrite it.
  const dock = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), walk)
  assert.equal(dock.foot, pier.id)
  assert.equal(dock.x, rest.x)
  assert.equal(dock.trail, rest.trail)
  await page.keyboard.press('r')
  await advance(page, 200)
  assert.equal((await savedWalk(page)).foot, pier.id)
  await approach(page, site, pier.bay.x, pier.trail)
  await hold(page, 's', 800)
  assert.equal(await action(page), 'Forgotten Coast')
  assert.equal((await savedWalk(page)).foot, pier.id)
})

test('The desktop entrance, wharf, ferry and return trip work with keys in the built page', async (t) => {
  const page = await desktop(t)
  const press = (code) => page.keyboard.press(code)
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [earlier, oldSave])
  assert.ok(await page.locator('#keys').isVisible())
  assert.equal(await action(page), null)
  // The first broken timber stops a walker. Jump from against its face
  // and step off the other side onto the wharf approach.
  await hold(page, 'd', 1450)
  assert.equal(await action(page), null)
  await page.keyboard.down('d')
  await hold(page, 'Space', 540)
  await advance(page, 1030)
  await page.keyboard.up('d')
  await advance(page, 140)
  assert.ok(await page.locator('#keys').isHidden())
  assert.equal(await action(page), null)
  await press('s')
  await advance(page, 1100)
  assert.equal((await state(page)).trail, 'Sunken Wharf')
  // The open decking is between the timber wall and the lantern hollow.
  // Turn west underneath the wall to reach the end of the pier.
  await hold(page, 'ArrowLeft', 3310)
  assert.equal(await action(page), 'Forgotten Coast')
  await press('e')
  await advance(page, 1250)
  assert.equal(await action(page), null)
  await press('r')
  await advance(page, 1)
  assert.equal((await state(page)).trail, 'Sunken Wharf')
  await hold(page, 'a', 3310)
  assert.equal(await action(page), 'Forgotten Coast')
  await press('e')
  await advance(page, rideSeconds.ferry * 1000 + 550)
  assert.equal((await state(page)).region, 'Forgotten Coast')
  assert.equal(await action(page), 'Sunset Lake')
  await press('n')
  assert.equal(await page.locator('#night').getAttribute('aria-label'), 'Sunset')
  await revisit(page)
  await advance(page, 1)
  assert.equal((await state(page)).region, 'Forgotten Coast')
  assert.ok(await page.locator('#scene.night').isVisible())
  assert.equal(await action(page), 'Sunset Lake')
  await press('ArrowUp')
  await advance(page, rideSeconds.ferry * 1000 + 550)
  assert.equal((await state(page)).trail, 'Sunken Wharf')
  await hold(page, 'd', 6100)
  assert.equal(await action(page), 'Sunset Lake')
  await press('e')
  await advance(page, 4100)
  assert.equal((await state(page)).trail, '')
  assert.equal(await action(page), 'Sunken Wharf')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await state(page)).phase, 'paused')
  await page.locator('#again').click()
  assert.equal((await state(page)).phase, 'confirm')
  await page.locator('#resume').click()
  assert.equal((await state(page)).region, 'Sunset Lake')
  assert.equal(await action(page), 'Sunken Wharf')
  await press('Escape')
  await page.locator('#again').click()
  await page.locator('#again').click()
  assert.ok(await page.locator('#keys').isVisible())
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), walk), null)
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), earlier), oldSave)
})

test('The first walk west leads into the bakery and back to the same doorstep', async (t) => {
  const page = await desktop(t)
  const shop = lake.homes.find((p) => p.plan === 'kiln')
  await walkWestFromStart(page, shop.x)
  assert.equal(await action(page), shop.name)
  await page.keyboard.press('e')
  await advance(page, 900)
  assert.equal((await state(page)).trail, shop.name)
  assert.equal(await action(page), 'Go outside')
  await page.keyboard.press('e')
  await advance(page, 900)
  assert.equal(await action(page), shop.name)
})

test('The pump lift takes a deliberate input each way and the front door closes behind it', async (t) => {
  const page = await desktop(t)
  const site = districts.get('waterworks')
  const shop = site.homes.find((p) => p.plan === 'well')
  const [run] = shop.levels
  await approach(page, site, shop.x)
  await page.keyboard.press('e')
  await advance(page, 900)
  const travel = Math.round((Math.abs(run.from) * 1000) / defaultMovement.speed)
  await hold(page, 'a', travel)
  assert.equal(await action(page), run.name)
  await page.keyboard.press('w')
  await advance(page, 2200)
  assert.equal(await action(page), 'Downstairs')
  await page.keyboard.press('s')
  await advance(page, 2200)
  assert.equal(await action(page), run.name)
  await hold(page, 'd', travel)
  await page.keyboard.press('e')
  await advance(page, 900)
  assert.equal(await action(page), shop.name)
})

test('Leaving during a flight restores the departure, even after a long walk from the last checkpoint', async (t) => {
  const page = await desktop(t)
  await walkWestFromStart(page, lake.stops.find((s) => s.kind === 'balloon').x)
  assert.equal(await action(page), 'The Harbour')
  await page.keyboard.press('e')
  await advance(page, 2460)
  assert.equal(await action(page), null)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const save = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), walk)
  assert.equal(save.id, 'sunset-lake')
  assert.deepEqual(save.seen, ['sunset-lake'])
  await revisit(page)
  await advance(page, 1)
  assert.equal(await action(page), 'The Harbour')
  await page.keyboard.press('e')
  await advance(page, rideSeconds.balloon * 1000 + 600)
  assert.equal((await state(page)).region, 'The Harbour')
})

test('A narrow desktop can jump, inspect the map, pause and walk without item or touch bindings', async (t) => {
  const page = await desktop(t, { viewport: { width: 530, height: 710 } })
  const press = (code) => page.keyboard.press(code)
  assert.equal(await page.locator('[data-key],#inventory,#bag').count(), 0)
  await press('i')
  await press('f')
  assert.ok(await page.locator('#keys').isVisible())
  const feet = () => page.locator('#avatar').evaluate((el) => parseFloat(el.style.top))
  const low = await feet()
  await page.keyboard.down('Space')
  await advance(page, 213)
  assert.ok((await feet()) < low - 3)
  await page.keyboard.up('Space')
  await advance(page, 940)
  await press('m')
  assert.equal((await state(page)).phase, 'map')
  assert.equal(await page.locator('#location').textContent(), 'Sunset Lake')
  await page.keyboard.down('ArrowRight')
  assert.equal(await page.locator('#location').textContent(), 'Twilight Ruins')
  await press('Home')
  assert.equal(await page.locator('#location').textContent(), 'Sunset Lake')
  await press('Escape')
  await advance(page, 7800)
  assert.equal((await state(page)).region, 'Sunset Lake')
  await page.keyboard.up('ArrowRight')
  await hold(page, 'ArrowLeft', 4260)
  assert.equal((await state(page)).region, 'Whispering Pines')
  await page.locator('#pause').click()
  assert.equal((await state(page)).phase, 'paused')
  await press('Escape')
  assert.equal((await state(page)).phase, 'playing')
})

test('Reduced motion holds a still environment and shortens the ride, with both landings accessible', async (t) => {
  const page = await desktop(t, { reducedMotion: 'reduce' })
  const picture = () => page.locator('#game').evaluate((canvas) => canvas.toDataURL())
  const first = await picture()
  await advance(page, 4000)
  assert.ok(first === (await picture()))
  await walkWestFromStart(page, lake.stops.find((s) => s.kind === 'balloon').x)
  assert.equal(await action(page), 'The Harbour')
  await page.keyboard.press('e')
  await advance(page, 350)
  assert.equal(await action(page), 'Sunset Lake')
  await page.keyboard.press('e')
  await advance(page, 350)
  assert.equal(await action(page), 'The Harbour')
  const cloud = districts.get('cloud')
  const gust = cloud.stops.find((s) => s.kind === 'wind' && s.ground.trail === 'Cloud Pier')
  await approach(page, cloud, gust.x, gust.ground.trail)
  await page.keyboard.press('e')
  for (let i = 0; i < 5; i++) {
    await advance(page, 83)
    const foot = await page.locator('#avatar').evaluate((avatar) => parseFloat(avatar.style.top))
    assert.ok(Math.abs(foot - 70) < 1, 'Camera lost the landing at ' + foot + '%')
  }
  assert.equal((await state(page)).trail, '')
})

test('Landing effects clear, the draftsman works independently and reduced motion holds the view', async (t) => {
  const page = await desktop(t)
  // The traveller is a separate canvas. Compare just the pictured world
  // at the same clock time after a standing jump and after standing still.
  const picture = () => page.locator('#game').evaluate((c) => c.toDataURL())
  for (const [id, x, trail] of [
    ['blank', 802],
    ['frames', 988],
    ['deadair', 923],
    ['samehill', 820],
    ['unfinished', 943],
    ['underside', 945, 'Ceiling Road'],
  ]) {
    const site = districts.get(id)
    let normal, settled
    for (const jump of [false, true]) {
      await approach(page, site, site.left + x, trail)
      if (jump) await page.keyboard.down('Space')
      await advance(page, 470)
      if (jump) await page.keyboard.up('Space')
      await advance(page, 820)
      const landed = await picture()
      await advance(page, 4040)
      const later = await picture()
      if (!jump) {
        normal = landed
        settled = later
      } else {
        if (id === 'unfinished') {
          assert.ok(normal === landed, 'The pencil followed a jump')
          assert.ok(normal !== settled, 'The pencil stopped drawing while the traveller stood still')
        } else assert.ok(normal !== landed, site.name + ' did not respond')
        assert.ok(settled === later, site.name + ' left a permanent mark')
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await approach(page, site, site.left + x, trail)
    const still = await picture()
    await hold(page, 'Space', 470)
    await advance(page, 850)
    assert.ok(still === (await picture()), site.name + ' kept moving')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
})

test('A phone in either orientation stays on the ordinary 404 and cannot load the playable chunk', async () => {
  for (const [width, height, ua] of [
    [390, 844, 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile'],
    [844, 390, 'Mozilla/5.0 (Linux; Android 15) Chrome/131.0.0.0 Mobile'],
    [412, 915, undefined],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, userAgent: ua })
    try {
      const scripts = []
      const errors = await serve(page, (file) => {
        if (file.endsWith('.js')) scripts.push(file)
      })
      await page.goto('https://site.test/404.html')
      await page.keyboard.press('e')
      await page.keyboard.press('d')
      await page.keyboard.press('m')
      assert.ok(await page.locator('#scene').isHidden())
      assert.ok(await page.locator('#fallback').isVisible())
      assert.equal(scripts.length, 1)
      assert.equal(await page.evaluate((k) => localStorage.getItem(k), walk), null)
      await page.getByRole('link', { name: 'Back to HermRetro' }).click()
      assert.equal(page.url(), 'https://site.test/')
      assert.deepEqual(errors, [])
    } finally {
      await page.close()
    }
  }
})

test('Reading reuses settled scenery across unchanged resizes and refreshes on night and resume', async (t) => {
  const page = await desktop(t)
  await hold(page, 'a', 180)
  await page.keyboard.press('j')
  await advance(page, 2300)
  const picture = () => page.locator('#game').evaluate((c) => c.toDataURL())
  const day = await picture()
  const copies = await page.evaluate(async () => {
    const ctx = document.querySelector('#game').getContext('2d')
    const draw = ctx.drawImage
    let count = 0
    ctx.drawImage = function (...args) {
      count++
      draw.apply(this, args)
    }
    for (let i = 0; i < 5; i++) window.dispatchEvent(new Event('resize'))
    await window.advance(50)
    await window.advance(50)
    ctx.drawImage = draw
    return count
  })
  assert.equal(copies, 0)
  assert.ok((await picture()) === day)
  await page.keyboard.press('n')
  await advance(page, 50)
  const night = await picture()
  assert.ok(night !== day)
  await page.setViewportSize({ width: 1024, height: 640 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await advance(page, 100)
  assert.equal(await page.locator('#game').evaluate((c) => c.width), 512)
  const resized = await picture()
  await page.keyboard.press('j')
  await advance(page, 100)
  assert.ok((await picture()) !== resized)
})

test('The prism ray crosses the workshop wall and fades after it lights the glass', async (t) => {
  const page = await desktop(t, { reducedMotion: 'reduce' })
  const bench = lake.wick.bench
  const save = {
    id: lake.id,
    x: bench.left + 18,
    foot: bench.id,
    trail: bench.trail,
    finds: ['bell', 'prism', 'wick-ebb'],
    dir: -1,
  }
  await page.goto(new URL('/', page.url()).href)
  await page.evaluate(([key, s]) => localStorage.setItem(key, JSON.stringify(s)), [walk, save])
  await visit(page)
  await advance(page, 100)
  assert.equal((await state(page)).trail, bench.trail)
  // The state machine can succeed while an opaque wall covers the ray.
  // Measure a horizontal streak just left of the traveller. Keep the
  // check independent of the palette and individual animation frames.
  const visible = () =>
    page.locator('#game').evaluate((canvas) => {
      const avatar = document.querySelector('#avatar')
      const x = Math.round((parseFloat(avatar.style.left) * canvas.width) / 100)
      const foot = Math.round((parseFloat(avatar.style.top) * canvas.height) / 100)
      const stripe = canvas.getContext('2d').getImageData(x - 140, foot - 26, 100, 12).data
      for (let y = 0; y < 12; y++) {
        let bright = 0
        for (let x = 0; x < 100; x++) {
          const i = 4 * (y * 100 + x)
          if (stripe[i] + stripe[i + 1] + stripe[i + 2] > 550) bright++
        }
        if (bright > 90) return true
      }
      return false
    })
  assert.ok(!(await visible()))
  await page.keyboard.press('2')
  await advance(page, 150)
  assert.ok(await visible())
  assert.ok((await savedWalk(page)).finds.includes('wick-fire'))
  await advance(page, 900)
  assert.ok(!(await visible()))
})
