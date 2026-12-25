import assert from 'node:assert/strict'
import test from 'node:test'
import { seams, torn } from '../../../src/lands/kit/paint/edges.js'
import { fittings, growth } from '../../../src/lands/kit/paint/fittings.js'
import { air, ledge, solid, water, climb } from '../../../src/lands/kit/tiles.js'
import { open } from '../../helpers/land.mjs'

const k = { air, ledge, solid, water, climb }
const depths = []
const plain = (colour) => ({ tone: () => colour })
const room = (inside) =>
  Array.from({ length: 20 }, (_, r) =>
    r > 3 && r < 9 ? inside : r < 14 ? '#'.repeat(40) : '#'.repeat(20) + '&'.repeat(20),
  )
const { land } = open(
  {
    id: 'edges',
    at: [48000, 6404],
    look: {
      materials: {
        1: plain(0xff000001),
        4: { tone: (x, y, up, down) => (depths.push([up, down]), 0xff000004) },
      },
      back: plain(0xff000009),
      passes: [],
    },
    rooms: [{ at: [0, 0], map: room('#' + '.'.repeat(9) + ':'.repeat(9) + '#'.repeat(21)).join('\n') }],
  },
  { x: 48040, y: 6530 },
)

/** Every rectangle a pass draws at one square of the land. */
function drawn(pass, c, r) {
  const { bits, stuff, cols } = land.sheet
  const at = (dc, dr) => (r + dr) * cols + c + dc
  const seen = []
  const spot = {
    x: land.left + c * 16 + 8,
    y: land.top + r * 16,
    col: land.col0 + c,
    row: land.row0 + r,
    flags: bits[at(0, 0)],
    stuff: stuff[at(0, 0)] || 1,
    chance: () => 0.5,
    matter: (dc = 0, dr = 0) => land.look.materials[stuff[at(dc, dr)] || 1],
    open: (dc, dr) => !(bits[at(dc, dr)] & solid),
    is: (dc, dr, bit) => (bits[at(dc, dr)] & bit) > 0,
    floor: () => land.top + r * 16,
    roof: () => land.top + r * 16 + 16,
  }
  const b = {
    d: (tone, x, y, w, h) => seen.push({ tone, x: x - spot.x + 8, y: y - spot.y, w, h }),
    line: (tone, x, y) => seen.push({ tone, x: x - spot.x + 8, y: y - spot.y, line: true }),
  }
  pass(b, spot, k, { land })
  return seen
}

test('A wall breaks off unevenly in the open air beside it, and ends straight where it has a frame', () => {
  const wall = 'rgb(9,0,0)'
  const rag = drawn(torn(), 10, 5).filter((one) => one.tone === wall)
  const reach = Array.from({ length: 16 }, (_, y) => rag.filter((one) => one.y === y).length)
  assert.ok(new Set(reach).size > 1 && Math.min(...reach) >= 1 && Math.max(...reach) <= 15, reach.join())
  assert.ok(rag.every((one) => one.x < 15))
  assert.equal(drawn(torn({ straight: (s) => s.col === land.col0 + 10 }), 10, 5).length, 0)
  assert.equal(drawn(torn(), 12, 5).length, 0, 'far from the wall')
  assert.equal(drawn(torn(), 9, 5).length, 0, 'the wall itself')
})

test('One ground lies over the edge of the other and never the other way', () => {
  const over = seams({ over: (a) => a === 4, edge: null })
  depths.length = 0
  const lies = drawn(over, 19, 16)
  assert.ok(lies.length > 16 && lies.every((one) => one.tone === 'rgb(4,0,0)' && one.x > 0))
  assert.ok(
    depths.every(([up, down]) => up === 40 && down === 40),
    'there is no edge near it',
  )
  assert.equal(drawn(over, 20, 16).length, 0)
  assert.equal(drawn(over, 10, 16).length, 0)
})

test('Short boards on a wall are held by one long strut if the land wants that', () => {
  const spot = (n, flags = {}) => ({
    x: 100 + n * 16,
    y: 100,
    flags: ledge,
    chance: () => 0.5,
    matter: (dc = 0, dr = 0) => land.look.materials[stuff[at(dc, dr)] || 1],
    open: (dc) => n + dc >= 0,
    is: (dc, dr, bit) => bit === ledge && !dr && n + dc >= 0 && n + dc < 4,
    ...flags,
  })
  const struts = (options) => {
    const lines = []
    const b = { d() {}, line: (tone, x0, y0, x1, y1) => lines.push([x0, x1, y0 - y1]) }
    fittings(options)(b, spot(3), { ...k, thorn: 1 << 20, veil: 1 << 21 }, { land })
    return lines
  }
  const long = struts({ arms: 4 }).filter(([from, to, deep]) => from === 92 && to > 140 && deep > 20)
  assert.equal(long.length, 2, 'from the wall to the free end, with its outline')
  assert.equal(struts({ arms: 3 }).filter(([from]) => from === 92).length, 0)
  assert.equal(struts({}).filter(([from]) => from === 92).length, 0)
})

test('What hangs from a roof leaves room for her below it', () => {
  const natural = { soft: true, stones: null }
  /** How far below a roof roots and stalactites end in a passage so many squares high. */
  const longest = (high, plenty) => {
    let most = 0
    const reach = (y, h) => (most = Math.max(most, y + h))
    const b = { d: (_, x, y, w, h = 1) => reach(y, h), hanging: (x, y, long) => reach(y, long) }
    for (let n = 0; n < 40; n++) {
      let turn = n
      const spot = {
        x: 0,
        y: -16,
        flags: solid,
        stuff: 1,
        chance: () => (((turn += 0.377) * 7.3) % 1) * 0.999,
        matter: () => natural,
        open: (_, dr) => dr > 0 && dr <= high,
        is: () => false,
        floor: () => -16,
        roof: () => 0,
      }
      growth({ roots: 1, spikes: 1, stones: 0, ...plenty })(b, spot, k, { land })
    }
    return most
  }
  assert.ok(longest(2) <= 8, `just a stub where she has to bend down, not ${longest(2)}`)
  assert.ok(longest(3) <= 3 * 16 - 38, `${longest(3)} with three squares`)
  assert.ok(longest(4) <= 4 * 16 - 38, `${longest(4)} with four squares`)
  assert.ok(longest(8) > 30, 'and as long as they like in a high room')
})

test('A bracket shows its wood, and there is none where a strut already holds the boards', () => {
  const at = (n) => ({
    x: 100 + n * 16,
    y: 100,
    flags: ledge,
    chance: () => 0.5,
    open: (dc) => n + dc >= 0,
    is: (dc, dr, bit) => bit === ledge && !dr && n + dc >= 0 && n + dc < 4,
  })
  const wood = '#abcdef'
  const wooden = (options) => {
    const seen = new Map()
    const d = (tone, x, y, w, h) => {
      for (let u = 0; u < w; u++) for (let v = 0; v < h; v++) seen.set(x + u + ':' + (y + v), tone)
    }
    const flags = { ...k, thorn: 1 << 20, veil: 1 << 21 }
    fittings({ prop: [wood, wood], ...options })({ d, line() {} }, at(0), flags, { land })
    return [...seen.values()].filter((tone) => tone === wood).length
  }
  assert.ok(wooden({}) >= 9, 'its outline does not cover it')
  assert.equal(wooden({ arms: 4 }), 0)
})
