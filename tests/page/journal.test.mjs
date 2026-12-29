// The map, the shelf, the live region and the keys of the lands, in the real page.
import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout } from 'node:timers/promises'
import { browserName, launch } from '../../tools/browser.mjs'
import { serveBench } from '../helpers/bench-site.mjs'
import { arrive, holdClock, patience, serve, visit } from '../helpers/road-site.mjs'
import bench, { everywhere } from '../lands/benches/interface.js'

const [left, top] = bench.at
const papers = ['page:nell-1', 'page:nell-2', 'letter:toma', 'tape:lullaby']
const saved = 'hermretro.world404.camp.v2'

let browser
before(async () => {
  browser = await launch()
})
after(() => browser?.close())

/** Puts her into the bench. `col` is the square she stands on. */
async function enter(t, options = {}) {
  const { width = 390, height = 844, touch = true, col = 12, found = papers, seen = [] } = options
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch && browserName !== 'firefox',
    reducedMotion: options.still ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(patience)
  const errors = await serveBench(page)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await holdClock(page)
  await page.goto('https://site.test/404.html')
  await arrive(page)
  await page.evaluate((all) => window.bench.enter(...all), [left + col * 16, top + 240, found, seen])
  const run = (n) =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await window.advance()
    }, n)
  await run(20)
  return { page, run }
}

const active = (page) =>
  page.evaluate(() => document.activeElement.dataset.id ?? document.activeElement.id)
const look = (page) => page.locator('#chart').evaluate((el) => el.toDataURL())
const inside = async (page, selector, { width, height }) => {
  const boxes = await page
    .locator(selector)
    .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()))
  assert.ok(boxes.length, selector)
  for (const b of boxes)
    assert.ok(
      b.left >= 0 && b.top >= 0 && b.right <= width && b.bottom <= height,
      selector + ' ' + width,
    )
}

test('The map moves, comes closer and goes home with the keyboard alone', async (t) => {
  const { page } = await enter(t, { width: 1280, height: 720, touch: false, seen: everywhere })
  await page.keyboard.press('m')
  assert.equal(await active(page), 'resume')
  assert.equal(await page.locator('#location').textContent(), 'The Bench · Front Room')
  const first = await look(page)
  await page.keyboard.press('ArrowLeft')
  assert.notEqual(await look(page), first)
  await page.keyboard.press('Home')
  assert.equal(await look(page), first)
  await page.keyboard.press('-')
  const far = await look(page)
  assert.notEqual(far, first)
  for (let i = 0; i < 6; i++) await page.keyboard.press('-')
  assert.ok(await page.getByRole('button', { name: 'Farther' }).isDisabled())
  for (let i = 0; i < 3; i++) await page.keyboard.press('+')
  assert.equal(await look(page), first)
  // Backwards from Continue: the shelf as one stop, the three lenses, the map itself.
  const stops = []
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Shift+Tab')
    stops.push(await active(page))
  }
  assert.deepEqual(stops, ['nell', 'here', 'farther', 'nearer', 'chart'])
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#journal').isHidden())
})

test('What stands on the shelf opens, turns and goes back, and she stands where she took it', async (t) => {
  const { page, run } = await enter(t, { width: 1280, height: 720, touch: false })
  await page.keyboard.press('m')
  await page.keyboard.press('Shift+Tab')
  const chart = await look(page)
  await page.keyboard.press('ArrowRight')
  assert.equal(await active(page), 'letter:toma')
  assert.equal(await look(page), chart, 'the arrows belong to the shelf there')
  await page.keyboard.press('Home')
  await page.keyboard.press('Enter')
  assert.equal(await active(page), 'turn')
  assert.match(await page.locator('#told').textContent(), /^Side 1 of 2\./)
  await page.keyboard.press('Enter')
  assert.match(await page.locator('#told').textContent(), /^Side 2 of 2\./)
  assert.equal(await active(page), 'away')
  await page.keyboard.press('a')
  assert.match(await page.locator('#told').textContent(), /^Side 1 of 2\./)
  await page.keyboard.press('Escape')
  assert.equal(await active(page), 'nell')
  assert.ok(await page.locator('#chart').isVisible())
  await page.keyboard.press('Enter')
  await page.keyboard.press('e')
  await page.keyboard.press('e')
  assert.equal(await active(page), 'nell')
  await page.keyboard.press('m')
  assert.ok(await page.locator('#journal').isHidden())
  assert.equal(await page.evaluate(() => window.bench.game.wild.paper), null)
  await run(3)
  assert.equal(await page.locator('#scene').getAttribute('data-phase'), 'playing')
})

