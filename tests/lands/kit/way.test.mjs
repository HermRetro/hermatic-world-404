import assert from 'node:assert/strict'
import test from 'node:test'
import { track } from '../../../src/lands/kit/parts/rides/path.js'
import { lined } from '../../../src/lands/kit/parts/rides/way.js'
import { open } from '../../helpers/land.mjs'

const wall = 0xff0000ff
const rock = 0xff00ff00
const rows = Array.from({ length: 20 }, (_, r) =>
  Array.from({ length: 40 }, (_, c) => (c < 12 && r > 5 && r < 12 ? '.' : '#')).join(''),
)
const def = {
  id: 'dug',
  at: [48000, 6404],
  rooms: [{ at: [0, 0], map: rows.join('\n') }],
  look: { materials: { 1: { soft: true, tone: () => rock } }, back: { tone: () => wall }, passes: [] },
}

/** What stands at a pixel of the world once a way has been dug: a colour, or 0 for what was left as it is. */
function dug(points) {
  const { land, w } = open(def, { x: 48040, y: 6590 })
  const pieces = []
  const sheet = () => {
    const piece = { x: 0, y: 0, data: null }
    pieces.push(piece)
    const own = {
      translate: (x, y) => Object.assign(piece, { x: -x, y: -y }),
      createImageData: (wide, tall) => ({ data: new Uint8ClampedArray(wide * tall * 4) }),
      putImageData: ({ data }) => (piece.data = new Uint32Array(data.buffer)),
      getTransform: () => ({ e: -48000, f: -6404 }),
      canvas: { width: 640, height: 320 },
    }
    return new Proxy(own, { get: (_, name) => own[name] ?? (() => {}), set: () => true })
  }
  const before = globalThis.document
  globalThis.document = /** @type {any} */ ({
    createElement: () => {
      const ctx = sheet()
      return { getContext: () => ctx }
    },
  })
  try {
    const art = { bore: { w: 60, h: 62, open: true }, bare: true }
    const it = { land, art, line: track(points), halts: [] }
    const { back } = lined(art, it, w)
    back.paint(it, { ctx: sheet() }, w, 0)
  } finally {
    globalThis.document = before
  }
  return (x, y) => {
    const piece = pieces.find(
      (one) => one.data && x >= one.x && x < one.x + 256 && y >= one.y && y < one.y + 256,
    )
    return piece ? piece.data[(y - piece.y) * 256 + x - piece.x] : 0
  }
}

test('A way that ends in the rock ends round, and the rock goes on around its corner', () => {
  const [end, floor] = [48400, 6596]
  const at = dug([
    { x: 48040, y: floor },
    { x: end, y: floor },
  ])
  const high = (x) => {
    let n = 0
    while (at(x, floor - 1 - n) === wall) n++
    return n
  }
  assert.ok(high(end - 10) > 55, 'as high as it is dug: ' + high(end - 10))
  assert.ok(high(end + 26) > 5 && high(end + 26) < 40, 'and lower at its end: ' + high(end + 26))
  assert.equal(at(end + 36, floor - 5), rock, 'beside it')
  assert.equal(at(end, floor + 5), rock, 'under it')
  assert.equal(at(end + 34, floor + 5), rock, 'off its corner')
  assert.equal(at(end + 34 + 17, floor + 5 + 17), 0, 'and no farther than it has to')
})
