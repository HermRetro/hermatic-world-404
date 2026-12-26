import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { browserName, launch } from '../../tools/browser.mjs'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { arrive, holdClock, patience, revisit, serve, visit } from '../helpers/site.mjs'

let browser
before(async () => {
  browser = await launch()
})
after(async () => {
  await browser?.close()
})

// Whatever the road can be shut with is open, for whoever walks far along it.
const openRoad = (page) =>
  page.addInitScript((found) => {
    const key = 'hermretro.world404.camp.v2'
    const game = { carts: [], fires: [], seen: [], errands: [], discoveries: [] }
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({ ...game, country: { found } }))
  }, allOpen)

const campSave = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')))

async function openSite(t, width, height, dpr = 1, controlTime = false, touch = false) {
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

test('World 4-04 keeps progress through map, focus and viewport changes until New game', async (t) => {
  const page = await openSite(t, 1280, 800, 1, true)
  await visit(page)
  assert.equal(await page.title(), 'Page not found – HermRetro')
  assert.equal(await page.getByRole('link', { name: 'HermRetro home' }).count(), 1)
  assert.equal(await page.getByRole('button', { name: 'Space to jump' }).count(), 1)
  const scene = page.locator('#scene')
  const steps = (n) =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await window.advance()
    }, n)
  await steps(1)
  await page.keyboard.down('d')
  await page.keyboard.down('Space')
  await steps(18)
  await page.keyboard.up('Space')
  await page.keyboard.up('d')
  await steps(6)
  assert.equal(await page.locator('#score, #counter').count(), 0)
  assert.equal(await page.locator('#scene.playing').count(), 1)
  await page.keyboard.press('m')
  assert.equal(await scene.getAttribute('data-phase'), 'map')
  const position = await page.locator('#avatar').boundingBox()
  assert.equal(await page.locator('#time').count(), 0)
  await steps(20)
  assert.deepEqual(await page.locator('#avatar').boundingBox(), position)
  await page.keyboard.press('Escape')
  assert.equal(await scene.getAttribute('data-phase'), 'playing')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal(await scene.getAttribute('data-phase'), 'paused')
  await steps(20)
  assert.deepEqual(await page.locator('#avatar').boundingBox(), position)
  await page.locator('#resume').click()
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.locator('#scene.playing').count(), 1)
  await page.locator('#map').click()
  await page.locator('#field').click()
  await page.locator('#field-text').fill('The bridge')
  await page.locator('#field-action').click()
  await page.locator('#field-back').click()
  assert.equal((await campSave(page)).notes.entries.length, 1)
  await page.locator('#again').click()
  assert.equal(await scene.getAttribute('data-phase'), 'confirm')
  await page.locator('#again').click()
  assert.deepEqual((await campSave(page)).notes, { entries: [], threads: [] })
  assert.equal(await page.locator('#scene.playing').count(), 0)
})

test('World 4-04 returns to Sunset Lake with only campfire discoveries on reload and Back', async (t) => {
  const page = await openSite(t, 390, 844, 1, true)
  await openRoad(page)
  const scene = page.locator('#scene')
  await visit(page)
  const start = await page.locator('#avatar').boundingBox()
  async function checkStart() {
    assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
    assert.equal(await scene.getAttribute('data-phase'), 'playing')
    assert.equal(await page.locator('#scene.playing').count(), 0)
    assert.deepEqual(await page.locator('#avatar').boundingBox(), start)
    assert.deepEqual((await campSave(page)).fires, saved)
    assert.ok(await page.locator('#journal').isHidden())
  }
  async function walk() {
    await page.evaluate(() => window.advance())
    await page.keyboard.down('d')
    await page.evaluate(async () => {
      for (let i = 0; i < 36; i++) await window.advance(250)
    })
    assert.equal(await scene.getAttribute('data-region'), 'Twilight Ruins')
    const atFire = await campSave(page)
    // The starting fire is always lit, including in a save that omits it.
    assert.equal(new Set([...atFire.fires, 'main:0']).size, 3)
    await page.evaluate(async () => {
      for (let i = 0; i < 4; i++) await window.advance(250)
    })
    await page.keyboard.up('d')
    const past = await campSave(page)
    assert.deepEqual(
      past.seen,
      atFire.seen,
      'what she walked past stays out of the save until the next fire',
    )
    return atFire.fires
  }
  const saved = await walk()
  await revisit(page)
  await checkStart()
  await walk()
  await page.locator('#home').click()
  await page.waitForURL('https://site.test/')
  await page.goBack()
  await arrive(page)
  await checkStart()
  // Browser automation may disable the back/forward cache. Exercise its event explicitly.
  await walk()
  await page.keyboard.press('m')
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  )
  await checkStart()
  await page.keyboard.press('m')
  assert.match(await page.locator('#stats').textContent(), /3\/14 fires/)
  await page.locator('#again').click()
  await page.locator('#resume').click()
  await revisit(page)
  await checkStart()
  await page.keyboard.press('m')
  await page.locator('#again').click()
  await page.locator('#again').click()
  await revisit(page)
  assert.deepEqual((await campSave(page)).fires, ['main:0'])
})

