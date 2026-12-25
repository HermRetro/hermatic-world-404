import assert from 'node:assert/strict'
import test from 'node:test'
import { landView } from '../../../src/lands/scene.js'
import { beginLights, emit, shining } from '../../../src/lighting/lights.js'
import { earth } from '../../../src/lands/kit/paint/matter.js'
import { open } from '../../helpers/land.mjs'

const [W, H] = [640, 360]
const ground = { materials: { 1: earth() }, back: { tone: () => 0 }, passes: [] }
const map = Array.from({ length: 20 }, (_, r) => (r < 15 ? ':' : '#').repeat(40)).join('\n')

/**
 * Paints a land with a backdrop, she standing at its left end, and tells what shone and where it was cut.
 * `oy` is the upper end of the picture.
 */
function painted(look, oy = 6350) {
  let clip = []
  const calls = []
  const copies = []
  const image = { width: W, height: H }
  const ctx = new Proxy(
    {
      canvas: image,
      getTransform: () => ({ e: 0, f: 0 }),
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      beginPath: () => (clip = []),
      rect: (...box) => clip.push(box),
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
      at: [48000, 6404],
      look: { ...ground, backdrop, ...look },
      rooms: [{ at: [0, 0], map }],
    }
    const { g } = open(own, { x: 48040, y: 6404 + 15 * 16 })
    const view = { ox: 47720, oy, W, H }
    beginLights(ctx, [])
    // One of the old road's lamps beside the land and one behind it.
    emit(ctx, 47900 - view.ox, 6500 - view.oy, 40)
    emit(ctx, 48100 - view.ox, 6500 - view.oy, 40)
    landView().paint(ctx, g, view, 1)
    return {
      calls,
      copies,
      lamps: shining(ctx)
        .filter((l) => l.radius === 40)
        .map((l) => l.x + view.ox),
    }
  } finally {
    globalThis.document = before
  }
}

test('No lamp of the old road shines through the backdrop of a land', () => {
  assert.deepEqual(painted({}).lamps, [47900])
  assert.deepEqual(painted({ backdrop: null }).lamps, [47900, 48100])
})

test('A backdrop may go on past the end of its land, and hides what stands there', () => {
  assert.equal(painted({}).calls.length, 1)
  const { calls, lamps } = painted({ beyond: { left: 640 } })
  assert.deepEqual(calls[0], [[47360, 6404, 640, 320]])
  assert.equal(calls.length, 2)
  assert.deepEqual(lamps, [])
})

test('With `rock` it is the rock of its edge that goes on, as far as the picture and no farther', () => {
  const past = ({ copies }) => copies.filter(([x]) => x < 48000)
  assert.deepEqual(past(painted({})), [])
  const { calls, copies, lamps } = painted({ beyond: { left: 640, bottom: 320, rock: true } })
  assert.equal(calls.length, 1)
  assert.deepEqual(lamps, [])
  assert.ok(past({ copies }).length > 0)
  for (const [x, y, w, h] of copies)
    assert.ok(x >= 47720 && x + w <= 47720 + W && y >= 6350 && y + h <= 6350 + H, [x, y, w, h].join())
})

test('The backdrop is there as soon as a wall may be broken off beside the open, and not in the middle of rock', () => {
  // Her floor is the sixteenth row.
  const floor = 6404 + 15 * 16
  assert.equal(painted({}, floor).calls.length, 1)
  assert.equal(painted({}, floor + 16).calls.length, 0)
})
