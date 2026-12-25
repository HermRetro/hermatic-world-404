// Where her body can get to, as tools/lands/explore.mjs finds it out: over floors, ropes and water of every sort.
import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorld } from '../../src/lands/kit/world.js'
import { at } from '../../src/lands/kit/place.js'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { paddles } from '../../src/lands/kit/parts/rides/index.js'
import { look } from '../helpers/look.js'
import { ring } from '../../src/lands/kit/parts/sockets/ring.js'
import { spring } from '../../src/lands/kit/parts/movers/spring.js'
import { album } from '../../tools/lands/poses.mjs'
import { homeward } from '../../tools/lands/homeward.mjs'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { explore, report as tell } from '../../tools/lands/explore.mjs'
import { shortcomings } from '../../tools/lands/through.mjs'
import { counted, viewer } from '../../tools/lands/views.mjs'
import { stand, walker } from '../../tools/lands/walker.mjs'
import { open } from '../../tools/lands/world.mjs'
import ground from './benches/ground.js'
import water from './benches/water.js'
import { lamp, land, map, one } from '../helpers/room.mjs'

test('The counted ground is the same as the real one', () => {
  const w = createWorld()
  const raised = w.raise(ground)
  const quick = counted(raised, w.plane.filled)
  let wrong = 0
  for (let x = raised.left; x < raised.right; x += 3)
    for (let y = raised.top; y < raised.bottom - 40; y += 5)
      for (const tall of [1, 13, 34])
        if (quick(x, y, y + tall) !== w.plane.filled(x, y, y + tall)) wrong++
  assert.equal(wrong, 0)
})

test('Where two pages meet in the middle of a square, a view of it has the ground of both', () => {
  // A tall case on one page, a low bank on the other.
  const wall = map([20, 10, '######'], [20, 11, '######'], [20, 12, '######'], [20, 13, '######'])
  const bank = map([20, 13, '######'])
  const w = createWorld()
  const raised = w.raise(
    one(
      wall,
      {},
      { pages: { wet: [{ at: [0, 0], map: bank }] } },
      { page: (x) => (x >= 80000 + 20 * 16 + 3 ? 'wet' : 'now') },
    ),
  )
  const { filled } = w.plane
  const { now } = viewer(w, raised).look()
  let wrong = 0
  for (let x = raised.left + 18 * 16; x < raised.left + 28 * 16; x++)
    for (let y = raised.top + 8 * 16; y < raised.top + 15 * 16; y++)
      if (now.filled(x, y, y + 1) !== filled(x, y, y + 1)) wrong++
  assert.equal(wrong, 0)
})

test('A thing that has another number of boxes every time is remembered by a few of them', () => {
  const it = { id: 'word', x: 0, y: 0, w: 16, h: 16, many: 0, kind: { box: () => [] } }
  const boxesOf = ({ many }) =>
    Array.from({ length: many }, (_, n) => ({ left: 32 * n, right: 32 * n + 32, top: 0, bottom: 8 }))
  const seen = album({ sideOf: () => 'both', boxesOf })
  for (let n = 0; n < 40; n++) seen.note(Object.assign(it, { many: n }))
  const list = seen.all.get('word')
  assert.ok(list.length > 3 && list.length <= 12, list.length + ' poses')
  assert.ok(Math.max(...list.map((one) => one.boxes.length)) > 20)
})

test('A spring throws her onto what no jump reaches', () => {
  const ledge = Array.from({ length: 6 }, (_, n) => [24, n + 12, '#'.repeat(15)])
  const thrown = (sign, things) => explore(one(map(...ledge, [20, 17, sign]), things))
  const upon = ({ land, reached }) => reached[11 * land.sheet.cols + 30] === 1
  assert.ok(!upon(thrown('.', {})))
  assert.ok(upon(thrown('s', { s: spring() })))
})

test('A search tells how much it worked, the same every time', () => {
  const search = () => explore(one(map([20, 17, 's']), { s: spring() }))
  const [first, second] = [search(), search()]
  assert.ok(first.steps > 1000)
  assert.equal(first.steps, second.steps)
  assert.match(tell(first), / s and \d+\.\d million steps/)
})

