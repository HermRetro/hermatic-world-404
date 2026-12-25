import assert from 'node:assert/strict'
import test from 'node:test'
import { fits } from '../../../src/lands/kit/body.js'
import { at } from '../../../src/lands/kit/place.js'
import { keyhole } from '../../../src/lands/kit/parts/instruments/index.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { ropeway } from '../../../src/lands/kit/parts/rides/index.js'
import { ring } from '../../../src/lands/kit/parts/sockets/ring.js'
import { button } from '../../../src/lands/kit/parts/switches/button.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { lands } from '../../../src/stream/rules.js'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'

// What depends on a page of the world, when that page goes: she, a load, a ring, a niche, a signal.
const [left, top] = [48000, 9604]
const X = (col) => left + col * 16
const Y = (row) => top + row * 16
const floor = 17
let made = 0

const hall = (draw = () => null) =>
  Array.from({ length: 20 }, (_, r) =>
    Array.from({ length: 40 }, (_, c) =>
      !r || !c || c === 39 || r >= floor ? '=' : (draw(c, r) ?? '.'),
    ).join(''),
  ).join('\n')
/** Rock on the other page between two columns, over the floor and under a roof. */
const shut = (from, to, high = 3) =>
  Array.from({ length: floor - high }, () => ' '.repeat(from) + '='.repeat(to - from)).join('\n')

/** A hall that shows its page `now` or, after `turn('b')`, the other one. */
function place(col, things, { draw, other = ' ', high = 0, ...more } = {}) {
  const def = {
    id: 'gone-' + made++,
    at: [left, top],
    look,
    things,
    rooms: [
      {
        at: [0, 0],
        map: hall(draw),
        then: [{ at: [1, 1], map: '.' }],
        pages: { b: [{ at: [0, high], map: other }] },
      },
    ],
    ground: (land) => (land.state.shows = 'now'),
    page: (x, y, w, land) => land.state.shows,
  }
  const game = open(def, { x: X(col), y: Y(floor) - 4, ...more })
  const { w, h, land, run } = game
  run('', 10)
  return {
    ...game,
    turn: (shows, options) => w.change(land, { shows }, options),
    on: (name) => !!w.on(land, name),
    stuck: () => !h.ride && !fits(w, h, Math.round(h.x), Math.round(h.y)),
  }
}

test('A plate whose page goes lets go of its signal, and takes it up again when it comes back', () => {
  const { run, turn, on } = place(4, [
    at(12, 16, plate({ id: 'p', sets: 'gate', page: 'now' })),
    at(12, 14, crate({ id: 'c' })),
  ])
  run('', 60)
  assert.equal(on('gate'), true)
  turn('b')
  run('', 60)
  assert.equal(on('gate'), false)
  turn('now')
  run('', 60)
  assert.equal(on('gate'), true)
})

test('What was wound up or pushed runs down although its page has gone', () => {
  const { run, turn, on, thing, h } = place(
    10,
    [
      at(10, 16, keyhole({ id: 'k', sets: 'wound', seconds: 1, page: 'now' })),
      at(20, 16, button({ id: 'b', sets: 'pushed', seconds: 1, page: 'now' })),
    ],
    { found: ['item:key'] },
  )
  run('use')
  run('', 200, () => on('wound'))
  assert.equal(on('wound'), true)
  h.x = X(20) + 8
  h.vx = 0
  run('use')
  assert.equal(on('pushed'), true)
  turn('b')
  run('', 20)
  assert.deepEqual([on('wound'), on('pushed')], [true, true])
  run('', 160)
  assert.deepEqual([on('wound'), on('pushed')], [false, false])
  assert.equal(thing('b').on, false)
})

test('A load she carries off its page or its time is there wherever she sets it down', () => {
  const { run, turn, w, thing } = place(11, [at(11, 16, crate({ id: 'c', page: 'now' }))])
  const it = thing('c')
  run('use')
  assert.equal(w.carried === it, true)
  turn('b')
  run('', 10)
  assert.equal(w.here(it), true)
  run('use')
  run('', 60)
  assert.equal(w.carried, null)
  assert.equal(w.here(it), true)
  assert.equal(w.target(w.hero)?.label, 'Lift')
  // Sent home it belongs to its page again.
  w.begin(it)
  assert.equal(w.here(it), false)
  turn('now')
  assert.equal(w.here(it), true)
})

test('What she lifts through the handheld comes out of the old page with her', () => {
  const { run, w, h, thing } = place(10.4, [at(11, 16, { ...crate({ id: 'c' }), era: 'then' })], {
    gear: ['handheld'],
  })
  const it = thing('c')
  run('use', 60)
  assert.equal(h.old, true)
  run('use+jump')
  assert.equal(w.carried === it, true)
  run('', 60)
  assert.deepEqual([!!h.old, w.here(it)], [false, true])
  run('use')
  run('', 60)
  assert.deepEqual([w.carried, w.here(it), w.target(h)?.label], [null, true, 'Lift'])
})

