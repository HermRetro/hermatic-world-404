// The lands as their authors wrote them, and the tools that look after them (tools/lands).
import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import { createWorld } from '../../src/lands/kit/world.js'
import { at } from '../../src/lands/kit/place.js'
import { door } from '../../src/lands/kit/parts/gates/door.js'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { paddles } from '../../src/lands/kit/parts/rides/index.js'
import { moleStop } from '../../src/lands/kit/parts/travel/index.js'
import { look } from '../helpers/look.js'
import { air, sheetOf, turned } from '../../src/lands/kit/tiles.js'
import { blackboard } from '../../src/lands/kit/parts/notes/blackboard.js'
import { poster } from '../../src/lands/kit/parts/notes/poster.js'
import { sign } from '../../src/lands/kit/parts/notes/sign.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { listener } from '../../src/lands/kit/parts/tapes/listener.js'
import { spring } from '../../src/lands/kit/parts/movers/spring.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { plate } from '../../src/lands/kit/parts/switches/plate.js'
import { crumble } from '../../src/lands/kit/parts/movers/crumble.js'
import { piece } from '../../src/lands/kit/parts/pieces/piece.js'
import { cart } from '../../src/lands/kit/parts/rides/rails.js'
import { vessel } from '../../src/lands/kit/parts/water/vessel.js'
import { spanOf } from '../../src/lands/kit/world/outlines.js'
import { album } from '../../tools/lands/poses.mjs'
import { check, report } from '../../tools/lands/check.mjs'
import { circles } from '../../tools/lands/circles.mjs'
import { foundOf, gearIn } from '../../tools/lands/gear.mjs'
import { dice, whim } from '../../tools/lands/habits.mjs'
import { explore, report as tell } from '../../tools/lands/explore.mjs'
import { blank, frame, loadAll, plansOf, ruled, whereIs } from '../../tools/lands/read.mjs'
import { picture } from '../../tools/lands/picture.mjs'
import { planOf, worldPlan } from '../../tools/lands/plan.mjs'
import { roam, report as roamed } from '../../tools/lands/roam.mjs'
import { sketch } from '../../tools/lands/sketch.mjs'
import { counted } from '../../tools/lands/views.mjs'
import bench from './benches/explore.js'
import ground from './benches/ground.js'
import water from './benches/water.js'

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
const one = (text, things, more, rest) => land([{ at: [0, 0], map: text, things, ...more }], rest)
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
  // Also one with rock that another land answers for.
  planOf(land([{ at: [0, 0], map: map([0, 0, '*']) }]), { scale: 4 })
  const plan = planOf(bench, { scale: 4 })
  assert.deepEqual([plan.width, plan.height], [2 * 160 + 28, 160 + 28])
  assert.ok(worldPlan(written, { scale: 1 }).width > 500)
  // Squares that leave the answer to whoever lies below have no colour of their own.
  const pierced = { ...land([{ at: [0, 0], map: map([0, 0, '*'.repeat(40)]) }]), id: 'burrows' }
  assert.ok(worldPlan([{ def: pierced }], { scale: 1 }).width > 500)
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

test('A spring throws her onto what no jump reaches', () => {
  const ledge = Array.from({ length: 6 }, (_, n) => [24, n + 12, '#'.repeat(15)])
  const thrown = (sign, things) => explore(one(map(...ledge, [20, 17, sign]), things))
  const upon = ({ land, reached }) => reached[11 * land.sheet.cols + 30] === 1
  assert.ok(!upon(thrown('.', {})))
  assert.ok(upon(thrown('s', { s: spring() })))
})

