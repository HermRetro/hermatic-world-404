import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { fittings } from '../../../src/lands/kit/paint/fittings.js'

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
const land = (rows, material, other) => ({
  id: 'worn',
  at: [-9040, 12164],
  rooms: [{ at: [0, 0], map: rows }],
  look: { materials: { 1: material, 2: other }, back: { tone: () => wall }, passes: [] },
})

/** Every pixel of a cell of the land, as the painter puts it down. */
async function painted(rows, material = { soft: true, tone: () => rock }, other = material) {
  const { land: ground } = open(land(rows, material, other), { x: -8900, y: 12300 })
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

test('Boards hang from a roof or stand on a floor, and never from the sky', () => {
  const k = { solid: 1, ledge: 2, climb: 4, thorn: 8 }
  /** How far a rope or post goes from one board, up and down, in squares of a shaft with these rows. */
  const carried = (roof, floor, shelf = null) => {
    const at = (c, r) =>
      (r === 0 || r === shelf) && c === 0 ? k.ledge : r <= roof || r >= floor ? k.solid : 0
    const [top, end] = [-9, 40]
    const far = [0, 0]
    const d = (_, x, y, w = 1, h = 1) => {
      far[0] = Math.min(far[0], Math.floor(y / 16))
      far[1] = Math.max(far[1], Math.floor((y + h - 1) / 16))
    }
    const spot = {
      ...{ x: 8, y: 0, flags: k.ledge, chance: () => 0.7 },
      open: (c, r) => r > top && r < end && !(at(c, r) & k.solid),
      is: (c, r, bit) => r > top && r < end && (at(c, r) & bit) > 0,
    }
    fittings()({ d }, spot, k)
    return far
  }
  assert.ok(carried(-5, 30)[0] <= -4, 'a rope from the roof')
  assert.ok(carried(-99, 6)[1] >= 5, 'a post on the floor')
  assert.ok(carried(-8, 30, -4)[0] >= -4, 'a rope from the boards over it')
  // Nothing over it but the upper edge of the land, and nothing below.
  assert.deepEqual(carried(-99, 99), [-1, 0])
})

test('Where two materials meet that mingle, the border between them wanders', async () => {
  const halves = ('\n' + '#'.repeat(14) + '='.repeat(26)).repeat(20) + '\n'
  const borders = async (mingles) => {
    const of = (tone) => ({ soft: true, mingles, tone: () => tone })
    const pixels = await painted(halves, of(rock), of(wall))
    return new Set(Array.from({ length: 200 }, (_, y) => pixels.indexOf(wall, y * 256) - y * 256))
  }
  assert.equal((await borders(false)).size, 1)
  assert.ok((await borders(true)).size > 6)
})
