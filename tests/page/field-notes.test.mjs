import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { browserName, launch } from '../../tools/browser.mjs'
import { holdClock, patience, revisit, serve, visit } from '../helpers/road-site.mjs'
import { unpack } from '../../src/lands/kit/world/pack.js'
import { pages } from '../../src/game/notes.js'

const key = 'hermretro.world404.camp.v2'
let browser
before(async () => {
  browser = await launch()
})
after(() => browser?.close())

async function start(t, touch = false, initial = undefined) {
  const page = await browser.newPage({
    viewport: touch ? { width: 320, height: 568 } : { width: 1280, height: 720 },
    hasTouch: touch,
    isMobile: touch && browserName !== 'firefox',
    reducedMotion: touch ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(patience)
  const errors = await serve(page)
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.addInitScript(
    ([key, touch, notes]) => {
      if (localStorage.getItem(key)) return
      const country = { found: ['page:nell-2', 'page:lower-ebb'], seen: touch ? ['burrows:0,0'] : [] }
      localStorage.setItem(key, JSON.stringify({ country, notes }))
    },
    [key, touch, initial],
  )
  await holdClock(page)
  await visit(page)
  await page.keyboard.press('m')
  await page.locator('#field').waitFor()
  await page.getByRole('button', { name: /^Nell/ }).waitFor()
  const notes = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)).notes, key)
  const use = (id) => (touch ? page.locator(id).tap() : page.locator(id).click())
  return { page, use, notes }
}

async function inside(page) {
  const clipped = await page
    .locator('#notebook button:visible,#notebook canvas:visible,#field-text:visible,#clip:visible')
    .evaluateAll((all) =>
      all
        .filter((node) => {
          const b = node.getBoundingClientRect()
          return b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight
        })
        .map((node) => node.id || node.title),
    )
  assert.deepEqual(clipped, [])
}

test('At the lake her pencil, observation and collected leaf survive closing the game', async (t) => {
  const { page, use, notes } = await start(t)
  await use('#field')
  assert.ok(await page.locator('#sketch:focus').count())
  await page.keyboard.down('Space')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.up('Space')
  await use('[data-pencil="2"]')
  const box = await page.locator('#sketch').boundingBox()
  await page.mouse.move(box.x + 24, box.y + 16)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 23, box.y + 16)
  await page.mouse.up()
  await use('#field-text')
  const line = 'Rain in the marsh? <near the mill>'
  await page.keyboard.type(line)
  await page.selectOption('#clip', 'page:nell-2')
  await use('#read-clip')
  assert.match(await page.locator('#told').textContent(), /Travelling drip/)
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#read-clip:focus').count())
  await use('#field-action')
  const [pin] = (await notes()).entries
  assert.equal(pin.words, line)
  assert.equal(pin.paper, 'page:nell-2')
  assert.equal(unpack(pin.sketch).filter((n) => n === 1).length, 3)
  assert.ok(unpack(pin.sketch).filter((n) => n === 2).length >= 50)
  const stamp = await page.locator('#stamp').textContent()
  assert.match(stamp, /^\d\d:\d\d · \w+$/)
  await revisit(page)
  await page.keyboard.press('m')
  await page.locator('#field').waitFor()
  await page.getByRole('button', { name: /^Nell/ }).waitFor()
  // A pin on the ordinary road opens straight to this note.
  const chart = page.locator('#chart')
  const point = await chart.evaluate((cv) => {
    const { x, y } = cv.pins[0]
    return { x: (x * cv.clientWidth) / cv.width, y: (y * cv.clientHeight) / cv.height }
  })
  await chart.click({ position: point })
  assert.equal(await page.locator('#stamp').textContent(), stamp)
  assert.equal(await page.locator('#observation').textContent(), line)
  assert.ok(await page.locator('#drawing').isVisible())
  await use('#edit-pin')
  await page.locator('#field-text').fill('A second thought')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#observation').textContent(), line)
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#field:focus').count())
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#journal').isHidden())
})