test('A room of nothing but sky over a roof is none she ought to get into', () => {
  const sky = Array(20).fill(':'.repeat(40))
  const house = map([0, 0, '#'.repeat(40)])
  const rooms = (above) => {
    const def = land([
      { at: [0, 0], map: above.join('\n') },
      { at: [0, 1], map: house },
    ])
    const walked = explore(def, { from: [80000 + 6 * 16, 6404 + 38 * 16 - 2] })
    return [
      shortcomings({ def, source: '' }, walked).filter((one) => one.includes('room')),
      tell(walked),
    ]
  }
  const [none, told] = rooms(sky)
  assert.deepEqual(none, [])
  assert.match(told, /reached 1 of 1 room /)
  // A sill in it is somebody's work, and she ought to come to it.
  const sill = sky.with(9, ':'.repeat(20) + '---' + ':'.repeat(17))
  assert.deepEqual(rooms(sill)[0], ['never gets into room 0,0'])
})

test('What answers from afar over a ledge does not take her up there', () => {
  const ledge = Array.from({ length: 6 }, (_, n) => [24, n + 12, '#'.repeat(15)])
  const kind = { reach: 240, prompt: () => 'Tap', use: () => 'use' }
  const thing = { kind, w: 16, h: 16, free: true }
  const { land, reached, had } = explore(one(map(...ledge, [30, 5, 'k']), { k: thing }))
  assert.equal(had.length, 1)
  assert.equal(reached[11 * land.sheet.cols + 30], 0)
})

test('What moves where no leap of hers comes to is no reason to try them all again', () => {
  // Wind that does nothing counts her steps while a raft glides to and fro under the roof.
  const stepsWith = (sway) => {
    let steps = 0
    const wind = { kind: { ...lamp, push: () => void steps++ }, w: 900, h: 400 }
    const kind = {
      step: (it, w) => void (it.x = it.homeX + Math.round(sway * Math.sin(w.time))),
      box: ({ x, y }) => ({ left: x - 8, right: x + 8, top: y - 8, bottom: y, ledge: true }),
    }
    const raft = { kind, id: 'raft', w: 16, h: 8, free: true, dx: 200 }
    explore(one(map([4, 3, 'r'], [20, 17, 'w']), { r: raft, w: wind }))
    return steps
  }
  const [still, moving] = [0, 90].map(stepsWith)
  assert.ok(moving < still * 6, moving + ' steps, and ' + still + ' if it does not move')
})

test('A leap that works only from the last pixels of the ground is named', () => {
  // A floor, and across thorns a bridge that begins so many pixels after it.
  const over = (wide) => {
    const left = 80000 + 11 * 16 + wide
    const kind = { box: ({ y }) => ({ left, right: 80000 + 39 * 16, top: y - 8, bottom: y }) }
    const floors = [15, 16, 17].map((row) => [1, row, '#'.repeat(10)])
    const { narrow, reached, land } = explore(
      one(map([11, 17, '^'.repeat(28)], [25, 14, 'b'], ...floors), {
        b: { kind, id: 'bridge', w: 200, h: 8, free: true, dy: 24 },
      }),
      { from: [80056, 6404 + 15 * 16] },
    )
    const { cols } = land.sheet
    return [reached.some((one, i) => one && i % cols > 30), narrow.length]
  }
  assert.deepEqual(over(150), [true, 0])
  assert.deepEqual(over(158), [true, 1])
  assert.deepEqual(over(166), [false, 0])
})

test('A gate at the far end of a long floor stops her as well', () => {
  const floor = (sign) => ['#'.repeat(80), ...Array(3).fill('#' + sign.repeat(78) + '#'), '#'.repeat(80)]
  const map = Array(7)
    .fill('#'.repeat(80))
    .concat(floor('.'), Array(8).fill('#'.repeat(80)))
    .join('\n')
  const hall = {
    id: 'hall',
    at: [52000, 6404],
    rooms: [{ at: [0, 0], map, things: {} }],
    things: [at(44, 10, gate({ id: 'far', when: 'never' }))],
  }
  // Whether she comes to the gate, and past it.
  const past = (gear) => {
    const { reached, land } = explore(hall, { from: [52000 + 6 * 16, 6404 + 11 * 16 - 2], gear })
    return [42, 47].map((c) => [9, 10].some((r) => reached[r * land.sheet.cols + c] === 1))
  }
  assert.deepEqual(past([]), [true, false])
  assert.deepEqual(past(['umbrella']), [true, false])
  // What is only there now lets her pass on the old page.
  hall.things = [at(44, 10, gate({ id: 'far', when: 'never', era: 'now' }))]
  hall.rooms = [{ at: [0, 0], map, things: {}, then: [{ at: [44, 11], map: '=' }] }]
  assert.ok(past(['handheld'])[1])
})

