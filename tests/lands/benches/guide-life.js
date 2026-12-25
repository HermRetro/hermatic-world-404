import { look } from '../../helpers/look.js'
import { odds } from '../../../src/lands/odds.js'
import * as far from '../../../src/lands/kit/behind/index.js'
import { at } from '../../../src/lands/kit/place.js'
import * as life from '../../../src/lands/kit/parts/creatures/index.js'
import { keepsakeFor, letterFor, person } from '../../../src/lands/kit/parts/people.js'
import { cup, setting } from '../../../src/lands/kit/parts/finds/cup.js'
import { find } from '../../../src/lands/kit/parts/finds/find.js'
import { gift } from '../../../src/lands/kit/parts/finds/gift.js'
import { girlThen } from '../../../src/lands/kit/parts/finds/girl.js'
import { odd } from '../../../src/lands/kit/parts/finds/odd.js'
import { page } from '../../../src/lands/kit/parts/finds/page.js'
import { plinth } from '../../../src/lands/kit/parts/finds/plinth.js'
import { shelf } from '../../../src/lands/kit/parts/finds/shelf.js'
import { skySquare } from '../../../src/lands/kit/parts/finds/skysquare.js'
import { cracked } from '../../../src/lands/kit/parts/gates/cracked.js'
import { gate } from '../../../src/lands/kit/parts/gates/gate.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { chair } from '../../../src/lands/kit/parts/loads/chair.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { blackboard } from '../../../src/lands/kit/parts/notes/blackboard.js'
import { book } from '../../../src/lands/kit/parts/notes/book.js'
import { carving } from '../../../src/lands/kit/parts/notes/carving.js'
import { heightMarks } from '../../../src/lands/kit/parts/notes/heights.js'
import { label } from '../../../src/lands/kit/parts/notes/label.js'
import { note } from '../../../src/lands/kit/parts/notes/note.js'
import { poster } from '../../../src/lands/kit/parts/notes/poster.js'
import { sign } from '../../../src/lands/kit/parts/notes/sign.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { cart } from '../../../src/lands/kit/parts/rides/index.js'
import { journal, paperOf } from '../../../src/lands/kit/text/pages.js'

// The rooms of docs/parts/life.md: first its recipes, each in a room of its own, then what its examples show.
// Whoever changes a room here changes it there.
const wide = 40
const full = '#'.repeat(wide)

/** The lowest rows of a room. The first of them goes on above, up to a roof one square thick. */
function low(rows) {
  const lines = rows.trim().split('\n')
  return [full, ...Array(20 - 1 - lines.length).fill(lines[0]), ...lines].join('\n')
}

/** The pages of a small book that belongs to this land alone. */
const log = journal('log', {
  title: 'The Log',
  look: 'ledger',
  pages: { first: 'The first page.', second: 'The second page.' },
})

