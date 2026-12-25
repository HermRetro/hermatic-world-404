import assert from 'node:assert/strict'
import test from 'node:test'
import { branches, coinX, floorAt, spawnY } from '../../src/trails/atlas.js'
import { branch, branchBounds } from '../../src/trails/branches/index.js'
import { sites } from '../../src/trails/districts/path-sites.js'
import { interact, restoreErrands } from '../../src/trails/districts/play.js'
import { opening } from '../../src/scene/camera.js'
import { east, vines } from '../../src/trails/regions/lantern-hollow.js'

// Raster just the branch, without the opaque hillside masking gaps between piers.
class Layer {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.pixels = new Uint32Array(width * height)
  }
  getContext() {
    const canvas = this
    let ox = 0,
      oy = 0
    return {
      canvas,
      save() {},
      restore() {
        ox = oy = 0
      },
      translate(x, y) {
        ox += x
        oy += y
      },
      drawImage(image, x, y) {
        assert.equal(x, 0)
        assert.equal(y, 0)
        canvas.pixels.set(image.pixels)
      },
      fillRect(x, y, w, h) {
        assert.ok(Number.isFinite(x + y + w + h))
        if (this.fillStyle.length !== 7) return
        const color = parseInt(this.fillStyle.slice(1), 16)
        const a = Math.max(0, x + ox),
          b = Math.min(canvas.width, x + ox + w)
        if (a >= b) return
        for (let j = Math.max(0, y + oy); j < Math.min(canvas.height, y + oy + h); j++)
          canvas.pixels.fill(color, j * canvas.width + a, j * canvas.width + b)
      },
    }
  }
}

// Count diagonal braces and thin chains as connections. A bee or a few
// drifting particles can be airborne; every larger shape must meet the deck.
function checkSupports(layer, b, left, top) {
  const pixels = layer.pixels.slice(),
    width = layer.width
  const queue = new Int32Array(pixels.length)
  const neighbors = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1]
  for (let start = 0; start < pixels.length; start++) {
    if (!pixels[start]) continue
    let size = 1,
      grounded = false
    queue[0] = start
    pixels[start] = 0
    for (let i = 0; i < size; i++) {
      const p = queue[i],
        x = p % width
      if (!grounded && top + Math.floor(p / width) === floorAt(left + x, b.name)) grounded = true
      for (const delta of neighbors) {
        const j = p + delta
        if (!pixels[j] || Math.abs((j % width) - x) > 1) continue
        pixels[j] = 0
        queue[size++] = j
      }
    }
    if (!grounded)
      assert.ok(
        size < 60,
        'detached shape of ' +
          size +
          ' pixels at ' +
          (left + (start % width)) +
          ', ' +
          (top + Math.floor(start / width)),
      )
  }
}

test('Three independent mechanisms leave the other side paths quiet', () => {
  const ids = ['path-winch', 'path-mirror', 'path-signal']
  assert.deepEqual(
    sites.map((s) => s.id),
    ids,
  )
  assert.deepEqual(restoreErrands(['path-skipper', ...ids, 'path-porter']), new Set(ids))
  assert.equal(new Set(sites.map((s) => s.id)).size, sites.length)
  assert.equal(new Set(sites.map((s) => s.notice)).size, sites.length)
  for (const { name, route } of branches) {
    const points = sites.filter((s) => s.trail === name)
    assert.ok(points.length <= 1, name)
    const occupied = route.filter((p) => p.ascent || p.cart >= 0 || p.door !== null || p.coin).map(coinX)
    occupied.push(route[0].x, route.at(-1).x)
    for (const vine of vines) if (vine.bottom.trail === name) occupied.push(vine.x)
    for (const s of points) {
      assert.match(s.id, /^path-/)
      assert.ok(s.label.length <= 12 && s.notice.length <= 30 && s.after.length <= 30, s.id)
      assert.ok(s.x > route[0].x && s.x < route.at(-1).x)
      assert.equal(s.kind, 'repair')
      assert.equal(s.requires, undefined)
      assert.ok(
        occupied.every((x) => Math.abs(x - s.x) > 46),
        s.id,
      )
      occupied.push(s.x)
    }
  }
})

test('All branch layers clear the widest opening, including the taller phone view', () => {
  const x = opening(1560)
  for (const b of branches) {
    const { left, right, top, bottom } = branchBounds(b)
    assert.ok(right < x || left >= x + 1560 || top >= spawnY + 122 || bottom < spawnY - 248, b.name)
  }
})