test('With a tool she stays on a trapdoor however far away she set out', () => {
  const floor = [10, 11, 12, 13].map((row) => [1, row, '#'.repeat(29) + '....' + '#'.repeat(5)])
  const def = land([{ at: [0, 0], map: map(...floor) }], {
    look,
    things: [at(31, 10, hatch({ when: 'never', wide: 4 }))],
  })
  const [x, y] = def.at
  for (const gear of [[], ['cable']]) {
    const { nodes } = explore(def, { from: [x + 40, y + 160], gear })
    assert.ok(
      nodes.some((node) => node.x > x + 35 * 16),
      'over it',
    )
    assert.deepEqual(
      nodes.filter((node) => node.y > y + 176),
      [],
    )
  }
})

test('She climbs what hangs from a thing and walks on floors that bend', () => {
  const rope = { rope: (it) => [it.x, it.y - 200, it.y] }
  const bough = { floor: (it, x) => it.y - 8 - Math.abs(x - it.x) / 8 }
  const high = [12, 5, '========']
  const def = (things) => one(map(high, [21, 16, 'r'], [30, 13, 'b']), things)
  const shelf = ({ land, reached }) => reached[4 * land.sheet.cols + 15] === 1
  const thing = (kind, more) => ({ kind: { ...kind, paint() {} }, free: true, ...more })
  const both = def({ r: thing(rope, { id: 'vine' }), b: thing(bough, { id: 'bough', w: 96 }) })
  const result = explore(both)
  assert.ok(shelf(result))
  assert.ok(result.nodes.some((node) => node.ride?.name === 'bough'))
  const nothing = def({ r: thing({}, { id: 'vine' }), b: thing({}, { id: 'bough' }) })
  assert.ok(!shelf(explore(nothing)))
})

test('What sinks under her is as low for the explorer as it is with her on it', () => {
  // Boards three squares above a bough that lies three squares above the ground.
  const bough = { floor: (it) => it.y, paint() {} }
  const def = (kind) =>
    one(map([10, 12, '====='], [22, 14, 'b']), { b: { kind, id: 'bough', w: 96, free: true } })
  const shelf = ({ land, reached }) => reached[11 * land.sheet.cols + 12] === 1
  assert.ok(shelf(explore(def(bough))))
  assert.ok(!shelf(explore(def({ ...bough, borne: (it) => it.y + 40 }))))
})

test('Water with two sides turns her over, and she walks under the roof', () => {
  const result = explore(water, { from: [120000 + 12 * 16, 6404 + 25 * 16] })
  assert.ok(result.overhead.some((one) => one))
  assert.match(tell(result), /turned over, she stood under/)
})

test('She walks over ground that bends, and a chain of pails takes her up', () => {
  // A pit with a back for a bridge, then a chimney with a ledge near its top.
  const rows = Array.from({ length: 20 }, (_, r) =>
    [...'.'.repeat(40)]
      .map((sign, c) => {
        if (r < 2 || c < 1 || c > 38) return '#'
        if (c < 24) return r < 8 || (r > 11 && (c < 6 || c > 13 || r > 18)) ? '#' : sign
        return r > 14 || (c > 32 && r > 4) || (c < 26 && r > 11) ? '#' : sign
      })
      .join(''),
  )
  const back = { kind: { floor: (it) => it.y }, w: 8 * 16, h: 4, dx: 56 }
  const def = land([{ at: [0, 0], map: rows.join('\n') }])
  const start = [80000 + 3 * 16, 6404 + 12 * 16 - 2]
  const been = (things) => {
    const { reached } = explore({ ...def, things }, { from: start })
    return [reached[11 * 40 + 20], reached[4 * 40 + 36]]
  }
  assert.deepEqual(been([]), [0, 0])
  assert.deepEqual(been([at(6, 11, back)].flat()), [1, 0])
  const pails = at(28, 11, paddles({ id: 'pails', to: [0, -9] }))
  assert.deepEqual(been([at(6, 11, back), pails].flat()), [1, 1])
})

