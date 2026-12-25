import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'

const wall = 0xff0000ff
const rock = 0xff00ff00

// Steps up and down under the open sky: rolling ground wears its corners away there.
const steps = [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 4, 3, 2, 2, 1, 0]
const map = (sign) =>
  '\n' +
  Array.from({ length: 20 }, (_, r) =>
    Array.from({ length: 40 }, (_, c) => (19 - r <= 4 + steps[c % 16] || r < 1 ? '#' : sign)).join(''),
  ).join('\n') +
  '\n'
// All rock, of one matter on the left and another on the right.
const halves = ('\n' + '#'.repeat(14) + '='.repeat(26)).repeat(20) + '\n'
const plain = { soft: true, tone: () => rock }
const land = (sign, materials) => ({
  id: 'worn',
  at: [-9040, 12164],
  rooms: [{ at: [0, 0], map: materials[2] ? halves : map(sign) }],
  look: { materials, back: { tone: () => wall }, passes: [] },
})

/** The pixels of a cell of the land, as the painter puts them down. */
async function cellOf(sign, materials = { 1: plain }) {
  const { land: ground } = open(land(sign, materials), { x: -8900, y: 12300 })
  let pixels = null
  const ctx = new Proxy(
    {},
    {
      get: (_, name) =>
        name === 'createImageData'
          ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
          : name === 'putImageData'
            ? ({ data }) => (pixels = new Uint32Array(data.buffer))
            : () => {},
      set: () => true,
    },
  )
  const before = globalThis.document
  globalThis.document = /** @type {any} */ ({ createElement: () => ({ getContext: () => ctx }) })
  try {
    const { sitting, cell } = await import('../../../src/lands/kit/paint/ground.js')
    const from = Math.ceil(ground.left / cell) * cell
    for (const _ of sitting(ground, from, ground.top + 48));
  } finally {
    globalThis.document = before
  }
  return pixels
}
const painted = async (...all) => new Set(await cellOf(...all))

test('Where rock is worn away under the open sky, the sky shows and not a wall', async () => {
  assert.deepEqual([...(await painted(':'))].sort(), [0, rock])
  assert.ok((await painted('.')).has(wall), 'in a room there is a wall behind it')
})

test('A round material is told how far the nearest opening is, round a corner as well', async () => {
  const seen = []
  const tone = (x, y, up, down, across, near) => {
    seen.push([Math.min(up, down, across), near])
    return rock
  }
  await painted(':', { 1: { soft: true, round: true, tone } })
  // It counts two pixels at a time, and the others stop at sixty.
  assert.ok(seen.every(([straight, near]) => straight === 60 || near <= straight + 3))
  assert.ok(seen.some(([straight, near]) => near < straight - 8))
})

test('Where two round materials meet, the border between them wanders', async () => {
  const both = (round) => ({ 1: { ...plain, round }, 2: { soft: true, round, tone: () => wall } })
  const borders = async (round) => {
    const pixels = await cellOf(':', both(round))
    return new Set(Array.from({ length: 200 }, (_, y) => pixels.indexOf(wall, y * 256) - y * 256))
  }
  assert.equal((await borders(false)).size, 1)
  assert.ok((await borders(true)).size > 6)
})
