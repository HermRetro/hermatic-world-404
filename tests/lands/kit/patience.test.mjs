import assert from 'node:assert/strict'
import test from 'node:test'
import { painted } from '../../../src/lands/kit/paint/cells.js'
import { sitting, cell } from '../../../src/lands/kit/paint/ground.js'
import { fittings, growth } from '../../../src/lands/kit/paint/fittings.js'
import { begin, patience } from '../../../src/lands/kit/paint/patience.js'
import { open } from '../../helpers/land.mjs'
import { slow } from '../../helpers/slow.mjs'

const map = Array.from({ length: 20 }, (_, r) => (r > 5 && r < 14 ? '..' : '##').repeat(20)).join('\n')
const at = [102400, 6148]
const top = at[1]

/** A land of several rooms in a row whose every pixel of ground takes its time. */
function raise(page, { rooms = 3, passes = [], color = 0xff00ff00 } = {}) {
  const tone = (x, y) => (page.spend(), (color ^ (x * 31 + y * 17)) >>> 0)
  const def = {
    id: 'slow',
    at,
    look: { materials: { 1: { soft: true, tone } }, back: { tone }, passes },
    rooms: Array.from({ length: rooms }, (_, n) => ({ at: [n, 0], map })),
  }
  return open(def, { x: at[0] + 100, y: top + 14 * 16 }).land
}
const run = (job) => {
  for (;;) {
    const { done, value } = job.next()
    if (done) return value
  }
}
const view = (x) => ({ ox: x, oy: top, W: 512, H: 256 })
function frame(cells, page, land, x) {
  const { ox, oy, W, H } = view(x)
  const start = page.now()
  page.copies.length = 0
  begin()
  const leaves = [{ name: 'now', rects: [[ox, oy, W, H]] }]
  cells.show(page.screen.getContext(), land, leaves)
  cells.expect(land, leaves, view(x))
  cells.tidy(view(x))
  return page.now() - start
}

test('A cell of ground is painted in short sittings, whatever its materials cost', () => {
  const page = slow()
  try {
    const job = sitting(raise(page), at[0], top)
    let longest = 0
    let whole = 0
    for (let done = false; !done;) {
      const start = page.now()
      done = !!job.next().done
      longest = Math.max(longest, page.now() - start)
      whole += page.now() - start
    }
    assert.ok(whole > 100, 'the page is slow')
    assert.ok(longest <= whole / 30, `${longest} of ${whole} ms in one sitting`)
  } finally {
    page.end()
  }
})

test('Two cells that are painted by turns look like two painted one after the other', () => {
  const page = slow()
  try {
    const land = raise(page, { passes: [fittings(), growth({ roots: 0.5, spikes: 0.5 })] })
    const cellAt = (n) => sitting(land, at[0] + n * cell, top)
    const alone = [0, 1].map((n) => run(cellAt(n)))
    const jobs = [0, 1].map(cellAt)
    const both = [null, null]
    while (both.includes(null))
      for (const [n, job] of jobs.entries()) {
        const { done, value } = both[n] ? { done: false, value: null } : job.next()
        if (done) both[n] = value
      }
    for (const n of [0, 1]) {
      assert.equal(
        Buffer.compare(Buffer.from(both[n].pixels.buffer), Buffer.from(alone[n].pixels.buffer)),
        0,
      )
      assert.ok(both[n].calls.length > 20)
      assert.ok(both[n].calls.join() === alone[n].calls.join())
    }
  } finally {
    page.end()
  }
})

test('No frame waits for a place she was not expected in: it shows in squares until it is painted', () => {
  const page = slow()
  try {
    const land = raise(page)
    const cells = painted()
    const most = patience.sight + patience.ahead + 10
    const wide = () => page.copies.map(([image]) => image.pixels.length)
    let frames = 0
    do {
      const time = frame(cells, page, land, at[0])
      assert.ok(time <= most, `a frame of ${time} ms`)
      assert.ok(page.copies.length > 0, 'there is always something in sight')
      if (!frames) assert.ok(wide().every((n) => n === 16 * 16))
    } while (++frames < 400 && wide().some((n) => n < cell * cell))
    assert.ok(frames > 10 && frames < 400, `finished after ${frames} frames`)
  } finally {
    page.end()
  }
})

test('While she walks the ground is painted before it comes into sight', () => {
  const page = slow({ price: 1 / 5000 })
  try {
    const land = raise(page, { rooms: 5 })
    const cells = painted()
    for (let n = 0; n < 200; n++) frame(cells, page, land, at[0])
    for (let x = 0; x < 1800; x += 4) {
      frame(cells, page, land, at[0] + x)
      assert.ok(
        page.copies.every(([image]) => image.pixels.length === cell * cell),
        `squares at ${x}`,
      )
    }
  } finally {
    page.end()
  }
})

test('What is painted belongs to one land and not to its name', () => {
  const page = slow({ price: 0 })
  try {
    const cells = painted()
    const picture = (color) => {
      frame(cells, page, raise(page, { color }), at[0])
      return page.copies[0][0].pixels[20 * cell + 20]
    }
    assert.notEqual(picture(0xff00ff00), picture(0xff0000ff))
  } finally {
    page.end()
  }
})

test('Only what the last frame asked for is painted, and nothing twice', () => {
  const page = slow()
  try {
    const land = raise(page, { rooms: 5 })
    const cells = painted()
    // She leaves before anything is done.
    for (let n = 0; n < 3; n++) frame(cells, page, land, at[0])
    const start = page.now()
    let frames = 0
    const far = at[0] + 2048
    do frame(cells, page, land, far)
    while (++frames < 1000 && page.copies.some(([image]) => image.pixels.length < cell * cell))
    // Two cells are in sight there, and each costs what its pixels do.
    const price = (2 * cell * cell) / 500
    assert.ok(page.now() - start < 1.1 * price, `${page.now() - start} ms for ${price}`)
  } finally {
    page.end()
  }
})
