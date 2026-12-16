import assert from 'node:assert/strict'
import test from 'node:test'
import { paintPiers } from '../src/aqueduct.js'
import { floorAt, span } from '../src/atlas.js'
import { brush } from '../src/brush.js'

// Raster the masonry alone. A dark forest or a grass tuft in front of a gap
// would otherwise register as solid support. Each column stores its own rows.
function masonry(start, end, step = end - start) {
  const columns = new Map()
  for (let left = start; left < end; left += step) {
    const right = Math.min(end, left + step)
    const art = brush({
      fillRect(x, y, w, h) {
        for (let i = Math.max(left, x); i < Math.min(right, x + w); i++) {
          if (!columns.has(i)) columns.set(i, new Map())
          const column = columns.get(i)
          for (let j = y; j < y + h; j++) column.set(j, this.fillStyle)
        }
      },
    })
    paintPiers(art, left, right)
  }
  return columns
}

test('Every aqueduct and summit pier meets both sides of its slope across the full footprint', () => {
  for (const [first, last, radius] of [
    [2420, 3850, 15],
    [8580, 9680, 9],
  ]) {
    const stone = masonry(first - 20, last + 20)
    for (let x = first; x <= last; x += 110) {
      for (let u = x - radius; u <= x + radius; u++) {
        const ground = floorAt(u)
        for (let y = ground - 24; y < ground; y++) {
          assert.ok(stone.get(u)?.has(y), 'Gap under pier ' + x + ' at ' + u + ', ' + y)
        }
      }
    }
  }
})

test('Each intact arch has continuous stone from cap to cap, including the final cave span', () => {
  const stone = masonry(2390, 3880)
  for (let start = 2420; start < 3850; start += 110) {
    if (start % 330 === 0) {
      assert.equal(stone.has(start + 55), false, 'Preserve the collapsed span')
      continue
    }
    for (let x = start; x < start + 110; x++) {
      const column = stone.get(x)
      const next = stone.get(x + 1)
      assert.ok(
        column && next && [...column.keys()].some((y) => next.has(y)),
        'Disconnected arch at ' + x,
      )
    }
  }
})

test('Chunk boundaries preserve the same silhouettes and stone courses as a single panorama', () => {
  for (const [start, end] of [
    [5 * span, 9 * span],
    [19 * span, 22 * span],
  ]) {
    assert.deepEqual(masonry(start, end, span), masonry(start, end))
  }
})
