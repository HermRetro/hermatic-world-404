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
const land = (rows, material) => ({
  id: 'worn',
  at: [-9040, 12164],
  rooms: [{ at: [0, 0], map: rows }],
  look: { materials: { 1: material }, back: { tone: () => wall }, passes: [] },
})

/** Every pixel of a cell of the land, as the painter puts it down. */
async function painted(rows, material = { soft: true, tone: () => rock }) {
  const { land: ground } = open(land(rows, material), { x: -8900, y: 12300 })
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

test('Where rock is worn away under the open sky, the sky shows and not a wall', async () => {
  assert.deepEqual([...new Set(await painted(map(':')))].sort(), [0, rock])
  assert.ok((await painted(map('.'))).includes(wall), 'in a room there is a wall behind it')
})

test('Beside a high step the bands of natural ground bend, those of a wall are cut', async () => {
  const step =
    '\n' +
    Array.from({ length: 20 }, (_, r) => (r < 6 ? '#'.repeat(40) : '#'.repeat(17) + '.'.repeat(23)))
      .fill('#'.repeat(40), 14)
      .join('\n') +
    '\n'
  // The deepest jump of `up` or `down` between two pixels of rock that lie side by side.
  const jump = async (soft) => {
    let most = 0
    for (const n of [0, 1]) {
      // The worn face of the wall has edges of its own.
      const tone = (...far) => (far[4] < 9 ? 0xff000000 : 0xff000001 + (Math.min(far[2 + n], 60) << 8))
      const pixels = await painted(step, { soft, tone })
      const far = (i) => ((pixels[i] & 255) === 1 ? (pixels[i] >> 8) & 255 : -1)
      for (let i = 1; i < pixels.length; i++)
        if (i % 256 && far(i) >= 0 && far(i - 1) >= 0)
          most = Math.max(most, Math.abs(far(i) - far(i - 1)))
    }
    return most
  }
  assert.ok((await jump(true)) <= 1)
  assert.ok((await jump(false)) > 20)
})