export const recipes = {
  'A day': {
    map: low(`
#......................................#
#.......................s..............#
#.....................=====............#
#....................======............#
#..n................=======............#
========================================
========================================
========================================
`),
    things: {
      n: person({
        id: 'bram',
        look: 'bram',
        route: [
          { at: 6, to: [0, 0], job: 'hammers', name: 'work' },
          { at: 12, to: [21, -3], act: 'sit', on: 'chair', job: 'reads', holds: 'newspaper' },
          { at: 22, to: [4, 0], act: 'lie' },
        ],
        says: ['Text one.', { stop: 'work', say: 'Text two.' }, { hour: [22, 6], say: 'Text three.' }],
      }),
      s: chair({ id: 'chair' }),
    },
  },
  'A letter': {
    map: low(`
#............................=.........#
#......................................#
#......................................#
#..........T..f..............g.........#
========================================
========================================
========================================
`),
    things: {
      f: person({ id: 'fen', look: 'fen', face: -1, says: ['Text one.'] }),
      T: letterFor({ who: 'fen', stays: 'pinned', up: 20, says: 'Text two.' }),
      g: gate({ when: (w) => w.found.has('sent:fen'), tall: 3 }),
    },
  },
  'A wish': {
    map: low(`
#............................=.........#
#......................................#
#......................................#
#.....c.........h............g.........#
========================================
========================================
========================================
`),
    things: {
      c: crate({ id: 'crate' }),
      h: person({
        id: 'hodge',
        look: 'hodge',
        face: -1,
        says: ['Text one.', { has: 'crate', say: 'Text three.' }],
        wants: { crate: { say: 'Text two.', sets: 'thanked' } },
      }),
      g: gate({ when: 'thanked' }),
    },
  },
  'A talk': {
    map: low(`
#......................................#
#......................................#
#......................................#
#..............a..b....................#
========================================
========================================
========================================
`),
    things: {
      a: person({
        id: 'cal',
        look: 'cal',
        chats: [[{ cal: 'Text one.' }, { wyn: 'Text two.' }]],
        says: [{ hail: true, say: 'Text three.' }, 'Text four.'],
      }),
      b: person({ id: 'wyn', look: 'wyn', face: -1, job: 'knits', says: ['Text five.'] }),
    },
  },
  'A mouse': {
    map: low(`
#...=...............======.............#
#...................======.............#
#...................======.............#
#...g........m.............p...........#
========================================
========================================
========================================
`),
    things: {
      g: gate({ when: 'pressed' }),
      m: life.mouse({ id: 'mouse', nest: 14 * 16, stays: 30 }),
      p: plate({ sets: 'pressed', weight: 0.2 }),
    },
  },
  'A magpie': {
    map: low(`
#......................................#
#.............m........................#
#...........-----......................#
#......................................#
#......................................#
#..l...............................j...#
========================================
========================================
========================================
`),
    things: {
      l: lantern({ id: 'lantern' }),
      m: life.magpie({ id: 'magpie', nest: [0, 0] }),
      j: jar({ id: 'jar' }),
    },
  },
  'A goat': {
    map: low(`
#...........................===........#
#...........................===........#
#...........................===........#
#......................................#
#......................................#
#...b........................g.........#
========================================
========================================
========================================
`),
    things: { b: loaf({ id: 'loaf' }), g: life.goat({ id: 'goat' }) },
  },
  Moths: {
    dark: 0.85,
    map: low(`
#............................=.........#
#......................................#
#......................................#
#..l......m..................g.........#
========================================
========================================
========================================
`),
    things: {
      l: lantern({ id: 'lantern' }),
      m: [
        life.moths({ id: 'moths', dy: -40, sets: 'gathered', at: [13 * 16, 10] }),
        lamp({ look: 'crystal', dx: 13 * 16, when: 'gathered' }),
      ],
      g: gate({ when: 'gathered' }),
    },
  },
  'A boar': {
    map: low(`
#............................===.......#
#............................===.......#
#......................................#
#......................................#
#..s........b.................c........#
========================================
========================================
========================================
`),
    things: {
      s: stone({ id: 'stone' }),
      b: life.boar({ id: 'boar' }),
      c: cracked({ id: 'wall', h: 3, by: 3 }),
    },
  },
  'A spider': {
    dark: 0.85,
    map: low(`
########################################
#..........s...........................#
#......................................#
#......................................#
#......................................#
#......................................#
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
#..............=========================
===========....=========================
========================================
========================================
========================================
`),
    things: { s: life.spider({ id: 'spider', dx: 4, drop: 205 }) },
  },
  'An owl': {
    map: low(`
#..............................=========
#...............................?,,,,,,=
#............o..................?,,,,,,=
#...........---.................?,,q,,,=
#..............................=========
#..............................=========
========================================
========================================
========================================
`),
    things: {
      o: life.owl({ id: 'owl', knows: [{ x: 20 * 16, y: 16, until: 'read' }] }),
      q: note({ id: 'note', title: 'Title', leaves: 'Text one.', sets: 'read' }),
    },
  },
  'A light far off': {
    name: 'Ledge',
    map: low(`
#::::::::::::::::::::::::::::::::::::::#
#::::::::::::::::::::::::::::::::::::::#
#::::::::::::::::::::::::::::::::::::::#
#::::::::::s::::::::::::::::o::::::::::#
========================================
========================================
========================================
`),
    things: { s: chair({ id: 'seat' }), o: odd({ ...odds.marsh, when: 'answered' }) },
  },
  'A gift': {
    map: low(`
#......................................#
#......................................#
#......................................#
#.....p......g...n.....................#
========================================
========================================
========================================
`),
    things: {
      p: person({
        id: 'nell',
        look: 'nell',
        says: ['Text one.', { gear: 'umbrella', first: false, say: 'Text two.' }],
      }),
      g: gift({ gear: 'umbrella', from: 'case', sets: 'taken' }),
      n: note({ id: 'lid', leaves: 'Text three.', when: 'taken' }),
    },
  },
  'A collection': {
    map: low(`
#......................................#
#......................s...............#
#......................................#
#..a......b......c..............p......#
========================================
========================================
========================================
`),
    things: {
      a: find({ id: 'spoon', name: 'a spoon' }),
      b: find({ id: 'button', name: 'a button' }),
      c: odd(odds.edge),
      s: shelf({ id: 'board', ids: ['guide-life/spoon', 'guide-life/button'], sets: 'complete' }),
      p: plinth(odds.edge),
    },
  },
  'A log': {
    map: low(`
#......................................#
#......................................#
#......................................#
#....s......q......r........l..........#
========================================
========================================
========================================
`),
    things: {
      s: sign({ text: 'THIS WAY', points: 1 }),
      q: note(log.first),
      r: note({ ...log.second, lies: 'pinned' }),
      l: book({
        id: 'lectern',
        title: 'The Log',
        on: 'lectern',
        leaves: (w) =>
          ['first', 'second'].map((one) =>
            w.found.has('page:log-' + one) ? paperOf('page:log-' + one).leaves[0] : 'Nothing yet.',
          ),
      }),
    },
  },
  'A cart': {
    map: low(`
#......................................#
#......................................#
#......................................#
#....k.................................#
=========.................==============
=========.................==============
=========.................==============
=========^^^^^^^^^^^^^^^^^==============
`),
    things: {
      k: cart({ id: 'cart', to: [24, 0], bells: [12], sets: 'crossed' }),
    },
  },
}