test('A niche takes what lies in it along, and its signal rests until both are back', () => {
  const { run, turn, on, w, thing } = place(8, [
    at(8, 16, crate({ id: 'c' })),
    at(12, 16, rest({ id: 'n', takes: 'crate', sets: 'full', page: 'now' })),
  ])
  const it = thing('c')
  run('use')
  run('right', 90, () => w.target(w.hero)?.label === 'Place')
  run('', 20)
  run('use')
  run('', 10)
  assert.deepEqual([thing('n').has === it, on('full')], [true, true])
  turn('b')
  run('', 10)
  assert.deepEqual([w.here(it), on('full'), !!w.target(w.hero)], [false, false, false])
  turn('now')
  run('', 10)
  assert.deepEqual([w.here(it), on('full'), w.target(w.hero)?.label], [true, true, 'Take'])
})

test('A ring lets go of her and of its signal when its page goes', () => {
  const { run, turn, on, h, w } = place(
    12,
    [at(12, 9, ring({ id: 'r', sets: 'held', hang: false, free: true, page: 'now' }))],
    { gear: ['cable'] },
  )
  run('use')
  run('', 60)
  assert.deepEqual([h.hold?.kind, on('held')], ['cable', true])
  turn('b')
  run('', 3)
  assert.deepEqual([h.hold, w.gear.tools.cable.hanging, on('held')], [null, null, false])
  run('', 120)
  assert.equal(h.y, Y(floor))
})

test('Thorns never wind her back into rock that has closed there since', () => {
  const { run, turn, h, stuck } = place(4, [], {
    draw: (c, r) => (c >= 30 && r === floor - 1 ? '^' : null),
    other: shut(0, 28),
    high: 3,
  })
  run('right', 600, () => h.x >= X(28) + 10)
  run('', 5)
  assert.equal(turn('b'), true)
  let inside = 0
  let wounds = 0
  for (let i = 0; i < 6; i++)
    run('right', 200, () => {
      if (h.rewound?.at === undefined) return false
      wounds = h.rewound.at
      inside = stuck() ? inside + 1 : 0
      return false
    })
  assert.ok(wounds > 0, 'she ran into the thorns')
  run('', 200)
  assert.equal(stuck(), false)
  assert.ok(h.x >= X(28))
})

test('Whatever closes around her, she comes out: the nearest gap, her own trail, the last fire', () => {
  const { run, land, h, w, stuck } = place(4, [], { other: shut(0, 40, 1), high: 1 })
  run('right', 300)
  // Rock everywhere, without asking her.
  land.state.shows = 'b'
  run('', 400)
  assert.equal(stuck(), false)
  assert.equal(w.rewinding, null)
  run('right', 30)
  assert.ok(Math.abs(h.vx) > 100, 'and can walk')
})

test('A ride whose end has closed meanwhile does not set her down in rock', () => {
  const { run, turn, h, stuck, thing } = place(6, [at(6, 16, ropeway({ id: 'way', to: [24, 0] }))], {
    other: shut(26, 39),
    high: 3,
  })
  run('', 30)
  run('use')
  run('', 60)
  assert.equal(h.ride?.ride === thing('way'), true)
  assert.equal(turn('b'), true)
  let inside = 0
  run('', 1500, () => {
    if (stuck()) inside++
    return false
  })
  assert.equal(inside, 0)
  turn('now')
  run('', 1500, () => !h.ride)
  assert.equal(h.ride, null)
})

test('What carries her stays until she has got out, although its page has gone', () => {
  const { run, turn, h, w, thing } = place(6, [
    at(6, 16, ropeway({ id: 'way', to: [24, 0], page: 'now' })),
  ])
  run('', 30)
  run('use')
  run('', 60)
  turn('b')
  assert.equal(w.here(thing('way')), true)
  run('', 900, () => !h.ride)
  assert.equal(h.ride, null)
  assert.equal(h.y, Y(floor))
  assert.equal(w.here(thing('way')), false)
})

test('A thing of a land may keep whatever carries her as its own `ride`, and has its page all the same', () => {
  const kind = {
    reach: 12,
    use: () => 'operate',
    start: (it) => (it.ride = { land: 'here', step: () => {} }),
  }
  const { run, turn, thing, w } = place(4, [at(12, 16, { id: 'cage', kind, w: 16, h: 32, page: 'now' })])
  run('', 5)
  assert.equal(w.here(thing('cage')), true)
  turn('b')
  run('', 5)
  assert.equal(w.here(thing('cage')), false)
})

test('Whoever arrives where rock stands stays there if the land shows her another page in its first step', () => {
  const { g, w, land, h, run } = place(4, [], { other: shut(12, 24), high: 3 })
  land.state.shows = 'b'
  land.def.step = () => (land.state.shows = 'now')
  lands().visit(g, { land: land.id, x: X(18), y: Y(floor) - 4 })
  run('')
  assert.equal(land.state.shows, 'now')
  assert.ok(Math.abs(h.x - X(18)) < 2 && fits(w, h, Math.round(h.x), Math.round(h.y)))
})

test('She falls once the rope she hangs on is gone', () => {
  const { h, run, turn } = place(6, [], {
    draw: (c) => (c === 6 ? '|' : null),
    other: Array(floor - 1)
      .fill('      .')
      .join('\n'),
    high: 1,
  })
  run('up', 60)
  run('', 30)
  assert.equal(h.hold?.kind, 'rope')
  assert.ok(h.y < Y(floor) - 60)
  turn('b')
  run('', 200)
  assert.deepEqual([h.hold, h.y], [null, Y(floor)])
})
