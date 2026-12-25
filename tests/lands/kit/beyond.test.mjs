import assert from 'node:assert/strict'
import test from 'node:test'
import { landView } from '../../../src/lands/scene.js'
import { beginLights, emit, shining } from '../../../src/lighting/lights.js'
import { earth } from '../../../src/lands/kit/paint/matter.js'
import { around } from '../../../src/lands/kit/paint/leaves.js'
import { patience } from '../../../src/lands/kit/paint/patience.js'
import { open } from '../../helpers/land.mjs'

patience.sight = Infinity
const [W, H] = [640, 360]
const ground = { materials: { 1: earth() }, back: { tone: () => 0 }, passes: [] }
// Over the ground of the old road, where its woods are.
const over = -3196
const map = Array.from({ length: 20 }, (_, r) => (r < 15 ? ':' : '#').repeat(40)).join('\n')

/**
 * Paints a land with a backdrop, she standing at its left end, and tells what shone and where it was cut.
 * The picture may lie `right` and `down` from there.
 */
function painted(look, { right = 0, down = 0, rows = map, high = over, neighbour = null } = {}) {
  let clip = []
  const calls = []
  const copies = []
  const cleared = []
  const image = { width: W, height: H }
  const ctx = new Proxy(
    {
      canvas: image,
      getTransform: () => ({ e: 0, f: 0 }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      beginPath: () => (clip = []),
      rect: (...box) => clip.push(box),
      clearRect: () => cleared.push([...clip]),
      // Of a painted cell: where it lands in the picture.
      drawImage: (_, ...box) => box.length === 8 && copies.push(box.slice(4)),
    },
    { get: (own, name) => own[name] ?? (() => {}), set: () => true },
  )
  const before = globalThis.document
  globalThis.document = { createElement: () => Object.assign({}, image, { getContext: () => ctx }) }
  try {
    const backdrop = () => calls.push(clip)
    const own = {
      id: 'edge',
      at: [48000, high],
      look: { ...ground, backdrop, ...look },
      rooms: [0, 1].map((n) => ({ at: [n, 0], map: rows })),
    }
    const { g } = open(own, { x: 48040, y: high + 15 * 16 })
    if (neighbour) g.wild.raise(neighbour)
    const view = { ox: 47720 + right, oy: high - 54 + down, W, H }
    beginLights(ctx, [])
    // One of the old road's lamps beside the land and one behind it.
    emit(ctx, 47900 - view.ox, high + 96 - view.oy, 40)
    emit(ctx, 48100 - view.ox, high + 96 - view.oy, 40)
    landView().paint(ctx, g, view, 1)
    return {
      calls,
      copies,
      cleared,
      lamps: shining(ctx)
        .filter((l) => l.radius === 40)
        .map((l) => l.x + view.ox),
    }
  } finally {
    globalThis.document = before
  }
}

const within = (clip, x, y) => clip.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)
/** How much of a rectangle a list of rectangles covers. */
function share(clips, [x, y, w, h]) {
  let n = 0
  for (let u = 2; u < w; u += 4)
    for (let v = 2; v < h; v += 4) n += clips.some((clip) => within(clip, x + u, y + v)) ? 1 : 0
  return (n * 16) / (w * h)
}

test('No lamp of the old road shines through a land that is painted over it', () => {
  assert.deepEqual(painted({}).lamps, [47900])
  assert.deepEqual(painted({ backdrop: null }).lamps, [47900])
  assert.deepEqual(painted({ backdrop: null, country: true }).lamps, [47900, 48100])
})

test('The woods of the old road end where a land begins, along a ragged border', () => {
  const { cleared, calls } = painted({}, { right: 200 })
  // Nothing of them is left deep in the land, and nothing is taken from the road beside it.
  assert.equal(share(cleared, [48340, over + 56, 200, 160]), 1)
  assert.equal(share(cleared, [47920, over, 80, 160]), 0)
  const between = share(cleared, [48040, over + 56, 200, 160])
  assert.ok(between > 0.05 && between < 0.95, `${between} of the border`)
  // The land's own far country fills the same places.
  assert.equal(share(calls, [48040, over + 56, 200, 160]), between)
  assert.equal(painted({ country: true }, { right: 200 }).cleared.length, 0)
  // Under the ground of the road there are no woods, only rock, and the land is whole up to its end.
  const under = painted({}, { right: 200, high: 6404 })
  assert.equal(share(under.calls, [48000, 6460, 200, 160]), 1)
})

test('Where no room of a land has drawn anything, the old road stays', () => {
  const rows = map.replace(/^(.{25}).{5}/gm, '$1*****')
  const { cleared } = painted({}, { right: 200, rows })
  assert.equal(share(cleared, [48340, over + 56, 60, 160]), 1)
  assert.equal(share(cleared, [48000 + 25 * 16, over + 56, 80, 160]), 0)
})