const names = Object.keys(recipes)
/** Where a square of a recipe is in the world: the middle of its floor. */
export const spot = (name, col, row = 16) => ({
  x: land.at[0] + (names.indexOf(name) * wide + col) * 16 + 8,
  y: land.at[1] + (row + 1) * 16,
})

const air = '#' + '.'.repeat(118) + '#'
const hall = (above = air) =>
  ['#'.repeat(120), ...Array(14).fill(air), above, ...Array(4).fill('='.repeat(120))].join('\n')

/** The floor of the halls: things stand in this row, counted from the corner of the land. */
export const floors = { people: 35, animals: 55, papers: 75 }

// ---- what the examples of the chapter show ----

const people = [
  at(8, 35, person({ id: 'toma', look: 'toma', says: ['Text one.', ['Text two.', 'Text three.']] })),
  at(
    16,
    35,
    person({ id: 'sol', look: 'sol', act: 'sit', seat: 0, wears: { nightcap: 'given-nightcap' } }),
  ),
  at(18, 35, keepsakeFor({ who: 'sol', item: 'nightcap', says: 'Text one.' })),
  at(30, 35, person({ id: 'mott', look: 'mott', act: 'lie', mutters: ['Text one.'] })),
  at(32, 35, letterFor({ who: 'mott', stays: 'folded', says: 'Text one.' })),
  at(44, 35, person({ id: 'wyn-2', look: 'wyn', strolls: [-3, 3], says: ['Text one.'] })),
]

