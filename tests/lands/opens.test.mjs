// What tools/lands/explore.mjs opens on its way, with levers, loads and pages, and what it tells in the end.
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { door } from '../../src/lands/kit/parts/gates/door.js'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { moleStop } from '../../src/lands/kit/parts/travel/index.js'
import { look } from '../helpers/look.js'
import { ride } from '../../src/lands/kit/parts/rides/ride.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { listener } from '../../src/lands/kit/parts/tapes/listener.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { plate } from '../../src/lands/kit/parts/switches/plate.js'
import { explore, report as tell } from '../../tools/lands/explore.mjs'
import bench from './benches/explore.js'
import { land, map, one } from '../helpers/room.mjs'

const names = (result) => result.missed.map((it) => it.name).sort()

test('She finds the lever, rides the lift and comes to what lies behind the gate', () => {
  const result = explore(bench)
  assert.deepEqual(result.signals, ['gate'])
  assert.ok(result.rooms.every((room) => room.been > 0))
  // The gap is too wide without a tool, and the closet is only open on the old page.
  assert.deepEqual(names(result), ['barrel', 'far'])
  // Nobody comes out of the cellar.
  const cellar = bench.at[1] + 340 + 200
  assert.ok(result.lost.length > 8 && result.lost.every((node) => node.y > cellar))
})

test('With the gate shut she stays before it', () => {
  const result = explore(bench, { shut: true })
  assert.deepEqual(result.signals, [])
  assert.ok(result.rooms[1].been === 0)
  assert.ok(names(result).includes('home') && !names(result).includes('camp'))
  assert.ok(explore(bench, { shut: true, on: ['gate'] }).rooms[1].been > 0)
})

test('The umbrella and the cable carry her over the gap, the handheld opens the closet', () => {
  assert.deepEqual(names(explore(bench, { gear: ['umbrella'] })), ['barrel'])
  assert.deepEqual(names(explore(bench, { gear: ['cable'] })), ['barrel'])
  assert.deepEqual(names(explore(bench, { gear: ['handheld'] })), ['far'])
})

test('A stop of the moles is no hindrance to finding out where she can get', () => {
  const halt = land([{ at: [0, 0], map: map() }], {
    look,
    things: [at(12, 17, moleStop({ stop: 'marsh' }))],
  })
  assert.deepEqual(names(explore(halt)), [])
})

test('The search ends in time, says so, and names the ways out of the land', () => {
  const open = [1, 2, 3].map((n) => [39, n + 14, '.'])
  // High over the old road there is only sky beside it.
  const result = explore({ ...one(map(...open)), at: [3200, -2396] })
  assert.ok(result.ways.length > 0 && !result.ranOut)
  assert.match(tell(result), /out of the land at:/)
  assert.match(tell(explore(bench, { seconds: 0.01, partly: true })), /THE TIME RAN OUT/)
  // A test that asks where she is caught must not hear of places that were only never tried.
  assert.throws(() => explore(bench, { seconds: 0.01 }), /not enough to go everywhere/)
})

// Two halves of a room with a wall between them, and something in it that may open.
const halves = (...drawn) => map(...Array.from({ length: 17 }, (_, n) => [24, n + 1, '##']), ...drawn)
const beyond = [32, 17]
/** Whether she got to the other half. */
const across = ({ land, reached }) => reached[beyond[1] * land.sheet.cols + beyond[0]] === 1

test('She comes into a land that remembers something, or is on another channel', () => {
  // It fills the gap in the wall until the land remembers how it is opened, or something is different in it.
  const kind = {
    box: (it) =>
      it.land.kept.way || it.land.state.channel === 2
        ? null
        : { left: it.x - 16, right: it.x + 16, top: it.y - 304, bottom: it.y },
  }
  const room = {
    at: [0, 0],
    map: map([24, 17, 'a']),
    things: { a: { kind, id: 'bars', dx: 8, w: 32, h: 304 } },
  }
  const def = land([room], { look, fresh: { way: '' } })
  assert.ok(!across(explore(def)))
  assert.ok(across(explore(def, { kept: { way: 'the bell' } })))
  assert.ok(across(explore(def, { change: { channel: 2 } })))
})