for (const b of branches) {
  test(b.name + ' has a continuous deck and grounded supports', (t) => {
    const original = globalThis.OffscreenCanvas
    globalThis.OffscreenCanvas = Layer
    t.after(() => {
      globalThis.OffscreenCanvas = original
    })
    const { left, right, top, bottom, below } = branchBounds(b)
    const draw = branch(b)
    const layer = new Layer(right - left + 1, bottom - top)
    const ctx = layer.getContext()
    const game = { errands: new Set(), trail: b.name, world: { ticks: 0, reduced: false }, hero: {} }
    const paint = () => draw(ctx, game, 1, left, top)
    paint()
    const initial = layer.pixels.slice()
    const pixel = (x, y) => layer.pixels[(y - top) * layer.width + x - left]
    for (let x = b.left; x <= b.right; x++) {
      const y = floorAt(x, b.name)
      for (let j = 0; j < 15; j++) assert.ok(pixel(x, y + j), 'deck gap at ' + x)
      if (!below) assert.ok(!pixel(x, floorAt(x)), 'pier extends over ground at ' + x)
    }
    if (b.name === 'Sunken Wharf' || b.name === 'Mirror Grotto') {
      const water = Math.max(...b.route.map((p) => p.y)) + 17
      let surface = 0
      for (let x = b.left; x <= b.right; x++) {
        assert.ok(water > floorAt(x, b.name) + 14, 'deck lies below the waterline')
        if (pixel(x, water) === 0x6ea8b9) surface++
      }
      assert.ok(surface > layer.width * 0.6, 'water must stay level across the whole cave')
    }
    if (b.name === 'Pine Crown') {
      for (const x of [left, right])
        for (let y = top; y < bottom; y++) assert.ok(!pixel(x, y), 'bough cut off at ' + x + ', ' + y)
      for (let x = left; x <= right; x++) {
        if (x >= b.left - 2 && x <= b.right + 2) continue
        for (let y = top; y < bottom; y++)
          assert.notEqual(pixel(x, y), 0x794250, 'brace past the deck at ' + x + ', ' + y)
      }
      for (const [from, to] of [
        [left, b.left - 5],
        [b.right + 5, right],
      ]) {
        let boughs = 0
        for (let x = from; x <= to; x++) for (let y = top; y < bottom; y++) if (pixel(x, y)) boughs++
        assert.ok(boughs > 300, 'end tree trimmed to the deck at ' + from)
      }
    }
    // Rock closes the roof, over the crystals and under the chamber above.
    const roofs = { 'Crystal Deep': [0x2f2751, 0x443667], 'Sunken Wharf': [0x213855, 0x2a5069] }
    if (roofs[b.name]) {
      for (let x = b.left + 70; x <= b.right - 70; x++) {
        let y = top
        while (!pixel(x, y) || pixel(x, y) === 0x11172f) y++
        assert.ok(roofs[b.name].includes(pixel(x, y)), 'open roof at ' + x)
        if (b.name === 'Sunken Wharf' && x <= east.right)
          assert.ok(y > east.surface(x) + 19, 'roof cuts into the Mistway at ' + x)
      }
    }
    if (!below) {
      checkSupports(layer, b, left, top)
      const supports = b.route.map(({ x }, i) =>
        i === 0 ? x - 21 : i === b.route.length - 1 ? x + 21 : x,
      )
      if (b.name === 'Bell Tower') {
        supports.splice(1, supports.length - 2, 2415, 2679)
        // Keep the lakeshore, the millrace entrance and the aqueduct in silhouette.
        for (const [from, to] of [
          [2160, 2370],
          [2480, 2660],
          [2715, 3000],
        ])
          for (let x = from; x <= to; x++)
            for (let y = floorAt(x) - 240; y < floorAt(x); y++)
              assert.equal(pixel(x, y), 0, 'obstructed view at ' + x)
      }
      for (const x of supports) {
        if (b.name === 'Sky Garden') {
          // The lit rock must reach the snow, even at the ends of the garden.
          const foot = floorAt(x)
          const face = Array.from({ length: 14 }, (_, i) => pixel(x, foot - i - 4))
          assert.ok(
            face.some((color) => color && color !== 0x11172f),
            'unlit spur at ' + x,
          )
        }
        for (let u = x - 6; u <= x + 6; u++)
          for (let y = floorAt(u, b.name); y < floorAt(u); y++)
            assert.ok(pixel(u, y), 'gap at ' + u + ', ' + y)
      }
    }
    for (const s of sites.filter((s) => s.trail === b.name)) {
      Object.assign(game.hero, { x: s.x, y: floorAt(s.x, b.name), ground: true })
      assert.equal(interact(game).run(), 'repair')
      paint()
      assert.deepEqual(layer.pixels, initial, 'the moving part starts where the player found it')
      game.world.ticks = 54
      paint()
      const moving = layer.pixels.slice()
      assert.ok(
        moving.some((v, i) => v !== initial[i]),
        s.id,
      )
      game.world.ticks = 240
      paint()
      assert.ok(
        layer.pixels.some((v, i) => v !== moving[i]),
        'mechanism must continue moving',
      )
      game.world.ticks = 0
      game.world.reduced = true
      paint()
      const settled = layer.pixels.slice()
      assert.ok(
        settled.some((v, i) => v !== initial[i]),
        'reduced motion shows the result',
      )
      draw(ctx, { errands: new Set([s.id]) }, 1, left, top)
      assert.deepEqual(layer.pixels, settled, 'reopening a save should skip the movement')
    }
    if (!below) checkSupports(layer, b, left, top)
    game.errands.clear()
    paint()
    assert.deepEqual(layer.pixels, initial)
  })
}