test('A paper from the shelf survives a turned phone and works with a finger', async (t) => {
  const { page, run } = await enter(t)
  await page.locator('#map').tap()
  await page.getByRole('button', { name: /^Nell/ }).tap()
  await run(3)
  await page.setViewportSize({ width: 844, height: 390 })
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  assert.match(await page.locator('#told').textContent(), /^Side 1 of 2\./)
  await inside(page, '#leaves button', { width: 844, height: 390 })
  await page.touchscreen.tap(600, 200)
  assert.match(await page.locator('#told').textContent(), /^Side 2 of 2\./)
  await page.touchscreen.tap(100, 200)
  assert.match(await page.locator('#told').textContent(), /^Side 1 of 2\./)
  await page.getByRole('button', { name: 'Put away' }).tap()
  assert.ok(await page.locator('#chart').isVisible())
})

test('A finger moves the map and two look closer', async (t) => {
  const { page } = await enter(t, { seen: everywhere })
  await page.locator('#map').tap()
  const client = await page.context().newCDPSession(page)
  const touch = (type, ...points) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id })),
    })
  const box = await page.locator('#chart').boundingBox()
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  const first = await look(page)
  await touch('touchStart', [x, y])
  await touch('touchMove', [x + 60, y])
  await touch('touchEnd')
  assert.notEqual(await look(page), first)
  await page.getByRole('button', { name: 'Where she is' }).tap()
  assert.equal(await look(page), first)
  await touch('touchStart', [x - 30, y], [x + 30, y])
  await touch('touchMove', [x - 55, y], [x + 55, y])
  await touch('touchMove', [x - 90, y], [x + 90, y])
  await touch('touchEnd')
  assert.ok(await page.getByRole('button', { name: 'Closer' }).isDisabled())
})

test('Everything in the journal has its place on every screen, also with a full shelf', async (t) => {
  const tunes = ['lullaby', 'homeward', 'errand', 'nightwatch']
  const people = ['toma', 'fen', 'una', 'mott', 'ren', 'hob', 'osa', 'ada', 'bram', 'ash', 'ori']
  const found = [
    ...papers,
    ...tunes.map((name) => 'tape:' + name),
    ...people.map((name) => 'letter:' + name),
  ]
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [568, 320],
    [1280, 720],
    [3440, 1440],
  ]) {
    const { page } = await enter(t, { width, height, touch: width < 900, found, seen: everywhere })
    await page.locator('#map').click()
    await inside(page, '#journal, #chart, #lenses button, #shelf, #choices button', { width, height })
    const { height: tall } = await page.locator('#chart').boundingBox()
    assert.ok(tall >= 88, [width, height, tall].join())
    const names = await page
      .locator('#journal button')
      .evaluateAll((all) => all.map((el) => el.getAttribute('aria-label') ?? el.textContent.trim()))
    assert.ok(names.every(Boolean))
    // No count and no share of anything new.
    assert.equal(await page.locator('#stats').textContent(), '0/5 cartridges · 1/14 fires')
  }
})

test('With all rooms seen the map answers at once', async (t) => {
  const { page } = await enter(t, { width: 1280, height: 720, touch: false, seen: everywhere })
  await page.evaluate(() => Object.assign(window.bench.game.hero, { x: 3000, y: 900 }))
  await page.keyboard.press('m')
  const slowest = await page.evaluate(() => {
    const times = []
    for (const code of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'])
      for (let i = 0; i < 12; i++) {
        const from = performance.now()
        document
          .querySelector('#journal')
          .dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }))
        times.push(performance.now() - from)
      }
    return times.sort((a, b) => a - b)[Math.floor(times.length * 0.8)]
  })
  // About a frame, with much to spare for a busy computer.
  assert.ok(slowest < 40, String(slowest))
})

