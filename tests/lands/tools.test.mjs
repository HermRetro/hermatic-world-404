// The lands as their authors wrote them, and the tools that look after them (tools/lands).
import assert from 'node:assert/strict'
import test from 'node:test'
import { inflateSync } from 'node:zlib'
import { createWorld } from '../../src/lands/kit/world.js'
import { at } from '../../src/lands/kit/place.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { paddles } from '../../src/lands/kit/parts/rides/index.js'
import { moleStop } from '../../src/lands/kit/parts/travel/index.js'
import { air, sheetOf, turned } from '../../src/lands/kit/tiles.js'
import { look } from '../helpers/look.js'
import { check, circles, report } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { blank, frame, loadAll, plansOf, ruled, whereIs } from '../../tools/lands/read.mjs'
import { picture } from '../../tools/lands/picture.mjs'
import { planOf, worldPlan } from '../../tools/lands/plan.mjs'
import { roam } from '../../tools/lands/roam.mjs'
import { sketch } from '../../tools/lands/sketch.mjs'
import { counted } from '../../tools/lands/walker.mjs'
import bench from './benches/explore.js'
import ground from './benches/ground.js'

const written = await loadAll()

// Without these a land cannot be shown at all. The rest of check.mjs is for its author to read.
const basics = ['size', 'sign', 'letter', 'overlap', 'grid', 'place', 'raise', 'kind', 'id', 'text']

test('Every land that is written can be read and raised', () => {
  for (const { def, source } of written) {
    const others = written.filter((one) => one.def.id !== def.id)
    const wrong = check(def, { source, others }).filter((one) => one.grave && basics.includes(one.kind))
    assert.deepEqual(report(wrong), [])
  }
})

// ---- a room that is in order, and everything that can be wrong with one

/** An empty room with `drawn` put into it: `[column, row, signs]`. */
function map(...drawn) {
  const rows = blank()
  for (const [col, row, signs] of drawn)
    rows[row] = rows[row].slice(0, col) + signs + rows[row].slice(col + signs.length)
  return rows.join('\n')
}
const land = (rooms, more) => ({ id: 'try', at: [80000, 6404], rooms, ...more })
const one = (text, things, more) => land([{ at: [0, 0], map: text, things, ...more }])
const lamp = { paint() {} }
const kinds = (def, options) => check(def, options).map(({ kind }) => kind)
/** The problems of one kind, as places and whether they are errors. */
const places = (def, kind, options) =>
  check(def, options)
    .filter((found) => found.kind === kind)
    .map(({ col, row, grave }) => [col, row, grave])

test('A room that is in order has no problems', () => {
  const def = one(map([5, 17, 'a'], [20, 14, '-----'], [22, 15, '|'], [22, 16, '|'], [22, 17, '|']), {
    a: { kind: lamp },
  })
  assert.deepEqual(report(check(def)), [])
})

test('Every row of the wrong length is named at once', () => {
  const rows = map().split('\n')
  rows[3] = rows[3].slice(1)
  rows[9] += '##'
  const def = one(rows.join('\n'))
  assert.deepEqual(places(def, 'size'), [
    [39, 3, true],
    [40, 9, true],
  ])
  assert.match(
    report(check(def))[0],
    /^try, room 0,0, column 39, row 3 \(39,3\): has 39 signs instead of 40/,
  )
  assert.ok(kinds(one(map().split('\n').slice(1).join('\n'))).includes('size'))
})

test('Signs and letters have to mean something', () => {
  assert.deepEqual(places(one(map([7, 9, '"'])), 'sign'), [[7, 9, true]])
  assert.deepEqual(places(one(map([7, 17, 'a'])), 'letter'), [[7, 17, true]])
  assert.deepEqual(places(one(map(), { a: { kind: lamp } }), 'letter'), [[0, 0, true]])
  const look = { materials: { 1: {} } }
  assert.deepEqual(kinds(land([{ at: [0, 0], map: map([9, 18, '===']) }], { look })), ['matter'])
})

test('A ladder in open air is a ladder, and boards when the map is laid on its side', () => {
  const [plain, free] = ['$', ';'].map((sign) =>
    sheetOf([{ at: [0, 0], map: map([7, 9, sign]) }], 'try'),
  )
  const i = 9 * plain.cols + 7
  assert.equal(free.bits[i], plain.bits[i] | air)
  assert.deepEqual(turned([';'], 1), ['_'])
})