test('A trapdoor that waits for what its own handle sets is opened', () => {
  const flaps = hatch({ when: 'own', wide: 4 })
  const floor = [14, 15].map((row) => [1, row, '#'.repeat(20) + '....' + '#'.repeat(14)])
  const def = land([{ at: [0, 0], map: map(...floor) }], {
    look,
    things: [
      at(22, 14, {
        ...flaps,
        sets: 'own',
        kind: { ...flaps.kind, use: (it, w) => (w.set(it.land, 'own', true, true), 'operate') },
      }),
    ],
  })
  const [x, y] = def.at
  const result = explore(def, { from: [x + 40, y + 14 * 16 - 2] })
  assert.deepEqual(result.signals, ['own'])
})

test('She goes through where a page has turned, and hears of pages that never show', () => {
  const pages = {
    ajar: [{ at: [24, 14], map: ['..', '..', '..', '..'] }],
    lost: [{ at: [2, 2], map: '==' }],
  }
  const def = {
    ...one(halves([8, 17, 'a']), { a: lever({ id: 'crank', sets: 'turned' }) }, { pages }),
    page: (x, y, w, { state }) => (state.ajar ? 'ajar' : 'now'),
    step: (land, w) => void w.change(land, { ajar: !!w.on(land, 'turned') }),
  }
  const result = explore(def)
  assert.ok(across(result))
  assert.deepEqual(result.pages, ['lost'])
  assert.match(tell(result), /pages that never showed: lost/)
  assert.ok(!across(explore(def, { shut: true })))
})

test('She carries what a plate waits for, and says what is only open while she stands on it', () => {
  const things = (weight, load) => ({
    p: plate({ id: 'plate', sets: 'way', weight }),
    g: gate({ id: 'gate', when: 'way', tall: 3 }),
    ...(load && { c: load }),
  })
  const room = (signs) => halves([24, 15, '..'], [24, 16, '..'], [24, 17, 'g.'], [6, 17, signs])
  const heavy = explore(one(room('p......s'), { ...things(2), s: stone({ id: 'stone', weight: 2 }) }))
  assert.ok(across(heavy))
  assert.deepEqual(
    [...heavy.loads].map(([load, it]) => [load.name, it.name]),
    [['stone', 'plate']],
  )
  const light = explore(one(room('p'), things(2)))
  assert.ok(!across(light))
  assert.match(tell(light), /plate at .*none of the loads/)
  const alone = explore(one(room('p'), things(1)))
  assert.deepEqual([...alone.held.keys()], ['way'])
})

test('With the handheld a ladder of the old page leads into an attic that is open today', () => {
  // The floor of the attic is ten squares over hers, and the ladder ends in the air beside it.
  const rung = (row) => ({ at: [12, row], map: '|' })
  const then = Array.from({ length: 11 }, (_, n) => rung(6 + n))
  const attic = map([15, 7, '#'.repeat(12)])
  const walk = (gear, more) => {
    const { nodes, lost } = explore(one(attic, {}, more), { gear })
    const up = nodes.filter(({ x, y }) => x > 80000 + 15 * 16 && y < 6404 + 7 * 16 + 1)
    return { today: up.some(({ old }) => !old), old: up.some(({ old }) => old), lost: lost.length }
  }
  assert.deepEqual(walk([], { then }), { today: false, old: false, lost: 0 })
  assert.deepEqual(walk(['handheld']), { today: false, old: false, lost: 0 })
  assert.equal(walk(['handheld'], { then }).today, true)
})

test('The screen is a way back out of a room that is walled up today', () => {
  const cell = [...Array(8).keys()].map((n) => [20, 10 + n, '#......#'])
  const roof = [20, 9, '########']
  const out = { then: [{ at: [20, 15], map: '.\n.\n.' }] }
  const from = [80000 + 23 * 16, 6404 + 18 * 16 - 2]
  const walk = (gear) => explore(one(map(roof, ...cell), {}, out), { gear, from })
  const outside = ({ nodes }) => nodes.some(({ x, old }) => !old && x < 80000 + 18 * 16)
  assert.equal(outside(walk([])), false)
  const seen = walk(['handheld'])
  assert.equal(outside(seen), true)
  assert.deepEqual(
    seen.lost.map(({ x, y }) => [x, y]),
    [],
  )
})