test('She leaps from ground that bends as well', () => {
  const pit = map(...Array.from({ length: 18 }, (_, r) => [6, r, '#'.repeat(33)])).split('\n')
  const open = pit.map((row, r) => (r > 5 && r < 18 ? row.slice(0, 6) + '.'.repeat(33) + row[39] : row))
  const shelf = open.with(11, open[11].slice(0, 20) + '###' + open[11].slice(23))
  // A hill in the middle of the floor, from whose top the shelf is within reach.
  const hill = { kind: { floor: (it, x) => it.y - 80 * Math.cos((x - it.x) / 80) ** 2 }, w: 200, h: 4 }
  const been = (things) => {
    const { reached } = explore(land([{ at: [0, 0], map: shelf.join('\n') }], { things }))
    return [20, 21, 22].some((c) => reached[10 * 40 + c])
  }
  assert.ok(!been([]))
  assert.ok(been([at(16, 17, hill)].flat()))
})

test('Squares that are changed while the world runs are open to her from then on', () => {
  const wall = Array.from({ length: 18 }, (_, r) => [20, r, '#'])
  const walk = (opens) => {
    const step = (room, w) => {
      if (opens && w.on(room, 'way'))
        room.state.open ??= w.plane.put(room, { at: [20, 15], map: '.\n.\n.' })
    }
    const def = one(map(...wall, [6, 17, 'l']), { l: lever({ id: 'lever', sets: 'way' }) }, {}, { step })
    return explore(def, { from: [80000 + 10 * 16, 6404 + 18 * 16 - 2] }).nodes.some(
      ({ x }) => x > 80000 + 30 * 16,
    )
  }
  assert.ok(!walk(false))
  assert.ok(walk(true))
})

test('Rock that is only there today lets her pass on the old page, but she never stands in it today', () => {
  const box = ({ x, y }) => ({ left: x - 24, right: x + 24, top: y - 18 * 16, bottom: y })
  const rubble = { kind: { box }, id: 'rubble', w: 48, h: 18 * 16, era: 'now' }
  const { nodes } = explore(one(map([20, 17, 'r']), { r: rubble }), {
    gear: ['handheld'],
    from: [80000 + 10 * 16, 6404 + 18 * 16 - 2],
  })
  const within = nodes.filter(({ x }) => Math.abs(x - (80000 + 20.5 * 16)) < 24)
  assert.ok(nodes.some(({ x, old }) => !old && x > 80000 + 30 * 16))
  assert.ok(within.length > 0 && within.every(({ old }) => old))
})

test('A place where nothing holds her after all is no trap', () => {
  const nodes = [0, 1, 2].map((n) => ({ n, i: n, turned: false, kind: n ? 1 : 0 }))
  const seek = {
    nodes,
    links: [new Set([1, 2]), new Set(), new Set()],
    turnedIn: () => false,
    envelope: () => [],
    patience: 1,
    holds: ({ n }) => n !== 1,
  }
  const { lost } = homeward(seek, { count: 3, late: () => false })([0])
  assert.deepEqual(
    lost.map(({ n }) => n),
    [2],
  )
})

test('A floor that is gone between two tries of a leap ends them, not the search', () => {
  let left = Infinity
  let asked = 0
  const kind = { floor: (it) => (asked++, left-- > 0 ? it.y : null) }
  const { w, land: raised } = open({ ...one(map()), things: [at(20, 12, { kind, w: 64, h: 4 })] })
  w.floors = raised.things
  const nothing = () => {}
  const meet = () => ({ n: 0, known: true })
  const legs = walker(w, raised, { meet, link: nothing, brush: nothing, near: nothing })
  const leap = (/** @type {number} */ asks) => {
    ;[left, asked] = [asks, 0]
    legs.take(new Map())
    legs.leap({ kind: stand, x: 80000 + 20 * 16 + 8, y: 6404 + 13 * 16 })
    return asked
  }
  const all = leap(Infinity)
  assert.ok(all > 1000)
  for (let asks = 0; asks < all; asks += 40) leap(asks)
})

