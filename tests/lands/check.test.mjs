// What tools/lands/check.mjs says about a land: nothing if it is in order, and what is wrong if it is not.
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { at } from '../../src/lands/kit/place.js'
import { air, sheetOf, turned } from '../../src/lands/kit/tiles.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { blackboard } from '../../src/lands/kit/parts/notes/blackboard.js'
import { poster } from '../../src/lands/kit/parts/notes/poster.js'
import { sign } from '../../src/lands/kit/parts/notes/sign.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { crumble } from '../../src/lands/kit/parts/movers/crumble.js'
import { piece } from '../../src/lands/kit/parts/pieces/piece.js'
import { cart } from '../../src/lands/kit/parts/rides/rails.js'
import { vessel } from '../../src/lands/kit/parts/water/vessel.js'
import { spanOf } from '../../src/lands/kit/world/outlines.js'
import { check, report } from '../../tools/lands/check.mjs'
import { blank, loadAll } from '../../tools/lands/read.mjs'
import { lamp, land, map, one } from '../helpers/room.mjs'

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

test('What `when` cannot be is named with the thing that has it', () => {
  const wrong = (when) => places(one(map([7, 17, 'a']), { a: { kind: lamp, when } }), 'when')
  for (const when of [undefined, 'gate', '!gate', ['a', '!b'], () => true])
    assert.deepEqual(wrong(when), [])
  for (const when of [true, 5, null, '', '!', { gate: true }, ['a', 3]])
    assert.deepEqual(wrong(when), [[7, 17, true]], JSON.stringify(when))
  const person = { kind: lamp, id: 'ash', says: [{ say: 'Hello.' }, { when: 3, say: 'Rain.' }] }
  assert.match(report(check(one(map([7, 17, 'a']), { a: person })))[0], /the thing ash waits for '3'/)
})

test('A flap of today over a shaft that is open on the old page too is named', () => {
  // A floor with a hole for a flap, and a cellar below it.
  const cellar = [12, 13].map((row) => [1, row, '#'.repeat(18) + '..' + '#'.repeat(18)])
  const floor = (more, room = {}) => ({
    ...one(map(...cellar), {}, room),
    things: [at(19, 12, hatch({ id: 'flap', when: 'open', wide: 2, ...more }))],
  })
  assert.deepEqual(places(floor({ era: 'now' }), 'today'), [[19, 12, false]])
  assert.deepEqual(places(floor({}), 'today'), [])
  assert.deepEqual(places(floor({ era: 'now' }, { then: [{ at: [19, 12], map: '##' }] }), 'today'), [])
  // The same for a gate in a passage.
  const roof = Array.from({ length: 11 }, (_, n) => [1, n + 1, '#'.repeat(38)])
  const passage = (more) => ({
    ...one(map(...roof)),
    things: [at(20, 17, gate({ id: 'bars', when: 'open', tall: 6, ...more }))],
  })
  assert.deepEqual(places(passage({ era: 'now' }), 'today'), [[20, 17, false]])
  assert.deepEqual(places(passage({}), 'today'), [])
})

test('What hangs so low over a floor that she has to crawl is named, and what lies on it is not', () => {
  const kind = { box: ({ x, y }) => ({ left: x - 8, right: x + 8, top: y - 40, bottom: y }), paint() {} }
  const over = (dy, more) =>
    check(one(map([20, 17, 'a']), { a: { kind, id: 'bin', h: 40, free: true, dy, ...more } }))
      .filter(({ kind: of }) => of === 'under')
      .map(({ text }) => text)
  assert.deepEqual(over(-32), ['the thing bin hangs 32 px over a floor, she can only crawl under it'])
  assert.deepEqual(over(-16), [
    'the thing bin hangs 16 px over a floor, she cannot get through under it',
  ])
  for (const dy of [0, -48]) assert.deepEqual(over(dy), [])
  assert.deepEqual(over(-32, { path: [[0, -4]] }), [])
})