test('Revisiting the starting camp saves the cabin discovery, while pausing and respawning do not', async (t) => {
  const page = await openSite(t, 1280, 800, 1, true)
  await visit(page)
  await page.evaluate(() => window.advance())
  await reachCabin(page)
  await page.keyboard.press('e')
  await page.evaluate(() => window.advance())
  assert.equal(await page.locator('[data-key=use]').textContent(), 'Leave')
  await page.keyboard.press('m')
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  await page.evaluate(async () => {
    for (let i = 0; i < 4; i++) await window.advance(250)
  })
  await page.keyboard.press('e')
  await page.evaluate(() => window.advance())
  await page.keyboard.down('d')
  await page.evaluate(async () => {
    for (let i = 0; i < 37; i++) await window.advance()
  })
  await page.keyboard.up('d')
  const saved = await campSave(page)
  assert.ok(saved.discoveries.includes('cabin'))
  assert.ok(!('coins' in saved))
  await page.keyboard.press('r')
  await page.evaluate(() => window.advance(250))
  await page.evaluate(() => window.advance(250))
  await revisit(page)
  assert.deepEqual((await campSave(page)).discoveries, saved.discoveries)
  assert.deepEqual((await campSave(page)).seen, saved.seen)
})

test('An old full purse stays in the save when she draws on the new map', async (t) => {
  const page = await openSite(t, 320, 568, 1, true, true)
  const archive = new URL('../game/saves/0.0.5.json', import.meta.url)
  const { save } = JSON.parse(readFileSync(archive, 'utf8'))['all there was to find']
  await page.evaluate(
    (save) => localStorage.setItem('hermretro.world404.camp.v2', JSON.stringify(save)),
    save,
  )
  await visit(page)
  await page.locator('#map').tap()
  await page.locator('#location small').filter({ hasText: 'Trail & voyage 100%' }).waitFor()
  assert.equal(await page.locator('#stats').textContent(), '5/5 cartridges · 14/14 fires')
  assert.doesNotMatch(await page.locator('#journal').innerText(), /coins?/i)
  await page.locator('#field').tap()
  await page.locator('#sketch').tap()
  await page.locator('#field-action').tap()
  const stored = await campSave(page)
  assert.ok(stored.notes.entries[0].sketch)
  for (const [field, value] of Object.entries(save)) assert.deepEqual(stored[field], value, field)
  await revisit(page)
  await page.locator('#map').tap()
  await page.locator('#field').tap()
  await page.locator('#drawing').waitFor()
})

test('The hidden game starts and opens the map without canvas readback', async (t) => {
  const page = await openSite(t, 960, 540, 1, true)
  await page.addInitScript(() => {
    CanvasRenderingContext2D.prototype.getImageData = () => {
      throw new DOMException('Canvas readback unavailable', 'InvalidStateError')
    }
  })
  const { move } = await playRoom(page)
  const scene = page.locator('#scene')
  assert.equal(await scene.getAttribute('data-region'), 'Sunset Lake')
  await move(115)
  await page.locator('#map').click()
  assert.equal(await scene.getAttribute('data-phase'), 'map')
  assert.ok(await page.locator('#journal').isVisible())
})