function pinHeads(page) {
  return page.locator('#pin-map').evaluate((cv) => {
    const box = cv.getBoundingClientRect()
    return cv.pins.map((pin) => {
      const x = box.left + (pin.x * box.width) / cv.width
      const y = box.top + (pin.y * box.height) / cv.height
      return { x, y, place: pin.entry.place, reachable: document.elementFromPoint(x, y) === cv }
    })
  })
}

test('A long thread keeps both pins clear of the zoom buttons when a phone turns', async (t) => {
  const { page, use } = await start(t, true, {
    entries: [
      { id: 'west', x: -7400, y: 225, place: 'Marsh' },
      { id: 'east', x: 8400, y: 224, place: 'Observatory' },
    ],
    threads: ['east/west'],
  })
  await page.setViewportSize({ width: 900, height: 412 })
  await use('#field')
  for (const [width, height] of [
    [900, 412],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
    const points = await pinHeads(page)
    assert.equal(points.length, 2)
    for (const point of points) {
      await page.touchscreen.tap(point.x, point.y)
      assert.equal(await page.locator('#field-place').textContent(), point.place)
    }
  }
})

test('A full book written on one stone still leaves every pin within reach', async (t) => {
  const entries = Array.from({ length: pages }, (_, i) => ({
    id: 'note-' + i,
    place: 'Sunset Lake',
    words: 'Visit ' + i,
    x: 55,
    y: 225,
  }))
  const { page, use } = await start(t, true, { entries })
  // With a wide system font, changing from 80 / 80 to 1 / 80 used to resize the map.
  await page.addStyleTag({ content: '#notebook { font-family: "DejaVu Sans", monospace }' })
  await use('#field')
  assert.ok(await page.locator('#journal').evaluate((book) => book.scrollWidth <= book.clientWidth))
  const points = await pinHeads(page)
  assert.equal(points.length, pages)
  assert.ok(points.every((pin) => pin.reachable))
  assert.equal(new Set(points.map(({ x, y }) => x + ',' + y)).size, pages)
  for (const i of [0, 31, 1, pages - 1]) {
    await page.touchscreen.tap(points[i].x, points[i].y)
    assert.equal(await page.locator('#observation').textContent(), entries[i].words)
    assert.deepEqual(await pinHeads(page), points)
  }
})

test('A finger can draw, move a pin and tie its thread on a turned phone with reduced motion', async (t) => {
  const { page, use, notes } = await start(t, true)
  await use('#field')
  await inside(page)
  await use('[data-pencil="3"]')
  await use('#sketch')
  await use('#undo')
  assert.ok(await page.locator('#undo').isDisabled())
  await use('#sketch')
  await page.locator('#field-text').fill('Which shore?')
  await page.selectOption('#clip', 'page:lower-ebb')
  await use('#field-action')
  const [first] = (await notes()).entries
  assert.ok(unpack(first.sketch).includes(3))
  await inside(page)
  await use('#read-clip')
  assert.match(await page.locator('#told').textContent(), /a girl with headphones on the far bank/i)
  await use('#turn')
  assert.match(await page.locator('#told').textContent(), /We weren't sure you were real either\./)
  await use('#away')
  await use('#field-action')
  await page.setViewportSize({ width: 568, height: 320 })
  await inside(page)
  await use('#move-pin')
  await inside(page)
  await use('#field-in')
  const b = await page.locator('#pin-map').boundingBox()
  await page.touchscreen.tap(b.x + b.width * 0.7, b.y + b.height / 2)
  await use('#field-action')
  await use('#field-action')
  const [, other] = (await notes()).entries
  assert.notEqual(first.x, other.x)
  await use('#thread')
  await inside(page)
  await use('#field-action')
  assert.equal((await notes()).threads.length, 1)
  await page.setViewportSize({ width: 320, height: 568 })
  await inside(page)
  await use('#thread')
  assert.equal(await page.locator('#field-action').textContent(), 'Cut thread')
  await use('#field-action')
  assert.equal((await notes()).threads.length, 0)
  await use('#remove-pin')
  await use('#field-back')
  assert.equal((await notes()).entries.length, 2)
  await use('#remove-pin')
  await use('#field-action')
  assert.equal((await notes()).entries.length, 1)
  await use('#field-back')
  assert.equal(await page.locator('#chart').evaluate((cv) => cv.pins.length), 1)
})
