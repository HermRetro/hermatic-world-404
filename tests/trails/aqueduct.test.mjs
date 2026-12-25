import assert from 'node:assert/strict'
import test from 'node:test'
import { paintPiers } from '../../src/trails/scenery/aqueduct.js'
import { floorAt, span } from '../../src/trails/atlas.js'
import { brush } from '../../src/art/brush.js'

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
  const stone = masonry(2700, 9060)
  for (const x of [2740, 2855, 2978, 3544, 3630, 9020]) {
    const radius = x === 9020 ? 9 : 15
    for (let u = x - radius; u <= x + radius; u++) {
      const ground = floorAt(u)
      for (let y = ground - 24; y < ground; y++) {
        assert.ok(stone.get(u)?.has(y), 'Gap under pier ' + x + ' at ' + u + ', ' + y)
      }
    }
  }
})

test('The race intake lands on its pier and the surviving arches carry a level channel', () => {
  const stone = masonry(2390, 3880)
  assert.ok(stone.get(3630).has(floorAt(3647) - 60))
  for (const [start, end] of [
    [2740, 2978],
    [3544, 3630],
  ]) {
    const crown = Math.min(...stone.get(start).keys())
    for (let x = start; x < end; x++) {
      const column = stone.get(x)
      const next = stone.get(x + 1)
      assert.equal(Math.min(...column.keys()), crown)
      assert.ok(
        column && next && [...column.keys()].some((y) => next.has(y)),
        'Disconnected arch at ' + x,
      )
    }
  }
})

test('The collapsed spans leave the bells, gates, ladders and summit clear', () => {
  const stone = masonry(1780, 9690)
  for (const [start, end] of [
    [1830, 2050],
    [2520, 2650],
    [3010, 3040],
    [3170, 3523],
    [3810, 3980],
    [9100, 9680],
  ]) {
    for (let x = start; x <= end; x++) assert.ok(!stone.has(x), 'Masonry behind landmark at ' + x)
  }
})

test('Chunk boundaries preserve the same silhouettes and stone courses as a single panorama', () => {
  for (const [start, end] of [
    [5 * span, 9 * span],
    [19 * span, 22 * span],
  ]) {
    assert.deepEqual(masonry(start, end, span), masonry(start, end))
    assert.deepEqual(masonry(start, end, 53), masonry(start, end))
  }
})