const animals = [
  at(5, 55, life.mole({ id: 'mole', holes: [[96, 0]] })),
  at(16, 55, life.frog({ id: 'frog' })),
  at(20, 55, life.frog({ id: 'toad', size: 2 })),
  at(26, 41, life.bats({ id: 'bats', over: [160, 0] })),
  at(31, 55, life.taper({ id: 'taper', sets: 'light' })),
  at(42, 53, life.fireflies({ id: 'fireflies', sets: 'glowing', at: [128, 10] })),
  at(56, 55, life.snail({ id: 'snail' })),
  at(60, 55, life.hedgehog({ id: 'hedgehog' })),
  at(66, 55, life.web({ id: 'web', upright: true, sets: 'burnt' })),
  at(72, 55, life.heron({ id: 'heron' })),
  at(79, 55, life.crab({ id: 'crab' })),
  at(84, 55, life.cat({ id: 'cat', spots: [[-96, 0]], dye: life.coats.ginger })),
  at(90, 55, life.beetles({ id: 'beetles', to: [64], sets: 'heart' })),
  at(100, 55, life.dog({ id: 'dog', follows: true, range: 200 })),
  at(106, 55, life.hare({ id: 'hare', den: 32 })),
  at(113, 55, life.pigeon({ id: 'pigeon' })),
]

const papers = [
  at(5, 75, sign({ text: 'NOT TODAY', look: 'board', points: -1 })),
  at(11, 75, sign({ id: 'rules', text: 'RULES', look: 'panel', leaves: ['Text one.', 'Text two.'] })),
  at(17, 75, label({ text: 'JAM', look: 'tag' })),
  at(23, 75, carving({ text: 'HERE', up: 28 })),
  at(30, 75, poster({ id: 'tea', look: 'tea', title: 'TEA', text: 'Text one.' })),
  at(37, 75, blackboard({ id: 'sums', text: 'ONE AND ONE', leaves: 'Text one.' })),
  at(45, 75, book({ id: 'guests', title: 'Guests', on: 'lectern', cover: 'teal', leaves: 'Text one.' })),
  at(51, 75, heightMarks({ id: 'marks', from: 6, to: 9 })),
  at(56, 75, cup({ warm: true, glaze: 'green' })),
  at(62, 75, setting({ id: 'table', look: 'second', card: 'YOU' })),
  at(70, 73, page({ id: 'page:nell-1', pinned: true })),
  at(76, 75, find({ id: 'feather', name: 'a feather' })),
  at(82, 75, skySquare({ sky: 'rain' })),
  at(88, 75, girlThen({ id: 'girl:guide', does: 'look' })),
]

const land = {
  id: 'guide-life',
  at: [140000, 6404],
  look,
  rooms: [
    ...names.map((name, n) => ({ at: [n, 0], name, ...recipes[name] })),
    { at: [0, 1], name: 'People', map: hall() },
    { at: [0, 2], name: 'Animals', map: hall() },
    { at: [0, 3], name: 'Papers', map: hall() },
  ],
  things: [people, animals, papers],
}

const ledge = spot('A light far off', 12)
export default far.withBackdrop(land, {
  layers: [
    { name: 'far', depth: 0.8, y: ledge.y - 70, art: far.hills({ air: far.airs.dusk.far }) },
    { name: 'near', depth: 0.5, y: ledge.y - 10, art: far.hills({ air: far.airs.dusk.mid, seed: 9 }) },
  ],
  actors: [
    far.lanternFar({
      on: 'far',
      id: 'lamp',
      from: ledge,
      hint: { x: ledge.x + 200, y: ledge.y },
      air: far.airs.dusk.near,
      sets: 'answered',
    }),
  ],
})