test('Out of reach is only what would answer her, and not what is there to look at', () => {
  const shelf = [
    [4, 5, '===='],
    [5, 4, 'ab'],
  ]
  const def = one(map(...shelf), { a: { kind: lamp, id: 'light' }, b: lever({ id: 'high', sets: 'x' }) })
  const result = explore(def)
  assert.deepEqual(names(result), ['high', 'light'])
  const said = tell(result)
  assert.ok(said.includes('high at') && !said.includes('light at'))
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

test('A stop of the moles is no hindrance to finding out where she can get', () => {
  const halt = land([{ at: [0, 0], map: map() }], {
    look,
    things: [at(12, 17, moleStop({ stop: 'marsh' }))],
  })
  assert.deepEqual(names(explore(halt)), [])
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

// Two halves of a room with a wall between them, and something in it that may open.
const halves = (...drawn) => map(...Array.from({ length: 17 }, (_, n) => [24, n + 1, '##']), ...drawn)
const beyond = [32, 17]
/** Whether she got to the other half. */
const across = ({ land, reached }) => reached[beyond[1] * land.sheet.cols + beyond[0]] === 1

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

test('A listener has a word beside E and no list of things to say, and hears the console', () => {
  const ear = listener({ id: 'ear', tune: 'ember', look: 'horn', sets: 'way' })
  const things = { g: gate({ id: 'gate', when: 'way', tall: 3 }), e: ear }
  const room = one(halves([24, 15, '..'], [24, 16, '..'], [24, 17, 'g.'], [6, 17, 'e']), things)
  assert.ok(across(explore(room, { gear: ['handheld'] })))
  assert.ok(!across(explore(room)))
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

test('A floor that is gone between two tries of a leap ends them, not the search', () => {
  const rows = Array.from({ length: 20 }, (_, r) =>
    [...'.'.repeat(40)]
      .map((sign, c) => (r < 2 || c < 1 || c > (r > 6 ? 9 : 12) || r > (c < 4 ? 11 : 16) ? '#' : sign))
      .join(''),
  )
  for (let steps = 4000; steps < 9000; steps += 100) {
    let left = steps
    const cloud = { kind: { floor: (it) => (left-- > 0 ? it.y : null) }, w: 4 * 16, h: 4, dx: 24 }
    const def = land([{ at: [0, 0], map: rows.join('\n') }], { look, things: [at(4, 11, cloud)] })
    assert.ok(explore(def, { from: [80000 + 40, 6404 + 12 * 16 - 2] }).nodes.length > 3)
  }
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
  const result = roam(one(rows.join('\n')), { seconds: 40 })
  const { lives } = result
  assert.deepEqual(
    lives.map(({ stuck }) => !!stuck),
    [true],
  )
  // Rock is all around her, so she may only have been put where nobody comes.
  assert.match(roamed(result).join(), /for 25 seconds, but she was put into a closed room/)
  const wide = rows.map((row, r) => (r === 17 ? row.replaceAll('#', '.') : row).repeat(2))
  assert.equal(roam(one(wide.join('\n')), { seconds: 1 }).lives[0].shut, false)
})

test('The random player has a habit for everything she can do', () => {
  const roll = dice(3)
  const seen = (mood) =>
    new Set(
      [...Array(3000)].flatMap(() =>
        whim(roll, { way: 'right', reaches: false, carried: false, gear: [], ...mood }).map(
          ({ keys, ticks }) => keys.join('+') + (ticks < 10 ? ' tapped' : ticks > 590 ? ' long' : ''),
        ),
      ),
    )
  const usual = seen({})
  for (const habit of ['down tapped', 'down', 'down long', 'down+jump', 'down+right', 'use'])
    assert.ok(usual.has(habit), habit)
  assert.ok(!usual.has('down+use tapped'))
  const loaded = seen({ carried: true })
  for (const habit of ['down+use tapped', 'up+use tapped', 'right+use tapped'])
    assert.ok(loaded.has(habit), habit)
  assert.ok(seen({ gear: ['cable'] }).has('up+use tapped'))
})

test('The random player tells what she never used', () => {
  const high = map([20, 17, 'a'], [5, 4, 'b'], [4, 5, '===='])
  const things = { a: lever({ id: 'low', sets: 'x' }), b: lever({ id: 'high', sets: 'x' }) }
  const result = roam(one(high, things), { seconds: 40, gear: gearIn('umbrella') })
  assert.deepEqual([result.never, result.errors], [['high'], []])
  assert.match(roamed(result).join(), /never used 1 of 2 things that answer E: high/)
})

test('What she carries is known by the names a save knows', () => {
  assert.deepEqual(foundOf(gearIn('cable,key')), ['gear:cable', 'item:key'])
  assert.equal(gearIn('all').length, 8)
  assert.throws(() => gearIn('ladder'), /cannot carry ladder/)
})

test('A plan shows water, blocks and ways of things, and other pages', () => {
  const colors = (p) => {
    const seen = new Set()
    for (let i = 0; i < p.data.length; i += 3) seen.add(p.data.toString('hex', i, i + 3))
    return seen
  }
  const def = one(map([5, 17, 'a']), {
    a: [cart({ id: 'cart', to: [20, 0] }), piece({ map: '====', path: (it, w) => [it.x0, it.y0 - w.time * 4] })],
  }, { pages: { night: [{ at: [30, 10], map: '==' }] } }) // prettier-ignore
  def.page = () => 'now'
  const plain = planOf(one(map()), { scale: 4 })
  const drawn = planOf(def, { scale: 4 })
  assert.ok(!colors(plain).has('ffd36b') && colors(drawn).has('ffd36b'))
  const at = (p, c, r) =>
    p.data.toString('hex', ((14 + r * 4 + 2) * p.width + 14 + c * 4 + 2) * 3).slice(0, 6)
  const night = planOf(def, { scale: 4, page: 'night' })
  assert.notEqual(at(drawn, 30, 10), at(night, 30, 10))
  assert.throws(() => planOf(def, { page: 'day' }), /has no page day, only now, night/)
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
