import assert from 'node:assert/strict'
import test from 'node:test'
import { earth } from '../../../src/lands/kit/paint/matter.js'
import { speck, tint } from '../../../src/lands/kit/paint/raster.js'
import { buried, layered } from '../../../src/lands/kit/paint/sunk.js'

const [cols, rows, solid] = [120, 60, 2]
const cave = (c, r) => (r > 24 && r < 31) || (c > 50 && c < 60 && r < 40)

test('Things in the rock are never at an edge, never over each other, and larger where there is room', () => {
  const places = []
  const pass = buried({ things: [(b, place) => places.push(place)], stuff: [1, 4] })
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      let n = 0
      const spot = {
        x: col * 16 + 8,
        y: row * 16,
        col,
        row,
        flags: cave(col, row) ? 0 : solid,
        stuff: col < 100 ? 1 : 2,
        chance: () => speck(col, row, 31 + n++),
        open: (dc, dr) => cave(col + dc, row + dr),
      }
      pass(null, spot, { solid })
    }
  assert.ok(places.length > 60, `${places.length} things`)
  assert.ok(places.every(({ x }) => x < 100 * 16))
  const sizes = places.map(({ size }) => size)
  assert.ok(Math.min(...sizes) < 40 && Math.max(...sizes) > 56)
  for (const [n, { x, y, size }] of places.entries()) {
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const at = [(x + (u * size) / 2) / 16, (y + (v * size) / 2) / 16].map(Math.floor)
        assert.ok(!cave(at[0], at[1]), [x, y, size].join())
      }
    for (const other of places.slice(n + 1)) {
      const near = Math.max(Math.abs(other.x - x), Math.abs(other.y - y))
      assert.ok(near >= (size + other.size) / 2, [x, y, size, other.x, other.y, other.size].join())
    }
  }
})

test('Layers show only where the light of the edges has ended', () => {
  const stone = earth()
  const own = layered(stone, { seam: '#010203' })
  const at = (one, depth) =>
    Array.from({ length: 4000 }, (_, n) => one.tone(n * 3, (n * 7) % 640, depth, depth, depth))
  assert.deepEqual(at(own, 1), at(stone, 1))
  assert.ok(new Set(at(stone, 60)).size === 1)
  assert.ok(at(own, 60).includes(tint('#010203')))
  assert.equal(own.soft, true)
})