test('Campfire confirmation rises and expires, stays still with reduced motion and requires a save', async (t) => {
  const page = await openSite(t, 390, 844, 2, true, true)
  const sample = (ms) =>
    page.evaluate(async (ms) => {
      await window.advance(ms)
      const canvas = document.querySelector('#game')
      const { width, height } = canvas
      const { data } = canvas.getContext('2d').getImageData(0, 0, width, height)
      // Read the checkmark and the bright core of the flare from the rendered pixels.
      let checkY = null,
        flare = false
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] !== 255 || data[i + 3] !== 255) continue
        if (data[i + 1] === 218 && data[i + 2] === 86) checkY = Math.floor(i / (4 * width))
        if (data[i + 1] === 248 && data[i + 2] === 188) flare = true
      }
      return { checkY, flare }
    }, ms)
  const { camps, spawnX } = await import('../../src/trails/atlas.js')
  const { speed } = await import('../../src/game/index.js')
  const travel = ((camps.find((p) => p.fire.x > spawnX).fire.x - spawnX) / speed) * 1000
  const arrive = async () => {
    await page.keyboard.down('d')
    await page.evaluate(async (ms) => {
      for (; ms > 250; ms -= 250) await window.advance(250)
      await window.advance(ms)
    }, travel)
    await page.keyboard.up('d')
    return sample(200)
  }
  const idle = { checkY: null, flare: false }
  await visit(page)
  assert.deepEqual(await sample(50), idle)
  const lit = await arrive()
  assert.ok(lit.flare && lit.checkY !== null)
  await sample(250)
  const rising = await sample(250)
  assert.ok(!rising.flare && rising.checkY !== null && rising.checkY < lit.checkY)
  await sample(250)
  assert.deepEqual(await sample(250), idle)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await revisit(page)
  assert.deepEqual(await sample(50), idle)
  const still = await arrive()
  assert.ok(!still.flare && still.checkY !== null)
  assert.deepEqual(await sample(250), still)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await revisit(page)
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }
    window.advance()
  })
  assert.deepEqual(await arrive(), idle)
})

// Two kinds of storage that take nothing, for as long as `window.blocked` says so.
const blockedStorages = {
  full: () => {
    const { setItem } = Storage.prototype
    Storage.prototype.setItem = function (name, text) {
      if (window.blocked) throw new DOMException('Full', 'QuotaExceededError')
      setItem.call(this, name, text)
    }
  },
  forbidden: () => {
    const { get } = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      get() {
        if (window.blocked) throw new DOMException('Blocked', 'SecurityError')
        return get.call(window)
      },
    })
  },
}
for (const [kind, block] of Object.entries(blockedStorages))
  test(`With ${kind} storage a new game says so on the way to the second fire, and saves once it can`, async (t) => {
    const page = await openSite(t, 960, 540, 1, true)
    await page.addInitScript(block)
    await visit(page)
    await page.evaluate(() => {
      window.blocked = true
      window.signs = []
    })
    // Notes for how many frames each sign was to be read.
    const pass = (frames) =>
      page.evaluate(async (frames) => {
        for (let i = 0; i < frames; i++) {
          await window.advance(50)
          const words = document.querySelector('#area').textContent
          const last = window.signs.at(-1)
          if (last?.words === words) last.frames++
          else window.signs.push({ words, frames: 1 })
        }
      }, frames)
    const walk = async (key, frames) => {
      await page.keyboard.down(key)
      await pass(frames)
      await page.keyboard.up(key)
      await pass(3)
    }
    const signs = () => page.evaluate(() => window.signs.splice(0))
    const warnings = (all) => all.filter(({ words }) => words === 'Could not save. Keep this tab open.')
    // To the bridge and back to the fire on the shore, where the opening still has the picture.
    await walk('d', 14)
    await walk('a', 19)
    await pass(100)
    assert.deepEqual(warnings(await signs()), [])
    await walk('d', 79)
    await pass(80)
    const seen = await signs()
    assert.ok(warnings(seen)[0]?.frames >= 70, JSON.stringify(seen))
    assert.ok(!seen.some(({ words }) => words === 'Checkpoint'), JSON.stringify(seen))

    await page.evaluate(() => (window.blocked = false))
    await pass(240)
    await revisit(page)
    assert.ok((await campSave(page)).fires.includes('main:8'))
  })

test('World 4-04 can run and jump with two independent touches', async (t) => {
  if (browserName !== 'chromium') return t.skip('Multi-touch injection uses Chromium CDP')
  const page = await openSite(t, 390, 844, 2, true, true)
  await visit(page)
  const client = await page.context().newCDPSession(page)
  const point = async (key, id) => {
    const box = await page.locator('[data-key=' + key + ']').boundingBox()
    return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const touch = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints })
  const right = await point('right', 1)
  const jump = await point('jump', 2)
  await page.evaluate(() => window.advance())
  await touch('touchStart', right)
  await touch('touchStart', right, jump)
  await page.evaluate(async () => {
    for (let i = 0; i < 18; i++) await window.advance()
  })
  await touch('touchEnd', jump)
  assert.equal(await page.locator('.down').getAttribute('data-key'), 'right')
  await touch('touchEnd', right)
  await page.evaluate(async () => {
    for (let i = 0; i < 6; i++) await window.advance()
  })
  assert.equal(await page.locator('.down').count(), 0)
  const crossing = await page.locator('#avatar').boundingBox()
  await page.keyboard.press('r')
  assert.notDeepEqual(await page.locator('#avatar').boundingBox(), crossing)
  assert.equal(await page.locator('#scene.playing').count(), 1)
})