test('A block at the lower edge of a land with open squares on both sides hangs in the air', () => {
  const open = map([10, 18, '.'.repeat(20)], [10, 19, '.'.repeat(20)])
  const rows = open.split('\n')
  const lower = (signs) =>
    one(
      [...rows.slice(0, 19), rows[19].slice(0, 18) + signs + rows[19].slice(18 + signs.length)].join(
        '\n',
      ),
    )
  const islands = (def) => places(def, 'island')
  assert.deepEqual(islands(lower('.')), [])
  assert.deepEqual(islands(lower('##')), [[18, 19, false]])
  assert.deepEqual(islands({ ...lower('##'), sinks: true }), [])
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
  assert.deepEqual(places(then([5, 5], '.a'), 'page'), [[6, 5, true]])
  assert.deepEqual(places(then([39, 5], '..'), 'page'), [[40, 5, true]])
})

test('Rooms lie on the grid and not over each other', () => {
  const room = { at: [0, 0], map: map() }
  assert.ok(kinds(land([room, { ...room }])).includes('overlap'))
  assert.ok(kinds({ ...land([room]), at: [80001, 6404] }).includes('grid'))
  // Two lands may share a corner as long as both have nothing but rock there.
  const own = one(map([5, 17, '..']))
  const beside = (text) => ({ others: [{ def: { ...one(text), id: 'other' }, source: '' }] })
  const full = Array(20).fill('#'.repeat(40)).join('\n')
  assert.deepEqual(kinds(one(full), beside(full)), ['empty'])
  assert.deepEqual(places(own, 'shared', beside(full)), [[1, 1, true]])
  assert.deepEqual(places(one(full), 'shared', beside(map())), [[1, 1, true]])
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
  // What she reads on a wall is in her book under its id.
  const leaves = ['One.', 'Two.']
  for (const wall of [sign, poster, blackboard]) {
    const read = (more) => places(one(map([15, 17, 'a']), { a: wall({ text: 'A', ...more }) }), 'id')
    assert.deepEqual(read({ leaves }), [[15, 17, true]])
    assert.deepEqual(read({ leaves, id: 'try-wall' }), [])
    assert.deepEqual(read({}), [])
  }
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
  // One outline goes on into another where a signal opens it.
  const joined = { kind: lamp, joins: [{ to: 'tower', open: 'gate' }] }
  assert.deepEqual(kinds(one(map([5, 17, 'a..b']), { a: lever, b: joined })), [])
  // What a socket gives is a current.
  assert.deepEqual(
    kinds(one(map([5, 17, 'a']), { a: { kind: lamp, mouth: [0, 9], gives: 'power' } })),
    [],
  )
  const waits = one(map([5, 17, 'b']), { b: { kind: lamp, when: 'far/gate' } })
  assert.deepEqual(kinds(waits, { others: [other] }), [])
  assert.deepEqual(places(waits, 'signal'), [[5, 17, false]])
})

