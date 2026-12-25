import assert from 'node:assert/strict'
import test from 'node:test'
import { cell, sitting } from '../../../src/lands/kit/paint/ground.js'
import { earth } from '../../../src/lands/kit/paint/matter.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { at } from '../../../src/lands/kit/place.js'
import { open } from '../../helpers/land.mjs'

// The pocket has a floor, a roof with a niche in it and a step, so that every kind of edge is there.
const pocket = ['??,,,,,,', '#,,,,##,', '??,,,,,,', '??,,,,,,']
// A way down into the ground from above, where the floor over it has to roll on as if nothing were there.
const shaft = (r) => {
  if (r < 5) return ':'.repeat(40)
  const ground = '#'.repeat(r < 6 ? 14 : 40).padStart(40, r < 6 ? ':' : '#')
  return r > 5 && r < 10 ? ground.slice(0, 20) + (r < 8 ? '???' : ',,,') + ground.slice(23) : ground
}
const rows = (inside) =>
  Array.from({ length: 20 }, (_, r) => {
    if (inside === 'shaft') return shaft(r)
    if (inside === 'hill') return shaft(r).replace(/[?,]/g, '#')
    if (r < 5) return ':'.repeat(40)
    if (!inside || r < 8 || r > 11) return ':'.repeat(8) + '#'.repeat(32)
    return ':'.repeat(8) + pocket[r - 8] + '#'.repeat(24)
  })
const land = (id, inside, seen) => ({
  id,
  at: [48000, 6404],
  look: {
    materials: { 1: earth() },
    back: { tone: () => 0xff0000ff },
    passes: [
      (b, s, k) =>
        seen.push([s.col, s.row, s.stuff, s.flags & k.solid, s.open(0, 1), s.open(0, -1)].join()),
    ],
  },
  rooms: [{ at: [0, 0], map: rows(inside).join('\n') }],
})

/** The first picture of a land under its cover, and everything there is to decorate in it. */
function covered(inside) {
  const seen = []
  const { land: raised } = open(land(inside || 'solid', inside, seen), { x: 48040, y: 6480 })
  const picture = {}
  const ctx = new Proxy(
    {
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: ({ data }) => (picture.data = data),
    },
    { get: (own, name) => own[name] ?? (() => {}), set: () => true },
  )
  const before = globalThis.document
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    const x = Math.ceil(48000 / cell) * cell
    for (const _ of sitting(raised, x, 6404, { cover: true }));
  } finally {
    globalThis.document = before
  }
  return { data: picture.data, seen }
}

test('Under its cover a hidden place looks like solid rock, up to its edges', () => {
  for (const [secret, rock] of [
    ['pocket', false],
    ['shaft', 'hill'],
  ]) {
    const [hidden, solid] = [covered(secret), covered(rock)]
    assert.ok(hidden.data.some((value) => value > 0))
    assert.equal(Buffer.compare(Buffer.from(hidden.data), Buffer.from(solid.data)), 0)
    assert.deepEqual(hidden.seen, solid.seen)
  }
})

test('A lamp that hangs in a covered place is neither seen nor felt before the place is found', () => {
  const things = [at(12, 9, lamp({ id: 'low', look: 'paper', cord: 6 }))]
  const { w, run, thing } = open({ ...land('dim', 'pocket', []), things }, { x: 48040, y: 6480 })
  run('', 2)
  assert.equal(w.covered(thing('low')), true)
  assert.equal(w.lights.length, 0)
  for (const veil of thing('low').land.veils) veil.found = true
  run('', 60)
  assert.equal(w.covered(thing('low')), false)
  assert.equal(w.lights.length, 1)
})

test('A ladder in a covered place is covered with it', () => {
  const map = rows(false).map((row, r) =>
    r === 8 || r === 9 ? row.slice(0, 20) + ',|' + row.slice(22) : row,
  )
  const well = { ...land('well', false, []), rooms: [{ at: [0, 0], map: map.join('\n') }] }
  const { land: raised, w } = open(well, { x: 48040, y: 6480 })
  assert.equal(raised.veils.length, 1)
  assert.equal(raised.veils[0].cells.size, 4)
  assert.ok(w.covered({ land: raised, x: 48000 + 21 * 16 + 8, y: 6404 + 10 * 16, h: 16 }))
})