test('Deep in a land nothing of the old road is painted, and the sky only where there is open air', () => {
  const seen = (sign, more = {}) => {
    const rows = map.replaceAll(':', sign)
    const rooms = [0, 1, 2].map((n) => ({ at: [n, 0], map: rows }))
    const def = { id: 'deep', at: [48000, over], look: { ...ground, ...more }, rooms }
    const { g } = open(def, { x: 49000, y: over + 15 * 16 })
    return (ox) => landView().past(g, { ox, oy: over + 56, W: 400, H: 180 })
  }
  assert.deepEqual(seen(':')(48700), { road: false, sky: true })
  assert.deepEqual(seen('.')(48700), { road: false, sky: false })
  assert.deepEqual(seen('.')(48100), { road: true, sky: true }, 'near its end the road is to be seen')
  assert.deepEqual(seen('.', { country: true })(48700), { road: true, sky: true })
})

test('A backdrop may go on past the end of its land, and hides what stands there', () => {
  const past = [47720, over + 56, 280, 160]
  assert.equal(share(painted({}).calls, past), 0)
  const { calls, lamps } = painted({ beyond: { left: 640 } })
  assert.equal(share(calls, past), 1)
  assert.deepEqual(lamps, [])
})

test('The woods return in patches at the outer edge of an extended backdrop', () => {
  // Another land meets the first two rows, with open sky below it.
  const neighbour = { id: 'hill', at: [46720, over - 288], look: ground, rooms: [{ at: [0, 0], map }] }
  const { calls, cleared } = painted({ beyond: { left: 640 } }, { right: -400, neighbour })
  const edge = [47360, over + 56, 328, 160]
  const between = share(calls, edge)
  assert.ok(between > 0.05 && between < 0.95, `${between} of the border`)
  assert.equal(share(cleared, edge), between)
  assert.equal(share(calls, [47700, over + 56, 200, 160]), 1)
})

test('With `fades` no woods return in the backdrop, for the land goes over into them by itself', () => {
  const { calls } = painted({ beyond: { left: 640, fades: true } }, { right: -400 })
  assert.equal(share(calls, [47360, over + 56, 328, 160]), 1)
})

test('With `rock` it is the rock of its edge that goes on, as far as the picture and no farther', () => {
  const past = ({ copies }) => copies.filter(([x]) => x < 48000)
  assert.deepEqual(past(painted({})), [])
  const { calls, copies, lamps } = painted({ beyond: { left: 640, bottom: 320, rock: true } })
  assert.equal(calls.length, 1)
  assert.deepEqual(lamps, [])
  assert.ok(past({ copies }).length > 0)
  for (const [x, y, w, h] of copies)
    assert.ok(
      x >= 47720 && x + w <= 47720 + W && y >= over - 54 && y + h <= over - 54 + H,
      [x, y, w, h].join(),
    )
})

test('The backdrop is there as soon as a wall may be broken off beside the open, and not in the middle of rock', () => {
  // The picture begins at her floor, the sixteenth row, and then one row below it.
  const down = 54 + 15 * 16
  assert.equal(painted({}, { down }).calls.length, 1)
  assert.equal(painted({}, { down: down + 16 }).calls.length, 0)
})

test('Around a land with two sides its rock shows the side that lies next to it', () => {
  const [left, top] = [48000, 6404]
  const own = {
    id: 'edge',
    at: [left, top],
    look: { ...ground, beyond: { left: 32, top: 64, right: 480, bottom: 48, rock: true } },
    page: (x) => (x < left + 300 ? 'now' : 'night'),
    rooms: [{ at: [0, 0], map, pages: { night: [{ at: [0, 0], map: '#' }] } }],
  }
  const { w, land } = open(own, { x: 48040, y: top + 15 * 16 })
  const view = { ox: left - 100, oy: top - 100, W: 1000, H: 1000 }
  assert.deepEqual(around(w, land, view), [
    { name: 'now', rects: [[left - 32, top - 64, 332, 64], [left - 32, top + 320, 332, 48], [left - 32, top, 32, 320]] },
    { name: 'night', rects: [[left + 300, top - 64, 600, 64], [left + 300, top + 320, 600, 48], [left + 640, top, 260, 320]] },
  ]) // prettier-ignore
  // Seen from past its corner, where no part of the land is in the picture.
  const corner = { ox: left + 700, oy: top - 60, W: 100, H: 50 }
  assert.deepEqual(around(w, land, corner), [
    { name: 'night', rects: [[left + 700, top - 60, 100, 50]] },
  ])
})