test('A signal that code puts together from pieces is not taken for forgotten', () => {
  const waiting = (when) => one(map([5, 17, 'b']), { b: { kind: lamp, when } })
  const source = "w.set(it.land, it.id + '-up', true)"
  assert.deepEqual(kinds(waiting('cuckoo-up'), { source }), [])
  assert.deepEqual(places(waiting('cuckoo-down'), 'signal', { source }), [[5, 17, true]])
  const lever = one(map([5, 17, 'a']), { a: { kind: lamp, sets: 'call-n' } })
  for (const heard of ["w.on(land, 'call-' + side)", 'w.on(land, `call-${side}`)'])
    assert.deepEqual(kinds(lever, { source: heard }), [])
  assert.deepEqual(kinds(lever, { source: "w.on(land, 'fall-' + side)" }), ['signal'])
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
  const hole = (col) => one(map([col, 18, '......'], [col, 19, '......']))
  assert.deepEqual(places(hole(20), 'edge'), [[20, 19, true]])
  // Unless the lands agreed that something falls on from there through the rock.
  const burrows = (col) => ({ ...hole(col), id: 'burrows', at: [-1264, 1924] })
  assert.deepEqual(places(burrows(10), 'edge'), [])
  assert.deepEqual(places(burrows(10), 'pit'), [])
  assert.deepEqual(places(burrows(20), 'edge'), [[20, 19, true]])
  const canopy = { ...one(map(...back(3))), id: 'canopy', at: [-4560, -1612] }
  assert.deepEqual(places(canopy, 'edge'), [])
  assert.deepEqual(places({ ...canopy, at: [-4560, -1292] }, 'edge'), [[0, 3, true]])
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
  // The look of a land may paint what carries it, and says so.
  const look = (stands) => ({ look: { materials: { 1: {} }, stands } })
  assert.deepEqual(places(one(map(...block), {}, {}, look([[16, 11]])), 'island'), [])
  assert.deepEqual(places(one(map(...block), {}, {}, look([[30, 11]])), 'island'), [[15, 9, true]])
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

test('A natural step beside a built floor is a wall that looks like a slope', () => {
  const step = (low, high) => {
    const row = high.repeat(20)
    return places(one(map([1, 18, low.repeat(18)], [19, 17, row], [19, 18, row])), 'step')
  }
  assert.deepEqual(step('=', '#'), [[19, 17, false]])
  assert.deepEqual(step('#', '#'), [])
  assert.deepEqual(step('=', '='), [])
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

test('Pages are drawn, shown and asked for by the same name', () => {
  const night = { pages: { night: [{ at: [5, 5], map: '..' }] } }
  const turns = { page: () => 'night' }
  const room = (things) => ({ at: [0, 0], map: map([5, 17, 'a']), things: { a: things }, ...night })
  assert.deepEqual(kinds(land([room({ kind: lamp, page: 'night' })], turns)), [])
  assert.deepEqual(places(land([room({ kind: lamp, page: 'nihgt' })], turns), 'page'), [[5, 17, true]])
  assert.match(
    report(check(land([room({ kind: lamp })])))[0],
    /has the pages night, but no page\(x, y, w, land\)/,
  )
  const wrong = check(land([room({ kind: lamp })], { page: () => 'day' }))
  assert.match(report(wrong)[0], /page nobody has drawn: day/)
})

test('Pieces, their windows and chains are where they can be', () => {
  const slab = (more) => land([{ at: [0, 0], map: map() }], { things: piece({ map: '===', ...more }) })
  assert.deepEqual(kinds(slab({ corner: [5, 17], chains: [1] })), [])
  assert.deepEqual(kinds(slab({ corner: [5, 17], chains: [3] })), ['piece'])
  assert.deepEqual(kinds(slab({ corner: [50, 5] })), ['piece'])
  assert.deepEqual(kinds(slab({ corner: [5, 5], window: [30, 2, 12, 8] })), ['piece'])
  assert.deepEqual(kinds(slab({ id: 'lost' })), ['place'])
})

test('Water of its own lies in the land and has something at its sides', () => {
  const pool = (part, more) =>
    land([{ at: [0, 0], map: map([10, 14, '#'], [10, 15, '#'], [10, 16, '#'], [10, 17, '#']) }], {
      things: [vessel({ id: 'pool', parts: [part], ...more })],
    })
  assert.deepEqual(kinds(pool([1, 14, 9, 17])), [])
  assert.deepEqual(places(pool([1, 13, 9, 17]), 'water'), [[9, 13, false]])
  assert.deepEqual(kinds(pool([1, 13, 9, 17], { level: 14 })), [])
  assert.deepEqual(places(pool([1, 14, 9, 16]), 'water'), [[1, 16, false]])
  assert.deepEqual(places(pool([1, 14, 9, 25]), 'water'), [[1, 14, true]])
  assert.deepEqual(places(pool([9, 17, 1, 14]), 'water'), [[9, 17, true]])
})

test('Nothing sits in rock, in something else or without what holds it', () => {
  const use = { use() {} }
  assert.deepEqual(places(one(map([5, 19, 'a']), { a: { kind: use, id: 'a' } }), 'rock'), [
    [5, 19, true],
  ])
  // Rock here may be open where another page shows, and there it stands.
  const cave = map(...[3, 4, 5, 6, 7].flatMap((c) => [15, 16, 17].map((r) => [c, r, '#'])))
  const pages = { cave: [{ at: [4, 16], map: ['   ', '   '].join('\n').replaceAll(' ', '.') }] }
  const inside = (page) =>
    land([{ at: [0, 0], map: cave, pages }], {
      things: [{ ...at(5, 17, { kind: use, id: 'a', page })[0] }],
    })
  assert.deepEqual(places(inside('cave'), 'rock'), [])
  assert.deepEqual(places(inside(undefined), 'rock'), [[5, 17, true]])
  const stones = one(map([5, 17, 'a'], [6, 17, 'b']), {
    a: { kind: { box: (it) => spanOf(it) }, w: 32, id: 'a' },
    b: { kind: { box: (it) => spanOf(it) }, w: 32, id: 'b' },
  })
  assert.deepEqual(places(stones, 'crowd'), [[5, 17, true]])
  const both = [lever({ id: 'one', sets: 'x' }), lever({ id: 'two', sets: 'x' })]
  assert.deepEqual(places(one(map([5, 17, 'a']), { a: both }), 'crowd'), [[5, 17, false]])
  // A load on its hook is where it belongs.
  const lantern = { kind: { ...use, box: undefined }, weight: 1, id: 'lantern' }
  const hook = { kind: { ...use, wants: () => 'Hang up' }, id: 'hook' }
  assert.deepEqual(places(one(map([5, 17, 'a']), { a: [lantern, hook] }), 'crowd'), [])
  // A room of two storeys, so high that boards in its middle reach neither floor nor roof.
  const high = blank({ down: 2 })
  high[20] = high[20].slice(0, 20) + 'a' + high[20].slice(21)
  assert.deepEqual(places(one(high.join('\n'), { a: crumble() }), 'float'), [[20, 20, true]])
  assert.deepEqual(kinds(one(map([5, 9, 'a']), { a: crumble() })), [])
})

test('A ride ends where she can get out', () => {
  const to = (end) => one(map([5, 17, 'a']), { a: cart({ id: 'cart', to: end }) })
  assert.deepEqual(kinds(to([20, 0])), [])
  assert.deepEqual(places(to([20, -10]), 'ride'), [[25, 7, false]])
  assert.deepEqual(places(to([20, 2]), 'ride'), [[25, 19, true]])
})

test('A style that does not exist is found before she comes near', () => {
  const def = one(map([5, 17, 'a']), { a: lever({ id: 'a', sets: '', style: 'plush' }) })
  assert.deepEqual(places(def, 'broken'), [[5, 17, true]])
})

test('The top of a box that moves lies on whole pixels', () => {
  const raft = (top) => {
    const kind = {
      step: (it) => void (it.y -= 0.2),
      box: (it) => ({ left: it.x - 16, right: it.x + 16, top: top(it.y - 8), bottom: it.y }),
    }
    return places(one(map([5, 17, 'a']), { a: { kind, id: 'raft', w: 32, h: 8 } }), 'top')
  }
  assert.deepEqual(raft(Math.round), [])
  assert.deepEqual(
    raft((y) => y),
    [[5, 17, false]],
  )
})

test('Options no part knows and texts nobody wrote are found in the code', () => {
  const file = fileURLToPath(new URL('../../src/lands/burrows/try.js', import.meta.url))
  const words = new Map([
    [file.replace('try.js', 'texts.js'), { people: { mole: { hello: 'Hm.', later: ['Ha.'] } } }],
  ])
  const found = (code) =>
    check(one(map()), { files: [{ name: 'try.js', file, code }], words }).map(({ kind, row, text }) => [
      kind,
      row,
      text.replace(/^.*?: /, ''),
    ])
  assert.deepEqual(
    found(`import { lever } from '../kit/parts/switches/lever.js'
      import { cart } from '../kit/parts/rides/index.js'
      lever({ sets: 'a', id: 'b', dx: 2 })
      lever({ sest: 'a' }, { Y: '#fff' })
      cart({ to: [2, 0], halfwy: [1, 0], mine: 1 })
      const draw = (it) => it.mine`),
    [
      ['option', 4, 'lever knows no option sest, perhaps sets'],
      ['option', 5, 'cart knows no option halfwy, perhaps halfway'],
    ],
  )
  // The world has a use of its own for this name.
  const kept = found(`const step = (it) => {
      if (it.fresh === 1) it.hand.fresh = true
      it.fresh = 0.4
    }`)
  assert.deepEqual(
    kept.map(([kind, line]) => [kind, line]),
    [['option', 3]],
  )
  assert.deepEqual(
    found(`import { people } from './texts.js'
      const { mole, rat } = people
      say(people.mole.hello.length, people.mole.later[0], people.mole.never ?? '')
      say(people.mole.helo)
      say(people['mole']['late'])`),
    [
      ['text', 2, 'asks texts.js for people.rat, which it does not have'],
      ['text', 4, 'asks texts.js for people.mole.helo, which it does not have'],
      ['text', 5, 'asks texts.js for people.mole.late, which it does not have'],
    ],
  )
})

test('Sounds nobody can make are found, in the code and in what a land says about itself', () => {
  const file = fileURLToPath(new URL('../../src/lands/burrows/try.js', import.meta.url))
  const sounds = (def, code) =>
    check(def, code ? { files: [{ name: 'try.js', file, code }] } : {})
      .filter(({ kind }) => kind === 'sound')
      .map(({ text }) => text.replace(/^.*?: /, ''))
  assert.deepEqual(
    sounds(
      one(map()),
      `w.noise('thud', 1, 2)
      w.noise('zorble', 1, 2)
      w.call('knokc', 1, 2, it, 200)
      w.call('zorble', 1, 2, it, 200, { sound: it.far ? 'behind:knock' : 'tune:tide' })
      w.hold('moter', { id: it.id })
      const drip = source({ sound: 'tune:tied' })`,
    ),
    [
      'nothing sounds like zorble',
      'nothing sounds like knokc, perhaps knock',
      'no sound that lasts is called moter, perhaps motor',
      'there is no tune tied, perhaps tide',
    ],
  )
  assert.deepEqual(sounds(land([{ at: [0, 0], map: map(), air: 'den' }], { sound: { air: 'fog' } })), [])
  // Steps may sound different on another page.
  const pages = { night: { 1: 'ice' }, day: { 1: 'dirtt' } }
  assert.deepEqual(
    sounds(land([{ at: [0, 0], map: map() }], { sound: { steps: { 1: 'grass', 5: false, pages } } })),
    ['nobody hears steps on dirtt'],
  )
  assert.deepEqual(
    sounds(
      land([{ at: [0, 0], map: map(), air: 'dne', music: { room: 'walls' } }], {
        sound: { like: 'mine', air: { small: [['zorble', 3, 1]] }, steps: { 1: 'dirtt' } },
      }),
    ),
    [
      'no place sounds like mine, perhaps mines',
      'in its air nothing sounds like zorble',
      'nobody hears steps on dirtt',
      'there is no air dne, perhaps den',
      'music is not heard through walls, perhaps wall',
    ],
  )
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
  assert.deepEqual(places(one(map([5, 9, 'a']), { a: { kind: lamp } }), 'float'), [[5, 9, true]])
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
  assert.deepEqual(places(def, 'float'), [[6, 9, true]])
  assert.deepEqual(places(def, 'text'), [[6, 9, true]])
  assert.deepEqual(places(def, 'signal'), [[5, 17, false]])
  assert.match(report(check(def))[0], /^try, room 1,0 Room 1, column 6, row 9 \(46,9\): the text/)
})