test('A new arrival can take the bucket at the rockfall on a narrow touch screen', async (t) => {
  const page = await openSite(t, 320, 568, 1, true, true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit(page)
  await page.evaluate(() => window.advance())
  const right = await page.locator('[data-key=right]').boundingBox()
  await page.mouse.move(right.x + right.width / 2, right.y + right.height / 2)
  await page.mouse.down()
  await page.evaluate(async () => {
    for (let i = 0; i < 34; i++) await window.advance(250)
  })
  await page.mouse.up()
  await page.evaluate(() => window.advance(250))
  const use = page.locator('[data-key=use]')
  assert.equal(await use.textContent(), 'Down')
  await use.tap()
  await page.evaluate(async () => {
    for (let i = 0; i < 30; i++) await window.advance(250)
  })
  await page.locator('#map').tap()
  await page.locator('#field').tap()
  await page.locator('#field-action').tap()
  const { notes } = await campSave(page)
  assert.equal(notes.entries[0].place, 'Sunken Wharf')
})

async function reachCabin(page) {
  await page.keyboard.down('a')
  await page.evaluate(async () => {
    for (let i = 0; i < 18; i++) await window.advance()
  })
  await page.keyboard.up('a')
  await page.evaluate(() => window.advance())
}

test('World 4-04 ignores scenery clicks and E only interacts in range', async (t) => {
  const page = await openSite(t, 1280, 800, 1, true)
  await visit(page)
  await page.evaluate(() => window.advance())
  assert.equal(await page.getByRole('button', { name: 'Explore' }).count(), 0)
  await page.mouse.click(980, 470)
  await page.keyboard.press('e')
  await page.evaluate(async () => {
    for (let i = 0; i < 10; i++) await window.advance()
  })
  assert.equal(await page.locator('#scene.playing').count(), 0)
  await reachCabin(page)
  assert.ok(await page.locator('[data-key=use]').isHidden())
  await page.keyboard.press('e')
  await page.evaluate(() => window.advance())
  assert.equal(await page.locator('[data-key=use]').textContent(), 'Leave')
  await page.evaluate(async () => {
    for (let i = 0; i < 4; i++) await window.advance(250)
  })
  await page.keyboard.press('e')
  await page.evaluate(() => window.advance())
  // From the door, head back across the bridge.
  await page.keyboard.down('d')
  await page.evaluate(async () => {
    for (let i = 0; i < 36; i++) await window.advance()
  })
  await page.keyboard.up('d')
  await page.keyboard.press('m')
  await page.locator('#field').click()
  await page.locator('#field-action').click()
  const { notes, discoveries } = await campSave(page)
  const [{ x }] = notes.entries
  assert.ok(x >= 157 && x <= 345, 'standing on the bridge at ' + x)
  assert.ok(discoveries.includes('cabin'))
  await page.locator('#field-back').click()
  await page.locator('#resume').click()
  for (const [width, height] of [
    [390, 844],
    [568, 320],
    [3440, 1440],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    const boxes = await page
      .locator('.pad button:visible,#avatar')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
    for (const a of boxes) {
      assert.ok(
        a.left >= 0 && a.right <= width && a.top >= 0 && a.bottom <= height,
        JSON.stringify({ width, height, a }),
      )
      for (const b of boxes)
        if (a !== b)
          assert.ok(
            a.left >= b.right || a.right <= b.left || a.bottom <= b.top || a.top >= b.bottom,
            JSON.stringify({ width, height, a, b }),
          )
    }
  }
})
test('Touch actions come beside the down arrow and jump, which stay, and scenery taps do nothing', async (t) => {
  const page = await openSite(t, 390, 844, 2, true, true)
  await visit(page)
  const use = page.locator('[data-key=use]')
  const drop = page.locator('[data-key=drop]')
  const jump = page.locator('[data-key=jump]')
  const position = await jump.boundingBox()
  assert.ok(await use.isHidden())
  assert.ok(await drop.isVisible())
  await page.evaluate(() => window.advance())
  await page.touchscreen.tap(330, 530)
  await page.evaluate(() => window.advance(250))
  assert.equal(await page.locator('#scene.playing').count(), 0)
  await reachCabin(page)
  assert.ok(await drop.isVisible())
  assert.ok(await use.isVisible())
  assert.deepEqual(await jump.boundingBox(), position)
  await page.getByRole('button', { name: 'Enter', exact: true }).tap()
  await page.evaluate(() => window.advance())
  assert.equal(await use.textContent(), 'Leave')
  await page.setViewportSize({ width: 568, height: 320 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await page.getByRole('button', { name: 'Leave', exact: true }).tap()
  await page.evaluate(() => window.advance())
  assert.equal(await use.textContent(), 'Enter')
  await page.keyboard.press('r')
  assert.ok(await use.isHidden())
  assert.ok(await drop.isVisible())
})

test('A finger that slides from Down to Right crawls, and lets go of both', async (t) => {
  const page = await openSite(t, 844, 390, 2, true, true)
  await visit(page)
  await page.evaluate(() => window.advance())
  const held = () =>
    page.locator('[data-key].down').evaluateAll((all) => all.map((one) => one.dataset.key).sort())
  const fire = (type, name) =>
    page.locator('[data-key=' + name + ']').evaluate((target, type) => {
      const { x, y, width, height } = target.getBoundingClientRect()
      const from = document.querySelector('[data-key=drop]')
      from.setPointerCapture = () => {}
      const where = { clientX: x + width / 2, clientY: y + height / 2, pointerId: 7, bubbles: true }
      from.dispatchEvent(new PointerEvent(type, where))
    }, type)
  await fire('pointerdown', 'drop')
  assert.deepEqual(await held(), ['drop'])
  await fire('pointermove', 'right')
  assert.deepEqual(await held(), ['drop', 'right'])
  await fire('pointermove', 'jump')
  assert.deepEqual(await held(), ['drop', 'jump'])
  await fire('pointerup', 'right')
  assert.deepEqual(await held(), [])
})

test('A thumb that holds E presses Jump as well, and goes on holding E', async (t) => {
  const page = await openSite(t, 390, 844, 2, true, true)
  await visit(page)
  await page.evaluate(() => window.advance())
  const held = () =>
    page.locator('[data-key].down').evaluateAll((all) => all.map((one) => one.dataset.key).sort())
  const fire = (type, name) =>
    page.locator('[data-key=' + name + ']').evaluate((target, type) => {
      const use = document.querySelector('[data-key=use]')
      const { x, y, width, height } = target.getBoundingClientRect()
      use.setPointerCapture = () => {}
      const where = { clientX: x + width / 2, clientY: y + height / 2, pointerId: 7, bubbles: true }
      use.dispatchEvent(new PointerEvent(type, where))
    }, type)
  await fire('pointerdown', 'use')
  await fire('pointermove', 'jump')
  assert.deepEqual(await held(), ['jump', 'use'])
  await fire('pointermove', 'use')
  assert.deepEqual(await held(), ['use'])
  await fire('pointermove', 'drop')
  assert.deepEqual(await held(), ['use'], 'Down on the way to Jump is not pressed')
  await fire('pointerup', 'jump')
  assert.deepEqual(await held(), [])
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

async function playRoom(page) {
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

test('Touch interior controls open the bookcase, descend and return without a save', async (t) => {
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

test('All interiors render from the trail and the telescope pans, pauses and closes', async (t) => {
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

test('Lantern Hollow streams between the lake, waterfall and wharf without a warp or early save', async (t) => {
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
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')))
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
})

test('Lantern Hollow touch controls survive rotation, a dive, a map visit and a reset', async (t) => {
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
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')))
  assert.ok(state.discoveries.includes('hollow:pearl'))
})

test('Canvas renderer keeps water moving, cellar lights hidden and the ladder clear', async (t) => {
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

test('Moonstep Pool on touch keeps its exit at sunset and only persists at a camp', async (t) => {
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

test('The Sunset Lake voyage plays from the real page and saves a repair through reload', async (t) => {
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
})

test(
  'Forest, waterfall and railway rides work in both directions with repeated and reduced-motion input',
  { timeout: 240000 },
  async (t) => {
    const page = await openSite(t, 960, 540, 1, true)
    await openRoad(page)
    const { move, press, tick } = await playRoom(page)
    const { ledges, spawnX, regions } = await import('../../src/trails/atlas.js')
    const scene = page.locator('#scene')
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
      assert.equal(await scene.getAttribute('data-region'), regions[to.region].name)
      // In the snowshed she gets off past the station, right before the way down into the clockwork.
      if (to.key === 'main:57') await move(-32)
    }
    const area = page.locator('#area')
    let x = spawnX
    for (const site of ledges.filter((s) => !s.trail && s.door !== null)) {
      await move(site.x - x)
      x = site.x
      const other = ledges[site.door]
      await ride(other)
      await preference('reduce')
      await ride(site)
      assert.equal(await area.textContent(), regions[site.region].name)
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
