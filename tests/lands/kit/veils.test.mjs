import assert from 'node:assert/strict'
import test from 'node:test'
import { look } from '../../helpers/look.js'
import { open } from '../../helpers/land.mjs'
import { sitting } from '../../../src/lands/kit/paint/ground.js'
import { rockAround } from '../../../src/lands/kit/world/veils.js'

// A corner that nobody has found looks like rock through and through: no roots, no tufts, no lit edge.

const nothing = () => {}
class Sheet {
  constructor(width, height) {
    Object.assign(this, { width, height })
  }
  getContext() {
    const createImageData = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
    return new Proxy({}, { get: (_, name) => (name === 'createImageData' ? createImageData : nothing) })
  }
}
test.before(() => (globalThis.OffscreenCanvas = /** @type {any} */ (Sheet)))
test.after(() => delete globalThis.OffscreenCanvas)

const hidden = `
....................############
....................?,,,,,,#####
....................?,,,,,,#####
....................?,,,,,,#####
################################
`
const room = (id, lines) => ({
  id,
  at: [50000, 6404],
  look,
  rooms: [
    {
      at: [0, 0],
      map: Array.from({ length: 20 }, (_, r) =>
        (r < 2 ? '#'.repeat(40) : (lines[r - 2] ?? lines.at(-1))).padEnd(40, '#'),
      ).join('\n'),
    },
  ],
})
const lines = hidden.trim().split('\n')
const raise = (id, map) => open(room(id, map), { x: 50100, y: 6470 }).land

/** What every pass is told about the squares of a cell, and in the end that cell. */
function told(land, cover) {
  const seen = []
  const pass = (b, s) => {
    const near = [-3, -2, -1, 0, 1, 2, 3].flatMap((n) => [s.open(0, n), s.open(n, 0)])
    seen.push([s.col, s.row, s.flags, near].join())
  }
  const around = Object.create(land, { look: { value: { ...look, passes: [pass] } } })
  const x = Math.floor(50300 / 256) * 256
  for (const step of sitting(around, x, 6404, { cover })) void step
  return seen
}

test('Covered, a hidden corner is decorated like the rock it seems to be', () => {
  const secret = raise('secret', lines)
  const rock = raise('rock', [...lines.map((line) => line.replace(/[?,]/g, '#'))])
  assert.deepEqual(told(secret, true), told(rock, false))
  assert.notDeepEqual(told(secret, false), told(rock, false), 'and once it is open it is not')
})

test('The rock round it is covered too, and the open room is not', () => {
  const land = raise('secret', lines)
  const { cols } = land.sheet
  const rock = rockAround(land, land.veils[0])
  const at = (col, row) => rock.has(row * cols + col)
  assert.ok(at(24, 2) && at(24, 6) && at(24, 7) && at(28, 4))
  assert.ok(!at(24, 8) && !at(29, 4), 'only as deep as an edge is painted')
  assert.ok(!at(19, 4) && !at(24, 4), 'neither the open room nor the corner itself')
})