test('She gets off a ride at a ledge on its way that no leap reaches', () => {
  const cart = ride({ w: 40, h: 20, paint() {} })
  const upon = (options) => {
    const { nodes, lost } = explore(
      one(map([18, 13, '#####'], [10, 17, 'c']), { c: cart({ id: 'cart', to: [20, 0], ...options }) }),
    )
    assert.deepEqual(lost, [])
    return nodes.some(({ x, y }) => y === 6404 + 13 * 16 && x > 80000 + 18 * 16 && x < 80000 + 23 * 16)
  }
  assert.ok(!upon({}))
  assert.ok(upon({ halfway: [10, -5] }))
  assert.ok(!upon({ halfway: { x: 80000 + 20.5 * 16, y: 6404 + 13 * 16, when: 'never' } }))
})

test('A listener has a word beside E and no list of things to say, and hears the console', () => {
  const ear = listener({ id: 'ear', tune: 'ember', look: 'horn', sets: 'way' })
  const things = { g: gate({ id: 'gate', when: 'way', tall: 3 }), e: ear }
  const room = one(halves([24, 15, '..'], [24, 16, '..'], [24, 17, 'g.'], [6, 17, 'e']), things)
  assert.ok(across(explore(room, { gear: ['handheld'] })))
  assert.ok(!across(explore(room)))
})

test('A door that is barred on its other side stays shut for whoever comes creeping', () => {
  const low = [15, 14, 13].map((row) => [0, row, '#'.repeat(20)])
  const wall = Array.from({ length: 13 }, (_, row) => [19, row, '#'])
  const def = land([{ at: [0, 0], map: map(...wall, ...low) }], {
    look,
    things: [at(19, 17, door({ side: 'right', tall: 2 }))],
  })
  const far = (col) => {
    const { nodes } = explore(def, { from: [80000 + col * 16 + 8, 6404 + 18 * 16 - 2] })
    return nodes.map((node) => Math.floor((node.x - 80000) / 16))
  }
  assert.ok(Math.max(...far(17)) < 20)
  assert.ok(Math.min(...far(24)) < 18)
})

test('A door that opens for a mouse is no way for her', () => {
  // The door is barred on her side, and the mouse runs to and fro through it.
  const mouse = {
    paint() {},
    step(it, w) {
      it.x = it.homeX + 60 * Math.sin(w.time * 2)
      const flap = it.land.things.find((other) => other.name === 'flap')
      if (Math.abs(it.x - flap.x) < 20) flap.kind.admit(flap, w, it)
    },
  }
  const room = halves(...[15, 16].map((row) => [24, row, '..']), [24, 17, 'd.'])
  const def = one(room, {
    d: [door({ id: 'flap', side: 'right' }), { kind: mouse, id: 'mouse', free: true }],
  })
  const result = explore(def)
  assert.ok(!across(result))
  // Whatever is only there to be looked at is not among what she has missed.
  assert.deepEqual(names(result), [])
})

test('What is only there to be looked at is not called out of reach', () => {
  const lantern = { paint() {}, light: (it) => ({ x: it.x, y: it.y, radius: 60 }) }
  const high = [20, 4]
  const def = (more) =>
    one(map([...high, 'a'], [19, 5, '====']), { a: { kind: lantern, id: 'high', free: true, ...more } })
  assert.deepEqual(names(explore(def())), [])
  for (const more of [{ sets: 'seen' }, { id: 'girl:try' }, { kind: { use() {} } }])
    assert.equal(explore(def(more)).missed.length, 1)
})

test('What has no word for her where she stands is not taken for solved', () => {
  // A bolt over the way, with a word only for whoever stands above it.
  const bolt = (word) => ({
    kind: { paint() {}, use() {}, prompt: (it, w) => (word || w.hero.y < it.y - 8 ? 'Open' : null) },
    sets: 'way',
  })
  const room = halves([24, 15, '..'], [24, 16, '..'], [24, 17, 'g.'], [6, 17, 'b'])
  const things = (word) => ({ g: gate({ id: 'gate', when: 'way', tall: 3 }), b: bolt(word) })
  const known = explore(one(room, things(true)))
  assert.deepEqual([across(known), [...known.granted.keys()]], [true, ['way']])
  const dumb = explore(one(room, things(false)))
  assert.deepEqual([across(dumb), [...dumb.granted.keys()]], [false, []])
})
