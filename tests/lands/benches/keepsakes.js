import { look } from '../../../src/lands/burrows/look.js'
import { odds } from '../../../src/lands/odds.js'
import { airs, hills, lanternFar, withBackdrop } from '../../../src/lands/kit/behind/index.js'
import { cat } from '../../../src/lands/kit/parts/creatures/cat.js'
import { frog } from '../../../src/lands/kit/parts/creatures/frog.js'
import { cup, setting } from '../../../src/lands/kit/parts/finds/cup.js'
import { done } from '../../../src/lands/kit/parts/finds/done.js'
import { girlThen } from '../../../src/lands/kit/parts/finds/girl.js'
import { odd } from '../../../src/lands/kit/parts/finds/odd.js'
import { page } from '../../../src/lands/kit/parts/finds/page.js'
import { plinth } from '../../../src/lands/kit/parts/finds/plinth.js'
import { note as tone } from '../../../src/lands/kit/parts/finds/rings.js'
import { skySquare } from '../../../src/lands/kit/parts/finds/skysquare.js'
import { skies } from '../../../src/lands/kit/parts/finds/weathers.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'
import { knockable } from '../../../src/lands/kit/parts/gates/knocks.js'
import { weatherDoor } from '../../../src/lands/kit/parts/gates/weatherdoor.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { heightMarks } from '../../../src/lands/kit/parts/notes/heights.js'

const [left, top] = [56000, 6404]
/** Where a square of the bench is in the world: its middle, and the floor under it. */
export const at = (col, row = 15) => ({ x: left + col * 16 + 8, y: top + (row + 1) * 16 })

// A bell that has to be rung once, to try what `done` looks like, and a note for each time.
const bell = {
  layer: 0,
  prompt: () => 'Ring',
  use(it, w) {
    tone(w, it, 1 + (it.rung = ((it.rung ?? 0) + 1) % 5))
    done(w, it)
    return 'operate'
  },
  paint(it, b, w) {
    const color = w.kept(it) ? '#ffcc87' : '#6d3945'
    b.d('#11172f', it.x - 7, it.y - 14, 14, 14)
    b.d(color, it.x - 6, it.y - 13, 12, 12)
  },
}

/**
 * One long low room. `spots` are `[column, letter]`; everything else is wall, floor and air. `open` shows
 * what lies far behind.
 */
function hall(wide, spots, { open = false, solid = [], pits = [] } = {}) {
  const rows = Array.from({ length: 20 }, (_, j) =>
    Array.from({ length: wide }, (_, i) =>
      j < 2 || j > 15 || i < 1 || i > wide - 2 || (j < 12 && solid.includes(i)) ? '#' : open ? ':' : '.',
    ),
  )
  for (const [from, to, letter] of pits)
    for (let i = from; i <= to; i++) for (let j = 16; j < 19; j++) rows[j][i] = letter
  for (const [col, letter, row = 15] of spots) rows[row][col] = letter
  return rows.map((row) => row.join('')).join('\n')
}

const letters = 'abcdefghijklmnopqrstuvwxyz'
const names = Object.keys(odds)
const doorAt = (n) => 6 + n * 12

const finds = {
  at: [0, 0],
  name: 'Finds',
  map: hall(
    120,
    names.map((_, n) => [5 + n * 6, letters[n]]),
  ),
  things: Object.fromEntries(names.map((name, n) => [letters[n], odd(odds[name])])),
}

const museum = {
  at: [3, 0],
  name: 'Museum',
  map: hall(
    120,
    names.map((_, n) => [5 + n * 6, letters[n]]),
  ),
  things: Object.fromEntries(names.map((name, n) => [letters[n], plinth(odds[name])])),
}

const gates = {
  at: [0, 1],
  name: 'Doors',
  map: hall(
    80,
    [
      [6, 'x'],
      [12, 'a'],
      [24, 'b'],
      [36, 'c'],
      [48, 'd'],
      [60, 'k'],
      [70, 'e'],
    ],
    { solid: [12, 24, 36, 48] },
  ),
  things: {
    x: crate({ id: 'box' }),
    a: door({ id: 'plain', tall: 4, keep: false }),
    b: door({ id: 'locked', tall: 4, when: 'never', style: 'iron' }),
    c: door({ id: 'warm', tall: 4, replies: 'opens', style: 'brass', sets: 'undercroft/warm-door' }),
    d: door({ id: 'late', tall: 4, keep: false }),
    k: knockable({ id: 'wardrobe', replies: true, code: 2, sets: 'wardrobe' }),
    e: heightMarks({ id: 'near-door', from: 6, to: 9 }),
  },
}