test('The old page of a room names no things and stays inside of it', () => {
  const then = (at, text) => one(map(), {}, { then: [{ at, map: text }] })
  assert.deepEqual(kinds(then([5, 5], '..')), [])
  assert.deepEqual(places(then([5, 5], '.a'), 'then'), [[6, 5, true]])
  assert.deepEqual(places(then([39, 5], '..'), 'then'), [[40, 5, true]])
})

test('Rooms lie on the grid and not over each other', () => {
  const room = { at: [0, 0], map: map() }
  assert.ok(kinds(land([room, { ...room }])).includes('overlap'))
  assert.ok(kinds({ ...land([room]), at: [80001, 6404] }).includes('grid'))
})

test('Ids are used once, and what is remembered has one', () => {
  const kept = {
    use(it, w) {
      w.keep(it)
    },
  }
  const twice = one(map([5, 17, 'a..b']), { a: { kind: lamp, id: 'x' }, b: { kind: lamp, id: 'x' } })
  assert.deepEqual(places(twice, 'id'), [[8, 17, true]])
  assert.deepEqual(places(one(map([5, 17, 'a']), { a: { kind: kept } }), 'id'), [[5, 17, true]])
  assert.deepEqual(kinds(one(map([5, 17, 'a']), { a: { kind: kept, id: 'x' } })), [])
})

test('A signal is set somewhere and waited for somewhere, however deep it is packed', () => {
  const lever = { kind: lamp, sets: 'gate' }
  const bridge = { kind: lamp, inside: { list: [{ when: ['!gate'] }] } }
  assert.deepEqual(kinds(one(map([5, 17, 'a..b']), { a: lever, b: bridge })), [])
  assert.deepEqual(places(one(map([5, 17, 'b']), { b: bridge }), 'signal'), [[5, 17, true]])
  assert.deepEqual(places(one(map([5, 17, 'a']), { a: lever }), 'signal'), [[5, 17, false]])
  // The wall behind a piece is no signal, the way back of a lever is.
  const back = (more) =>
    places(one(map([5, 17, 'c']), { c: { kind: lamp, back: 'hall', ...more } }), 'signal')
  assert.deepEqual(back({ rows: ['==='] }), [])
  assert.deepEqual(back({}), [[5, 17, true]])
  // Set or waited for in code instead of in a spec.
  const source = `w.on(land, 'gate', () => {})`
  assert.deepEqual(kinds(one(map([5, 17, 'a']), { a: lever }), { source }), [])
  // In another land.
  const other = {
    def: { ...one(map([5, 17, 'a']), { a: lever }), id: 'far', at: [0, 9604] },
    source: '',
  }
  const waits = one(map([5, 17, 'b']), { b: { kind: lamp, when: 'far/gate' } })
  assert.deepEqual(kinds(waits, { others: [other] }), [])
  assert.deepEqual(places(waits, 'signal'), [[5, 17, false]])
})

test('Openings lead on into the next room or land', () => {
  const door = (row) => [row, row + 1, row + 2].map((r) => [39, r, '.'])
  const back = (row) => [row, row + 1, row + 2].map((r) => [0, r, '.'])
  const pair = (a, b) =>
    land([
      { at: [0, 0], map: map(...door(a)) },
      { at: [1, 0], map: map(...back(b)) },
    ])
  assert.deepEqual(kinds(pair(15, 15)), [])
  assert.deepEqual(places(pair(15, 5), 'edge'), [
    [0, 5, true],
    [39, 15, true],
  ])
  assert.ok(kinds(pair(15, 13)).includes('edge'))
  // A floor that begins with the room below is a floor and no opening.
  const [over, under] = [blank({ down: 0 }), map()]
  assert.deepEqual(
    places(
      land([
        { at: [0, 0], map: over.join('\n') },
        { at: [0, 1], map: under },
      ]),
      'edge',
    ).filter(([, row]) => row === 19),
    [],
  )
  // Nothing at all beyond it: she would fall out of the land.
  assert.deepEqual(places(one(map([20, 18, '.'], [20, 19, '.'])), 'edge'), [[20, 19, true]])
  // The next land.
  const west = { ...land([{ at: [0, 0], map: map(...door(15)) }]), id: 'west', at: [79360, 6404] }
  const east = one(map(...back(15)))
  assert.ok(kinds(east).includes('edge'))
  assert.deepEqual(kinds(east, { others: [{ def: west, source: '' }] }), [])
})

