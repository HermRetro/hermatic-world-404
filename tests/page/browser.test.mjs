import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { browserName } from '../../tools/browser.mjs'
import { arrive, revisit, visit } from '../helpers/site.mjs'
import { openSite, openRoad, reachCabin, playRoom } from '../helpers/game-page.mjs'

const campSave = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.world404.camp.v2')))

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

playtest(
  'World 4-04 returns to Sunset Lake with only campfire discoveries on reload and Back',
  async (t) => {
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
  },
)

playtest(
  'Revisiting the starting camp saves the cabin discovery, while pausing and respawning do not',
  async (t) => {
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
  },
)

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

playtest(
  'Campfire confirmation rises and expires, stays still with reduced motion and requires a save',
  async (t) => {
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
  },
)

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
  playtest(
    `With ${kind} storage a new game says so on the way to the second fire, and saves once it can`,
    async (t) => {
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
      const warnings = (all) =>
        all.filter(({ words }) => words === 'Could not save. Keep this tab open.')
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
    },
  )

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
  await controlsFit(page)
})

playtest('A new arrival can take the bucket at the rockfall on a narrow touch screen', async (t) => {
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

async function enterCabin(t) {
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
  return page
}

test('World 4-04 ignores scenery clicks and E only interacts in range', async (t) => {
  await enterCabin(t)
})

playtest(
  'The cabin discovery and a bridge note survive the walk back and viewport changes',
  async (t) => {
    const page = await enterCabin(t)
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
    await controlsFit(page)
  },
)

async function controlsFit(page) {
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
}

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
