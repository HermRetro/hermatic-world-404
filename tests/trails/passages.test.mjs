import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { floorAt, ledges, byKey, lakeOrigin } from '../../src/trails/atlas.js'
import { passageKind } from '../../src/trails/scenery/waterfall.js'

// Raster only each cached outcrop, in its own coordinates. This keeps
// background scenery and the live pool from hiding gaps below the rock.
class Layer {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.data = new Uint8Array(width * height)
    this.x = 0
    this.y = 0
  }
  getContext() {
    return this
  }
  getImageData() {
    return { data: new Uint8Array(this.data.length * 4) }
  }
  save() {}
  restore() {}
  translate(x, y) {
    this.x += x
    this.y += y
  }
  fillRect(x, y, w, h, value = 1) {
    const start = Math.max(0, this.x + x),
      end = Math.min(this.width, this.x + x + w)
    if (start >= end) return
    for (let v = Math.max(this.y + y, 0); v < Math.min(this.y + y + h, this.height); v++)
      this.data.fill(value, v * this.width + start, v * this.width + end)
  }
  clearRect(x, y, w, h) {
    this.fillRect(x, y, w, h, 0)
  }
}

let objects
const previous = globalThis.OffscreenCanvas
before(async () => {
  globalThis.OffscreenCanvas = Layer
  objects = (await import('../../src/trails/scenery/objects.js')).objects
})
after(() => {
  if (previous) globalThis.OffscreenCanvas = previous
  else delete globalThis.OffscreenCanvas
})

function frame(site, { time = 0, animate = true, trip = null, bells = 0, taken = true } = {}) {
  const layers = [],
    marks = []
  const ctx = {
    globalAlpha: 1,
    drawImage(image, x, y) {
      layers.push({ image, x, y })
    },
    fillRect(x, y, w, h) {
      marks.push({ x, y, w, h, color: this.fillStyle })
    },
  }
  const g = { hero: site, bells, carts: new Set(taken ? [site.cart] : []) }
  objects(ctx, { source: site, x: 0, y: 0, left: -55, w: 110 }, g, time, animate, trip)
  assert.equal(ctx.globalAlpha, 1)
  return { layers, marks }
}

const sites = ledges.filter((s) => s.door !== null)
test('Each bell draws back one bolt, and only the free cartridge can rise', () => {
  const tower = ledges.find((s) => s.requiresBells)
  const draw = (bells, time) => frame(tower, { time, bells, taken: false }).marks
  for (const bells of [0, 1, 2]) {
    assert.deepEqual(draw(bells, 0), draw(bells, 0.5))
    assert.notDeepEqual(draw(bells, 0), draw(3, 0))
  }
  assert.notDeepEqual(draw(1, 0), draw(2, 0))
  assert.notDeepEqual(draw(3, 0), draw(3, 0.5))
  assert.notDeepEqual(draw(3, 0), frame(tower, { bells: 3 }).marks)
})

test('Side passages stay beneath their own region and the rail tunnel comes out past the hill', () => {
  for (const site of sites) {
    const end = ledges[site.door]
    if (site.trail || end.trail) assert.equal(site.region, end.region, site.key)
    else assert.deepEqual([site.key, end.key].sort(), ['main:35', 'main:57'])
    const sill = (dx) => Math.abs(floorAt(site.x + dx, site.trail) - site.y)
    for (let dx = -16; dx <= 16; dx++) assert.ok(sill(dx) <= 6, site.key + ' tilts at ' + dx)
  }
})

test('Each shortcut chooses its own approach and only Sunset Lake has a pool', () => {
  assert.deepEqual(
    sites.map((s) => [s.key, passageKind(s)]),
    [
      ['main:-19', 'cave'],
      ['main:14', 'waterfall'],
      ['main:35', 'door'],
      ['main:57', 'cave'],
      ['root-hollow:5', 'cave'],
      ['sunken-wharf:7', 'cave'],
    ],
  )
  const silhouettes = new Set()
  for (const site of sites) {
    const { layers } = frame(site)
    assert.equal(layers.length, site.key === 'main:14' ? 2 : 1, site.key)
    const { image, x: left, y: top } = layers[0]
    assert.equal(frame(site).layers[0].image, image)
    const skyline = []
    for (let u = 0; u < image.width; u++) {
      const dx = left + u
      const ground = floorAt(site.x + dx, site.trail) - site.y
      let first
      for (let j = 0; j < image.height; j++) {
        if (!image.data[j * image.width + u]) continue
        first ??= top + j
        assert.ok(top + j < ground, site.key + ' buries the trail at ' + dx)
      }
      if (Math.abs(dx) < 15) assert.ok(first <= -44, site.key + ' headroom')
      if (first !== undefined) {
        assert.equal(image.data[(ground - 1 - top) * image.width + u], 1, site.key + ' floats at ' + dx)
      }
      skyline.push(first)
    }
    silhouettes.add(skyline.join(','))
  }
  assert.equal(silhouettes.size, sites.length)
})

