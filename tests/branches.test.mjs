import assert from 'node:assert/strict'
import test from 'node:test'
import { branches, coinX, floorAt, spawnY } from '../src/atlas.js'
import { branch, branchBounds } from '../src/branches.js'
import { sites } from '../src/districts/path-sites.js'
import { opening } from '../src/camera.js'
import { vines } from '../src/regions/lantern-hollow.js'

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
function checkSupports(layer, b, top) {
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
      if (!grounded && top + Math.floor(p / width) === floorAt(b.left + x, b.name)) grounded = true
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
          (b.left + (start % width)) +
          ', ' +
          (top + Math.floor(start / width)),
      )
  }
}

test('Each path has its own instructions and room to interact on foot', () => {
  assert.equal(new Set(sites.map((s) => s.id)).size, sites.length)
  assert.equal(new Set(sites.map((s) => s.notice)).size, sites.length)
  for (const { name, route } of branches) {
    const points = sites.filter((s) => s.trail === name)
    assert.ok(points.length >= 2, name)
    const occupied = route.filter((p) => p.ladder || p.cart >= 0 || p.door !== null || p.coin).map(coinX)
    occupied.push(route[0].x, route.at(-1).x)
    for (const vine of vines) if (vine.bottom.trail === name) occupied.push(vine.x)
    for (const s of points) {
      assert.match(s.id, /^path-/)
      assert.ok(s.label.length <= 12 && s.notice.length <= 30 && s.after.length <= 30, s.id)
      assert.ok(s.x > route[0].x && s.x < route.at(-1).x)
      if (s.requires) {
        assert.ok(points.some((p) => p.id === s.requires && !p.requires))
        assert.ok(s.hint.length <= 30)
      }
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
    const { top, bottom } = branchBounds(b)
    assert.ok(b.right < x || b.left >= x + 1560 || top >= spawnY + 122 || bottom < spawnY - 248, b.name)
  }
})

for (const b of branches) {
  test(b.name + ' uses the same deck and supports before and after each errand', (t) => {
    const original = globalThis.OffscreenCanvas
    globalThis.OffscreenCanvas = Layer
    t.after(() => {
      globalThis.OffscreenCanvas = original
    })
    const { top, bottom, below } = branchBounds(b)
    const draw = branch(b)
    const layer = new Layer(b.right - b.left + 1, bottom - top)
    const ctx = layer.getContext()
    const game = { errands: new Set() }
    const paint = () => draw(ctx, game, 1, b.left, top)
    paint()
    const initial = layer.pixels.slice()
    const pixel = (x, y) => layer.pixels[(y - top) * layer.width + x - b.left]
    for (let x = b.left; x <= b.right; x++) {
      const y = floorAt(x, b.name)
      for (let j = 0; j < 15; j++) assert.ok(pixel(x, y + j), 'deck gap at ' + x)
      if (!below) assert.ok(!pixel(x, floorAt(x)), 'pier extends over ground at ' + x)
    }
    if (!below) {
      checkSupports(layer, b, top)
      for (const { x } of b.route.slice(1, -1)) {
        for (let u = x - 6; u <= x + 6; u++)
          for (let y = floorAt(u, b.name); y < floorAt(u); y++)
            assert.ok(pixel(u, y), 'gap at ' + u + ', ' + y)
      }
    }
    for (const s of sites.filter((s) => s.trail === b.name)) {
      const before = layer.pixels.slice()
      game.errands.add(s.id)
      paint()
      assert.ok(
        layer.pixels.some((v, i) => v !== before[i]),
        s.id,
      )
    }
    if (!below) checkSupports(layer, b, top)
    game.errands.clear()
    paint()
    assert.deepEqual(layer.pixels, initial)
  })
}