test('Ground does not hang in the air', () => {
  const block = [
    [15, 9, '####'],
    [15, 10, '####'],
  ]
  assert.deepEqual(places(one(map(...block)), 'island'), [[15, 9, true]])
  const rope = [1, 2, 3, 4, 5, 6, 7, 8].map((row) => [16, row, '|'])
  assert.deepEqual(places(one(map(...block, ...rope)), 'island'), [])
  // In the sky it may go down into the clouds.
  const rows = Array.from({ length: 20 }, (_, n) =>
    n < 15 ? ':'.repeat(40) : ':'.repeat(12) + '#'.repeat(20) + ':'.repeat(8),
  )
  const rock = { at: [0, 0], map: rows.join('\n') }
  const high = [1840, -1916]
  assert.deepEqual(places({ ...land([rock]), at: high }, 'island'), [[12, 15, true]])
  assert.deepEqual(places({ ...land([rock]), at: high, sinks: true }, 'island'), [])
})

test('Boards need something to hang from or to stand on', () => {
  const open = blank({ down: 2 })
  const boards = (row, signs) => {
    const rows = [...open]
    rows[row] = rows[row].slice(0, 10) + signs + rows[row].slice(10 + signs.length)
    return one(rows.join('\n'))
  }
  assert.deepEqual(places(boards(18, '-----'), 'boards'), [[10, 18, true]])
  assert.deepEqual(places(boards(31, '-----'), 'boards'), [])
  assert.deepEqual(
    places(boards(31, '-'.repeat(20)), 'boards').map((found) => found[2]),
    [false],
  )
})

test('Passages and gaps are wide enough for her', () => {
  const wall = [...Array(17).keys()].map((n) => [15, n + 1, '#####'])
  assert.deepEqual(places(one(map(...wall, [15, 17, '.....'])), 'low'), [[15, 17, false]])
  assert.deepEqual(places(one(map(...wall, [15, 16, '.....'], [15, 17, '.....'])), 'low'), [])
  const deep = one(blank({ down: 2 }).join('\n').replaceAll('.', '.'))
  assert.deepEqual(kinds(deep), [])
  const floor = [14, 15, 16, 17].map((row) => [1, row, '#'.repeat(38)])
  const hole = [14, 15, 16, 17].map((row) => [20, row, '.'])
  assert.deepEqual(places(one(map(...floor, ...hole)), 'gap'), [[20, 14, false]])
})

test('Before thorns there is a safe place to be wound back to', () => {
  assert.deepEqual(places(one(map([18, 17, '^^^'])), 'thorns'), [])
  const all = [1, 17, '^'.repeat(38)]
  assert.deepEqual(places(one(map(all)), 'thorns'), [[1, 17, true]])
})

test('She can leave every place she can fall into, and every room can be entered', () => {
  const floor = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((row) => [1, row, '#'.repeat(38)])
  const pit = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((row) => [18, row, '....'])
  assert.deepEqual(places(one(map(...floor, ...pit)), 'pit'), [[18, 17, true]])
  assert.deepEqual(places(one(map(...floor, ...pit), {}, { fine: ['pit 18,17'] }), 'pit'), [])
  assert.deepEqual(places(one(map(...floor, ...pit), {}, { fine: ['pit 18,3'] }), 'pit').length, 1)
  const rope = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((row) => [19, row, '|'])
  assert.deepEqual(places(one(map(...floor, ...pit, ...rope)), 'pit'), [])

  const apart = land([
    { at: [0, 0], map: map() },
    { at: [1, 0], map: map([10, 12, '#'.repeat(20)]) },
  ])
  assert.deepEqual(places(apart, 'shut').length, 1)
  assert.deepEqual(places(one(map(...floor, [18, 13, '....'], [18, 14, '....'])), 'pocket'), [
    [18, 13, false],
  ])
})

test('Texts fit where they are shown', () => {
  const says = (text) => one(map([5, 17, 'a']), { a: { kind: lamp, say: text } })
  assert.deepEqual(kinds(says('Good evening, little one.')), [])
  assert.deepEqual(places(says('a' + 'ha'.repeat(40)), 'text'), [[5, 17, true]])
  assert.deepEqual(places(says('Good \u4e16 evening'), 'text'), [[5, 17, true]])
  const button = (prompt) => one(map([5, 17, 'a']), { a: { kind: lamp, prompt } })
  assert.deepEqual(kinds(button('Pull')), [])
  assert.deepEqual(places(button('Pull the lever now'), 'text'), [[5, 17, true]])
})

