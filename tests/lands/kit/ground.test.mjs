import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { plain } from '../../../src/lands/kit/paint/raster.js'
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
async function painted(rows, material = { soft: true, tone: () => rock }, other = material, more = {}) {
  const def = land(rows, material, other)
  const { look = {}, room = {}, cell: n = 0 } = more
  Object.assign(def.look, look)
  Object.assign(def.rooms[0], room)
  const { land: ground } = open(def, { x: -8900, y: 12300 })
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
    const from = Math.ceil(ground.left / cell) * cell + n * cell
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
  const carried = (roof, floor, shelf = null, soft = true) => {
    const at = (c, r) =>
      (r === 0 || r === shelf) && c === 0 ? k.ledge : r <= roof || r >= floor ? k.solid : 0
    const [top, end] = [-9, 40]
    const far = [0, 0]
    const d = (_, x, y, w = 1, h = 1) => {
      far[0] = Math.min(far[0], Math.floor(y / 16))
      far[1] = Math.max(far[1], Math.floor((y + h - 1) / 16))
    }
    const spot = {
      ...{ x: 8, y: 0, flags: k.ledge, chance: () => 0.7, matter: () => ({ soft }) },
      open: (c, r) => r > top && r < end && !(at(c, r) & k.solid),
      is: (c, r, bit) => r > top && r < end && (at(c, r) & bit) > 0,
    }
    fittings()({ d }, spot, k)
    return far
  }
  assert.ok(carried(-5, 30)[0] <= -4, 'a rope from the roof')
  assert.equal(carried(-99, 6)[1], 6, 'a post goes down into natural ground')
  assert.equal(carried(-99, 6, null, false)[1], 5, 'and ends on a floor that was built')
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

test('A pattern that repeats closes at the end of its period without an upright edge', async () => {
  const [left, repeats] = [-9040, 320]
  // A pattern that says where it was asked: the place in the land as a colour.
  const asked = (x) => (0xff000000 | (x - left + 1000)) >>> 0
  const back = { tone: asked }
  const pixels = await painted(map('.'), { soft: true, tone: asked }, undefined, {
    look: { repeats, back },
  })
  const from = Math.ceil(left / 256) * 256
  const place = (x, y) => (pixels[y * 256 + x] & 0xffffff) - 1000
  const edge = left + repeats - from
  assert.ok(edge > 60 && edge < 250, 'the line between two periods is in the picture')
  let [cut, still] = [0, 0]
  for (let y = 0; y < 256; y++) {
    // To the right of the line the period begins with the place 0, and what lies left of it goes on to there.
    assert.equal(place(edge, y), 0)
    if (place(edge - 1, y) !== -1) cut++
    if (place(edge - 110, y) === repeats - 110) still++
  }
  assert.ok(cut === 0, `cut off in ${cut} rows`)
  assert.ok(still > 200, 'farther away it is the pattern of the end')
})

test('A room may have materials of its own for the same signs', async () => {
  const [plain, own, second] = [0xff000011, 0xff000022, 0xff000033]
  const looks = { soft: false, tone: () => plain }
  const materials = { 1: { soft: false, tone: () => own }, 2: { soft: false, tone: () => second } }
  const rows = map('.')
  assert.ok((await painted(rows, looks)).includes(plain))
  const pixels = await painted(rows, looks, undefined, { room: { materials } })
  assert.ok(pixels.includes(own))
  assert.ok(!pixels.includes(plain) && !pixels.includes(second))
  const mixed = await painted(rows.replaceAll('#', '%'), looks, undefined, {
    room: { materials: { 2: materials[2] } },
  })
  assert.ok(mixed.includes(second) || mixed.includes(plain))
})

test('Pixels are only handed to canvases in ordinary memory, for Safari loses them in the other', () => {
  let asked = null
  plain({ getContext: (_, options) => (asked = options) })
  assert.equal(asked.willReadFrequently, true)
  const root = new URL('../../../src/', import.meta.url)
  const painters = globSync('**/*.js', { cwd: root }).filter((name) =>
    readFileSync(new URL(name, root), 'utf8').includes('putImageData('),
  )
  assert.ok(painters.includes('lands/kit/paint/ground.js'))
  for (const name of painters)
    assert.match(
      readFileSync(new URL(name, root), 'utf8'),
      /[^.\w]plain\(/,
      name + ' takes plain() of raster.js',
    )
})