test('In the lands every key stays under its thumb and none of them covers her', async (t) => {
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [412, 915],
    [568, 320],
    [844, 390],
    [600, 700],
  ]) {
    const { page, run } = await enter(t, { width, height, col: 20 })
    const boxes = () =>
      page
        .locator('.pad button')
        .evaluateAll((all) => all.map((el) => [el.dataset.key, el.getBoundingClientRect().toJSON()]))
    const use = page.locator('[data-key=use]')
    const before = Object.fromEntries(await boxes())
    assert.ok(await use.evaluate((el) => el.classList.contains('pale')))
    assert.equal(await use.getAttribute('aria-disabled'), 'true')
    for (const [key, b] of Object.entries(before)) {
      assert.ok(b.width >= 40 && b.height >= 40, [key, width, b.width, b.height].join())
      assert.ok(b.left >= 0 && b.right <= width && b.bottom <= height, key + width)
      for (const [other, a] of Object.entries(before))
        if (other !== key)
          assert.ok(
            a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top,
            [key, other, width, height].join(),
          )
    }
    // To the crate, whatever it takes: only the colour and the word of E change.
    await page.evaluate((x) => (window.bench.game.hero.x = x), left + 22.5 * 16)
    await run(2)
    assert.equal(await use.textContent(), 'Lift')
    assert.ok(await use.evaluate((el) => !el.classList.contains('pale')))
    assert.deepEqual(Object.fromEntries(await boxes()), before)
    // As low as the camera ever lets her fall.
    const clear = async (how) => {
      const covered = await page.evaluate(() => {
        const { width: W, height: H } = document.querySelector('#game')
        const { clientWidth, clientHeight } = document.querySelector('#scene')
        const style = document.querySelector('#avatar').style
        const x = (parseFloat(style.left) / 100) * clientWidth
        const y = (parseFloat(style.top) / 100) * clientHeight
        const [wide, tall] = [(8 * clientWidth) / W, (34 * clientHeight) / H]
        return [...document.querySelectorAll('.pad button')].flatMap((el) => {
          const b = el.getBoundingClientRect()
          const over = b.left < x + wide && b.right > x - wide && b.top < y && b.bottom > y - tall
          return over ? [el.dataset.key] : []
        })
      })
      assert.deepEqual(covered, [], [how, width, height].join())
    }
    await clear('standing')
    await page.evaluate((x) => Object.assign(window.bench.game.hero, { x, y: 6400 }), left + 20 * 16)
    for (let i = 0; i < 16; i++) {
      await run(1)
      await clear('falling')
    }
  }
})

test('E and Down can be held with two thumbs, and a load goes down at her feet', async (t) => {
  const { page, run } = await enter(t, { col: 22.5 })
  const client = await page.context().newCDPSession(page)
  const point = async (key, id) => {
    const b = await page.locator('[data-key=' + key + ']').boundingBox()
    return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }
  const touch = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints })
  const carries = () => page.evaluate(() => !!window.bench.game.wild.carried)
  const [use, down] = [await point('use', 1), await point('drop', 2)]
  await touch('touchStart', use)
  await run(2)
  await touch('touchEnd')
  await run(4)
  assert.ok(await carries())
  await touch('touchStart', down)
  await touch('touchStart', down, use)
  const pressed = await page.locator('.down').evaluateAll((all) => all.map((el) => el.dataset.key))
  assert.deepEqual(pressed.sort(), ['drop', 'use'])
  await run(3)
  await touch('touchEnd')
  await run(4)
  assert.equal(await carries(), false)
  assert.equal(await page.locator('.down').count(), 0)
})

test('Ropes can be climbed with a finger', async (t) => {
  const { page, run } = await enter(t, { col: 34.5 })
  assert.ok(await page.getByRole('button', { name: 'Climb or enter' }).isVisible())
  const b = await page.locator('[data-key=up]').boundingBox()
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await run(2)
  assert.ok(await page.evaluate(() => !!window.bench.game.hero.hold))
})

test('A sign and a paper of the world are told once, in the one place for it', async (t) => {
  const { page, run } = await enter(t, { width: 1280, height: 720, touch: false, col: 12, still: true })
  assert.equal(await page.getByRole('status').count(), 1)
  assert.equal(await page.locator('#words').textContent(), 'Mind the step')
  await page.evaluate(() => {
    window.told = []
    new MutationObserver(() => window.told.push(document.querySelector('#words').textContent)).observe(
      document.querySelector('#words'),
      { childList: true, characterData: true, subtree: true },
    )
    const w = window.bench.game.wild
    w.say(['One.', 'Two.'])
  })
  await run(200)
  await page.evaluate(() => window.bench.game.wild.say('Not for her.', null, { murmur: true }))
  await run(20)
  assert.deepEqual(await page.evaluate(() => window.told), ['One. Two.'])
})