const weathers = {
  at: [2, 1],
  name: 'Weathers',
  map: hall(
    80,
    [
      ...skies.flatMap((_, n) => [
        [doorAt(n), letters[n]],
        [doorAt(n) + 5, letters[n + 10]],
      ]),
      [doorAt(5) + 9, 'z', 16],
    ].filter(([col]) => col < 79),
    {
      solid: skies.flatMap((_, n) => [doorAt(n) - 1, doorAt(n), doorAt(n) + 1]),
      pits: [[74, 76, '.']],
    },
  ),
  things: {
    ...Object.fromEntries(
      skies.flatMap((sky, n) => [
        [letters[n], weatherDoor({ id: 'door-' + sky, sky, sets: 'was-' + sky, also: 'let-' + sky })],
        [letters[n + 10], skySquare({ sky })],
      ]),
    ),
    z: weatherDoor({ id: 'drain', sky: 'rain', lies: true }),
  },
}

const rooms = {
  at: [0, 2],
  name: 'Rooms',
  map: hall(120, [
    [5, 'm'],
    [10, 'n'],
    [16, 'o'],
    [21, 'c'],
    [24, 'd'],
    [30, 's'],
    [40, 't'],
    [50, 'u'],
    [58, 'p'],
    [62, 'q'],
    [66, 'r'],
    [72, 'v'],
    [76, 'b'],
    [80, 'f'],
    [88, 'g'],
    [94, 'h'],
    [102, 'i'],
    [110, 'j'],
  ]),
  things: {
    m: heightMarks({ id: 'cubby', from: 1, to: 5 }),
    n: heightMarks({ id: 'pantry', from: 10, to: 11 }),
    o: heightMarks({ id: 'last', from: 11, to: 11, last: 12 }),
    c: cup({ warm: true, glaze: 'green' }),
    d: cup(),
    s: setting({ id: 'two', look: 'second', card: 'YOU' }),
    t: setting({ id: 'left', look: 'gone' }),
    u: setting({ id: 'free', look: 'kept', card: 'PIM' }),
    p: page({ id: 'page:nell-1' }),
    q: page({ id: 'page:cal-2', pinned: true }),
    r: page({ id: 'loose', paper: { title: 'Loose', text: 'A loose leaf. It says nothing yet.' } }),
    v: cat({ id: 'cat' }),
    b: { kind: bell, id: 'bell', w: 14, h: 14, sets: 'rung' },
    f: frog({ id: 'frog' }),
    g: girlThen({ id: 'girl:one', does: 'look' }),
    h: girlThen({ id: 'girl:two', does: 'feed' }),
    i: girlThen({ id: 'girl:three', does: 'draw', sets: 'drawn' }),
    j: girlThen({ id: 'girl:four', does: 'wait', face: -1 }),
  },
}

const outside = {
  at: [3, 2],
  name: 'Outside',
  map: hall(
    80,
    [
      [16, 'w'],
      [54, 'f'],
    ],
    { open: true, pits: [[56, 62, '~']] },
  ),
  things: {
    w: cup(),
    f: girlThen({ id: 'girl:five', does: 'fish', sits: true, deep: 14 }),
  },
}

const seat = { x: at(3 * 40 + 16).x, y: at(0, 2 * 20 + 15).y }
/** The place the lantern is seen from, and what it is held out to. */
export const far = { from: seat, hint: { x: seat.x + 200, y: seat.y } }

// Placeholders until the world has a sky and counts its visits: the weather is always that of the nearest
// door, and she has been here once.
function borrowed(land, w) {
  w.visits ??= () => 1
  w.weather ??= () => skies[Math.round(((w.hero.x - left) / 16 - 80 - doorAt(0)) / 12)] ?? 'clear'
}

export default withBackdrop(
  {
    id: 'keepsakes',
    at: [left, top],
    look,
    start: borrowed,
    rooms: [finds, museum, gates, weathers, rooms, outside],
  },
  {
    layers: [
      { name: 'far', depth: 0.8, y: seat.y - 70, art: hills({ air: airs.dusk.far, seed: 4 }) },
      { name: 'near', depth: 0.5, y: seat.y - 10, art: hills({ air: airs.dusk.mid, seed: 9 }) },
    ],
    actors: [lanternFar({ on: 'far', id: 'lantern:keepsakes', air: airs.dusk.near, ...far })],
  },
)