test('Things that missed the ground are named', () => {
  assert.deepEqual(places(one(map([5, 9, 'a']), { a: { kind: lamp } }), 'float'), [[5, 9, false]])
  assert.deepEqual(kinds(one(map([5, 9, 'a']), { a: { kind: lamp, free: true } })), [])
})

test('What is set down by square is read like what has a letter', () => {
  const rooms = [0, 1].map((n) => ({ at: [n, 0], name: 'Room ' + n, map: map([39 * (1 - n), 17, '.']) }))
  const said = 'a' + 'ha'.repeat(40)
  const def = land(rooms, {
    things: [
      at(45, 17, { kind: lamp, id: 'low', sets: 'bell' }),
      [at(46, 9, { kind: lamp, id: 'high', say: said })],
    ],
  })
  assert.deepEqual(places(def, 'float'), [[6, 9, false]])
  assert.deepEqual(places(def, 'text'), [[6, 9, true]])
  assert.deepEqual(places(def, 'signal'), [[5, 17, false]])
  assert.match(report(check(def))[0], /^try, room 1,0 Room 1, column 6, row 9 \(46,9\): the text/)
})

test('Places that lead to each other are told from those that only lead on', () => {
  const group = circles([[1], [2], [0, 3], [4], []])
  assert.ok(group[0] === group[1] && group[1] === group[2])
  assert.equal(new Set(group).size, 3)
})

// ---- text

test('Rooms are printed with rulers, and an empty one opens where its neighbours do', () => {
  const lines = ruled(['.'.repeat(12), '.'.repeat(11)]).split('\n')
  assert.equal(lines[0], '    0         1 ')
  assert.equal(lines[1], '    012345678901')
  assert.match(lines[3], /too short$/)
  // On the other two sides the squares of the whole land.
  const farther = ruled(['.'.repeat(12), '.'.repeat(12)], 115, 24).split('\n')
  assert.deepEqual(farther.slice(2), [
    '  0 ............ 24',
    '  1 ............ 25',
    '    567890123456',
    '         12     ',
  ])

  const def = land([
    { at: [0, 0], map: map([39, 15, '.'], [39, 16, '.'], [39, 17, '.'], [9, 18, '|'], [9, 19, '|']) },
  ])
  const beside = frame(def, [1, 0])
  assert.deepEqual([beside.length, beside[0].length], [20, 40])
  assert.equal(beside.map((row) => row[0]).join(''), '#'.repeat(15) + '...##')
  const below = frame(def, [0, 1])
  assert.equal(below[0], '#########|' + '#'.repeat(30))
  assert.equal(
    whereIs([{ def }], 80000 + 16 * 9 + 3, 6404 + 16 * 2),
    'try room 0,0, column 9, row 2 (9,2)',
  )
})

test('What sketch.mjs carves can be used as it is', () => {
  const s = sketch(2, 1, { seed: 5 })
  s.cave([[4, 14], [22, 12], [44, 15], [75, 13]], { high: 6 }) // prettier-ignore
  const rooms = [0, 1].map((n) => ({ at: [n, 0], map: s.room(n, 0).join('\n') }))
  assert.deepEqual(report(check(land(rooms)).filter((found) => found.grave)), [])
})

// ---- pictures

test('Pictures are written without a browser', () => {
  const p = picture(9, 5, '#102030')
  p.d('#ff0000', 2, 1, 3, 2)
  const pixel = (x, y) => [...p.data.subarray((y * 9 + x) * 3, (y * 9 + x) * 3 + 3)]
  assert.deepEqual(pixel(0, 0), [16, 32, 48])
  assert.deepEqual(pixel(4, 2), [255, 0, 0])
  assert.deepEqual(pixel(5, 2), [16, 32, 48])
  const file = p.png()
  assert.equal(file.toString('latin1', 1, 4), 'PNG')
  const start = file.indexOf('IDAT')
  const packed = file.subarray(start + 4, start + 4 + file.readUInt32BE(start - 4))
  assert.equal(inflateSync(packed).length, 5 * (9 * 3 + 1))
})

test('Every land and the whole world can be drawn', () => {
  const plan = planOf(bench, { scale: 4 })
  assert.deepEqual([plan.width, plan.height], [2 * 160 + 28, 160 + 28])
  assert.ok(worldPlan(written, { scale: 1 }).width > 500)
})

// ---- where she can go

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

