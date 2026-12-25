import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../../src/lands/kit/place.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { toy } from '../../../src/lands/kit/parts/toy.js'
import { open } from '../../helpers/land.mjs'

const room = Array.from({ length: 20 }, (_, r) => (r > 5 && r < 12 ? '.' : '#').repeat(40)).join('\n')
const seen = []
const land = (...things) => ({
  id: 'toys',
  at: [48000, 6404],
  rooms: [{ at: [0, 0], map: room }],
  look: { materials: {}, back: {}, passes: [] },
  things,
})
const bell = {
  id: 'bell',
  w: 10,
  h: 8,
  lasts: 1,
  word: 'Ring',
  does: (it, w) => void w.call('bell', it.x, it.y, it),
  paint: (b, x, y, u) => seen.push(u),
}
const here = { x: 48000 + 10 * 16 + 8, y: 6404 + 12 * 16 }

test('A toy answers, is what it was before, and leaves nothing in the save', () => {
  const { w, h, run, thing, events } = open(land(at(10, 11, toy(bell))), here)
  run('', 10)
  const it = thing('bell')
  const kept = w.found.size
  const u = () => {
    it.kind.paint(it, null, w, 0)
    return seen.at(-1)
  }
  assert.equal(u(), 0)
  assert.equal(it.kind.prompt(it, w), 'Ring')
  run('use', 1)
  assert.equal(it.times, 1)
  assert.ok(events.includes('operate'))
  assert.ok(w.rings.some((ring) => ring.name === 'bell'))
  run('', 30)
  assert.ok(u() > 0.2 && u() < 0.3)
  assert.equal(it.kind.prompt(it, w), null, 'not while it is busy')
  w.reduced = true
  assert.equal(u(), 0.5, 'and calm it holds still')
  run('', 100)
  assert.equal(u(), 0)
  assert.equal(w.found.size, kept)
  assert.ok(h.ground)
})

test('Whatever matters goes before a toy that stands in the same place', () => {
  const def = land(at(10, 11, toy(bell)), at(10, 11, lever({ id: 'lever', sets: 'gate', dx: 5 })))
  const { run, w } = open(def, here)
  run('', 10)
  assert.equal(w.target(w.hero)?.it.id, 'toys/lever')
})

test('With her hands full E puts down what she carries, also in front of a toy', () => {
  const { w, h, run, thing } = open(
    land(at(10, 11, toy(bell)), at(10, 11, { ...crate(), id: 'crate' })),
    here,
  )
  run('', 10)
  w.gear.tools.carry.lift(thing('crate'))
  run('', 10)
  assert.equal(w.carried, thing('crate'))
  assert.notEqual(w.target(h)?.it, thing('bell'))
  run('use', 1)
  run('', 60)
  assert.equal(w.carried, null)
  assert.equal(thing('bell').times, 0)
})