test('A page that is put out of sight has saved what she found, and nothing else', async (t) => {
  const { page, run } = await enter(t, { found: ['page:nell-1'] })
  await run(5)
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), saved), null)
  await page.evaluate(() => {
    window.bench.game.carts.add(1)
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const data = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), saved)
  assert.ok(data.country.found.includes('page:nell-1'))
  assert.ok(data.country.seen.includes('interface:0,0'))
  assert.deepEqual(data.carts, [], 'the old road is only saved at a fire')
})

test('In the export the map and the shelf arrive when the journal opens, and a save is read then', async (t) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(patience)
  let late = false
  const asked = []
  const errors = await serve(page, (name) => {
    if (late && name.endsWith('.js')) asked.push(name)
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.addInitScript(
    ([key, country]) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({
            coins: [],
            carts: [],
            fires: [],
            seen: [],
            errands: [],
            discoveries: [],
            country,
          }),
        )
    },
    [saved, { found: ['letter:toma'], seen: ['burrows:0,0', 'burrows:1,0'] }],
  )
  await holdClock(page)
  await visit(page)
  await page.waitForLoadState('networkidle')
  late = true
  await page.keyboard.press('m')
  await page.locator('#chart[data-drawn=yes]').waitFor()
  await page.getByRole('button', { name: 'Toma' }).waitFor()
  await page.waitForLoadState('networkidle')
  // The journal and the burrows, which lie too far from the lake to be here already.
  assert.ok(asked.length >= 2, asked.join())
  const once = asked.length
  await page.keyboard.press('Escape')
  await page.evaluate(() => window.advance())
  await page.keyboard.press('m')
  await page.waitForLoadState('networkidle')
  assert.equal(asked.length, once)
})

test('Without a connection the journal still shows the old road and closes', async (t) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  t.after(() => page.close())
  let cut = false
  await serve(page, (name) => !(cut && name.endsWith('.js')))
  await page.addInitScript((key) => {
    localStorage.setItem(
      key,
      JSON.stringify({
        coins: [],
        carts: [],
        fires: [],
        seen: [],
        country: { found: [], seen: ['burrows:0,0'] },
      }),
    )
  }, saved)
  await holdClock(page)
  await visit(page)
  await page.waitForLoadState('networkidle')
  cut = true
  await page.keyboard.press('m')
  await page.locator('#chart:not(.world)').waitFor()
  assert.match(await page.locator('#stats').textContent(), /fires/)
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#journal').isHidden())
})

test('At a fire the button for Up is lit until she has let the hours go by once', async (t) => {
  const { page, run } = await enter(t, { col: 3.5 })
  const lit = () => page.locator('[data-key="up"].ready').count()
  const hold = (key, down) =>
    page.locator('[data-key=' + key + ']').evaluate((button, down) => {
      button.setPointerCapture = () => {}
      const type = down ? 'pointerdown' : 'pointercancel'
      button.dispatchEvent(
        new PointerEvent(type, { pointerId: button.dataset.key.length, bubbles: true }),
      )
    }, down)
  assert.equal(await lit(), 0)
  await hold('drop', true)
  await run(60)
  assert.equal(await lit(), 1)
  await hold('up', true)
  await run(80)
  assert.equal(await lit(), 0)
  assert.ok(await page.evaluate(() => window.bench.game.wild.found.has('known:hours')))
})

test('Two tabs with the same game open lose nothing of each other', async (t) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } })
  t.after(() => context.close())
  const tabs = []
  for (let i = 0; i < 2; i++) {
    const page = await context.newPage()
    await serveBench(page)
    await holdClock(page)
    await page.goto('https://site.test/404.html')
    await arrive(page)
    await page.evaluate((place) => window.bench.enter(...place, [], []), [left + 12 * 16, top + 240])
    tabs.push(page)
  }
  const [first, second] = tabs
  const kept = (page) =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key))?.country?.found, saved)
  // What one tab writes reaches the other a moment later.
  const find = async (page, other, name) => {
    await page.evaluate((name) => {
      window.bench.game.wild.found.add(name)
      window.dispatchEvent(new Event('pagehide'))
    }, name)
    for (let i = 0; i < 100 && !(await kept(other))?.includes(name); i++) await setTimeout(20)
  }
  await find(first, second, 'gear:cable')
  await find(second, first, 'gear:umbrella')
  await find(first, second, 'item:key')
  const found = await kept(second)
  assert.deepEqual(
    ['gear:cable', 'gear:umbrella', 'item:key'].filter((name) => !found.includes(name)),
    [],
  )
})