test('The spring feeds the pool on both sides of the moving curtain and drains downhill', () => {
  const site = byKey.get('main:14')
  const { layers, marks } = frame(site, { trip: { anchor: site, reach: 1 } })
  const pool = layers[1]
  const level = Math.min(-3, floorAt(site.x - 20) - site.y, floorAt(site.x + 20) - site.y)
  const falls = marks.filter(({ color }) => color === '#409aaf' || color === '#8de8e4')
  const source = Math.min(...falls.map((m) => m.y))
  const ridge = layers[0]
  const stone = (x, y) => ridge.image.data[(y - ridge.y) * ridge.image.width + x - ridge.x]
  assert.ok(source < -100 && stone(0, source - 25), 'Spring emerges below the ridge')
  assert.ok(stone(-120, -20) && stone(120, -20), 'Both shoulders taper into the bank')
  const span = (y) => {
    const rows = falls.filter((m) => m.y <= y && m.y + m.h > y)
    return Math.max(...rows.map((m) => m.x + m.w)) - Math.min(...rows.map((m) => m.x))
  }
  assert.ok(span(source + 35) < span(source) && span(source) < span(level - 1))
  for (const side of [-1, 1]) {
    const stream = falls.filter(({ x }) => side * (x + 1) > 0)
    for (let y = source; y < level; y++)
      assert.ok(
        stream.some((m) => m.y <= y && m.y + m.h > y),
        'Water gap at ' + y,
      )
    assert.ok(stream.every((m) => m.y + m.h <= level))
  }
  const wet = (x, y) => pool.image.data[(y - pool.y) * pool.image.width + x - pool.x]
  assert.ok(wet(0, level))
  // Runoff follows the west bank toward the lake.
  for (let i = 22; i <= 115; i++)
    assert.ok(wet(-i, floorAt(site.x - i) - site.y + 3), 'Dry bank at ' + i)
})

test('A crossing moves only the matching door or curtain and freezes spray in reduced motion', () => {
  const gate = byKey.get('main:35'),
    spring = byKey.get('main:14')
  const crossing = (site, anchor, reach = 1) => frame(site, { trip: { anchor, reach } }).marks
  for (const site of [gate, spring]) {
    const still = frame(site).marks
    assert.deepEqual(crossing(site, site, 0), still)
    assert.deepEqual(crossing(site, ledges[site.door]), still)
    assert.notDeepEqual(crossing(site, site), still)
  }
  assert.notDeepEqual(frame(spring).marks, frame(spring, { time: 1 }).marks)
  assert.deepEqual(frame(spring).marks, frame(spring, { time: 1, animate: false }).marks)
})

test('The mill sails, sundial and pickups clear both bell frames and their grounded posts', () => {
  const hub = lakeOrigin + 2150
  for (const site of ledges.filter((s) => s.bell)) {
    const { marks } = frame(site)
    assert.notDeepEqual(marks, frame(site, { bells: 3 }).marks)
    const posts = new Set()
    for (const { x, y, w, h } of marks) {
      assert.ok(x + w <= -10 || x >= 10, 'Clear the pickup')
      for (let i = x; i < x + w; i++) {
        const u = site.x + i
        if (site.bell === 1)
          assert.ok(Math.hypot(u - hub, site.y + y - (floorAt(hub) - 88)) > 76, 'Windmill blades')
        else assert.ok(u > 3261, 'Sundial')
        if (y + h === floorAt(u) - site.y) posts.add(u)
      }
    }
    assert.equal(posts.size, 7)
  }
})