test('The umbrella and the cable carry her over the gap, the handheld opens the closet', () => {
  assert.deepEqual(names(explore(bench, { gear: ['umbrella'] })), ['barrel'])
  assert.deepEqual(names(explore(bench, { gear: ['cable'] })), ['barrel'])
  assert.deepEqual(names(explore(bench, { gear: ['handheld'] })), ['far'])
})

test('A shut gate at the end of a long walk stops her', () => {
  const wall = Array.from({ length: 15 }, (_, row) => [33, row, '#'])
  const halt = land([{ at: [0, 0], map: map(...wall) }], {
    look,
    things: [at(33, 17, gate({ when: 'never' }))],
  })
  const result = explore(halt, { from: [80000 + 2 * 16 + 8, 6404 + 18 * 16 - 2] })
  const furthest = Math.max(...result.nodes.map((node) => node.x))
  assert.ok(furthest > 80000 + 31 * 16 && furthest < 80000 + 34 * 16)
})

test('A stop of the moles is no hindrance to finding out where she can get', () => {
  const halt = land([{ at: [0, 0], map: map() }], {
    look,
    things: [at(12, 17, moleStop({ stop: 'marsh' }))],
  })
  assert.deepEqual(names(explore(halt)), [])
})

test('Boughs that bend and ropes that somebody hangs up are ground for the explorer as well', () => {
  const bough = { floor: (it, x) => it.y + (x - it.x) / 20 }
  const rope = { rope: (it, w) => (w.on(it.land, 'down') ? [it.x, it.y - it.h, it.y] : null) }
  const high = land([{ at: [0, 0], map: map([30, 8, '#########']) }], {
    look,
    things: [
      at(20, 7, { id: 'bough', kind: bough, w: 220, h: 16 }),
      at(12, 16, { id: 'rope', kind: rope, w: 6, h: 160 }),
    ],
  })
  const shelf = (options) => {
    const { land: one, reached } = explore(high, options)
    return [32, 20].map((col) => {
      const { cols, rows } = one.sheet
      return Array.from({ length: rows }, (_, r) => r).some((r) => r < 9 && reached[r * cols + col])
    })
  }
  assert.deepEqual(shelf({}), [false, false])
  assert.deepEqual(shelf({ on: ['down'] }), [true, true])
})

test('Wind that waits for a signal does not stop the explorer when something else opens', () => {
  const breeze = { push: (it, w, h) => (h.vy -= w.on(it.land, 'blows') ? 4 : 0) }
  const lever = { use: (it, w) => w.set(it.land, 'blows', true) }
  const field = land([{ at: [0, 0], map: map() }], {
    look,
    things: [
      at(12, 17, { id: 'breeze', kind: breeze, w: 40, h: 160, when: 'blows' }),
      at(8, 17, { id: 'lever', kind: lever, w: 12, h: 16 }),
    ],
  })
  assert.ok(explore(field).signals.includes('blows'))
})

// ---- somebody who does not know what anything is for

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

test('The random player finds a thing that breaks when it is used, and plays the same way again', () => {
  const trap = {
    paint() {},
    prompt: () => 'Pull',
    use() {
      throw Error('the string came off')
    },
  }
  const def = one(map([20, 17, 'a']), { a: { kind: trap, w: 40, h: 30 } })
  const tried = () => roam(def, { seconds: 20, seed: 4 })
  const { errors, visited } = tried()
  assert.equal(errors.length, 1)
  assert.match(errors[0].text, /the string came off/)
  assert.match(errors[0].keys, /use/)
  assert.ok(visited.size > 12)
  assert.deepEqual(tried().errors, errors)
})

test('The random player does not take walls of today for rock on the old page', () => {
  const walls = [11, 14, 17].map((row) => [10, row, '#'.repeat(24)])
  const def = one(
    map(...walls.map(([col, row, signs]) => [col, row - 1, signs]), ...walls),
    {},
    { then: [{ at: [10, 10], map: Array(8).fill('.'.repeat(24)) }] },
  )
  const { lives, errors } = roam(def, { seconds: 120, seed: 2, gear: ['handheld'] })
  assert.deepEqual(errors, [])
  assert.deepEqual(
    lives.map(({ rock }) => rock),
    [0],
  )
})

test('The random player says where she cannot get away', () => {
  const rows = blank().map((row) => row.replaceAll('.', '#'))
  for (const r of [15, 16, 17]) rows[r] = rows[r].slice(0, 20) + '.' + rows[r].slice(21)
  const { lives } = roam(one(rows.join('\n')), { seconds: 40 })
  assert.deepEqual(
    lives.map(({ stuck }) => !!stuck),
    [true],
  )
})