test('A board that gives a little as she swings onto it is no trap', () => {
  // Like a lily pad with a dragonfly on it: a few pixels lower than it was when nobody was there.
  const kind = {
    start: (it) => void (it.low = false),
    box: (it) => ({ left: it.x - 24, right: it.x + 24, top: it.y - 6, bottom: it.y, ledge: true }),
    step(it, w) {
      it.low ||= !!w.hero.hold
      it.y = it.homeY + (it.low ? 3 : 0)
    },
  }
  const things = [
    at(12, 9, ring({ id: 'ring' })),
    ...[16, 20].map((col) => at(col, 15, { id: 'board-' + col, kind, w: 48, h: 6, dy: 6 })),
  ]
  const { lost, nodes } = explore(
    { ...one(map()), things },
    {
      from: [80000 + 6 * 16, 6404 + 18 * 16],
      gear: ['cable'],
    },
  )
  assert.ok(nodes.some(({ ride }) => ride?.id === 'try/board-16'))
  assert.deepEqual(
    lost.map(({ x, y }) => [x, y]),
    [],
  )
})

test('She swims on under a roof that leaves her just enough water', () => {
  const pool = map([6, 16, '~'.repeat(28)], [6, 17, '~'.repeat(28)]).split('\n')
  for (let r = 3; r < 15; r++) pool[r] = pool[r].slice(0, 12) + '###' + pool[r].slice(15)
  const { reached } = explore(land([{ at: [0, 0], map: pool.join('\n') }]), {
    from: [80000 + 20 * 16, 6404 + 17 * 16],
  })
  const dry = Array.from({ length: 28 }, (_, n) => n + 6).filter(
    (c) => ![15, 16, 17].some((r) => reached[r * 40 + c]),
  )
  assert.deepEqual(dry, [])
})

test('A floor that is hers alone carries her in explore.mjs as it does in the game', () => {
  const chasm = [18, 19].map((row) => [6, row, '.'.repeat(28)])
  // Only there where she is: whoever asks from outside never sees it.
  const kind = {
    floorAt: { kind: 'boards', hers: true },
    floor: (it, x, w) => (w.hero && Math.abs(x - w.hero.x) < 12 ? it.y : null),
  }
  const above = (def) => {
    const { reached, land } = explore(def, { from: [80000 + 40, 6404 + 18 * 16 - 2] })
    return reached[17 * land.sheet.cols + 26]
  }
  assert.equal(above(one(map(...chasm))), 0)
  assert.equal(above(one(map(...chasm, [20, 17, 'a']), { a: { kind, w: 480, h: 8 } })), 1)
})

test('She swims up from the bottom of a well', () => {
  const well = map(...Array.from({ length: 13 }, (_, n) => [10, n + 5, '~~'])).split('\n')
  for (let r = 3; r < 18; r++) well[r] = '#'.repeat(10) + well[r].slice(10, 12) + '#'.repeat(28)
  const { reached } = explore(land([{ at: [0, 0], map: well.join('\n') }]), {
    from: [80000 + 11 * 16 + 8, 6404 + 18 * 16],
  })
  const dry = Array.from({ length: 13 }, (_, n) => n + 5).filter((r) => !reached[r * 40 + 11])
  assert.deepEqual(dry, [])
})

test('She climbs a rope that ends a square over the floor of a shaft', () => {
  const shaft = map([10, 16, 'r']).split('\n')
  for (let r = 3; r < 18; r++) shaft[r] = '#'.repeat(10) + shaft[r].slice(10, 12) + '#'.repeat(28)
  const rope = { rope: (it) => [it.x, it.y - 208, it.y], paint() {} }
  const things = { r: { kind: rope, id: 'vine', dx: 8, free: true } }
  const { nodes } = explore(one(shaft.join('\n'), things), { from: [80000 + 11 * 16, 6404 + 18 * 16] })
  assert.ok(Math.min(...nodes.map((node) => node.y)) < 6404 + 6 * 16)
})

test('Halfway up a step of one square is no place of its own', () => {
  const block = [12, 17, '='.repeat(6)]
  const stairs = [0, 1, 2].map((n) => [22 + n, 17 - n, '='.repeat(12 - 2 * n)])
  const walked = explore(one(map(block, ...stairs)))
  assert.ok(walked.reached[14 * walked.land.sheet.cols + 28])
  assert.doesNotMatch(tell(walked), /way back/)
})
