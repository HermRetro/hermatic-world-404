import { girlThen } from '../kit/parts/finds/girl.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { loaf } from '../kit/parts/loads/loaf.js'
import { note } from '../kit/parts/notes/note.js'
import { sign } from '../kit/parts/notes/sign.js'
import { broken } from '../kit/text/write.js'
import { tones } from '../kit/paint/oldpage.js'
import { at } from '../kit/place.js'
import { answers } from './parts/answers.js'
import { matchbox, moreLamps } from './parts/places.js'
import { signs, papers, prints } from './texts.js'

// Everything there is to find, to bring and to read. What a square opens is built where it belongs: the bowl of
// Number 9 in people.js, the rope at the end of the street and the shelf in passages.js.

const squares = [
  // A pane that rolls about in the lane, and the wall under Number 9 it fell out of.
  at(92, 55, square({ art: 'undercroft-1', roam: 60 })),
  at(98, 55, hole({ art: 'undercroft-1', view: 'room' })),
  // Behind the lower eye of the stone head lies a piece of the street; its hole is where that broke off.
  at(55, 93, square({ art: 'undercroft-2', roam: 0 })),
  at(43, 38, hole({ art: 'undercroft-2', view: 'dusk' })),
  // Orange silk among the painted clouds.
  at(155, 24, square({ art: 'undercroft-3', roam: 12 })),
  // A window with a cross, in dry grass, over the highest of the niches.
  at(57, 3, square({ art: 'undercroft-4', roam: 0 })),
  // From elsewhere: a small pane for the counter of the lamp shop, and water for the damp half of the shelf.
  at(128, 55, hole({ art: 'overflow-3', view: 'room' })),
  at(104, 93, hole({ art: 'seam-2', view: 'sea' })),
]

// Under a table one has to crouch, and standing before it E belongs to what lies on it.
const under = (thing) => {
  const { prompt } = thing.kind
  return {
    ...thing,
    kind: { ...thing.kind, first: () => 5, prompt: (it, w) => (w.hero.low ? prompt(it, w) : null) },
  }
}

const pages = [
  at(26, 62, note({ id: 'page:nell-3', lies: 'leaning', era: 'now' })),
  at(108, 21, note({ id: 'page:cal-6', lies: 'leaning', era: 'now' })),
  at(77, 6, matchbox({ id: 'matchbox' })),
  // What people have put under tables and into desks
  at(
    93,
    35,
    under(
      note({ id: 'table-note', leaves: papers.table, sets: 'wobble', stays: true, dx: 4, era: 'now' }),
    ),
  ),
  at(140, 7, note({ id: 'desk-note', leaves: papers.desk, stays: true, era: 'now' })),
  at(101, 55, note({ id: 'bowl-note', leaves: papers.bowl, when: 'loaf-eaten', dx: -2, era: 'now' })),
  at(134, 16, note({ id: 'register', leaves: { text: prints.register.join('\n') }, look: 'ledger', lies: 'pinned', stays: true, era: 'then' })), // prettier-ignore
]

// What came over the lake into the basket under the flap: nobody ordered it, and it is still wet.
const basket = answers({
  word: 'look',
  sound: ['rustle', 'drip'],
  high: 10,
  w: 14,
  lasts: 2,
  then: (it, w) => w.set(it.land, 'basket', true),
  shows({ d }, { busy, u, still }) {
    const up = busy ? Math.round((still ? 1 : Math.sin(u * Math.PI)) * 7) : 0
    if (up) {
      // A shell, a cork and a very small oar.
      d('#1d1229', -5, -13 - up, 6, 6)
      d('#ffb0a0', -4, -12 - up, 4, 4)
      d('#c57351', 3, -14 - up, 2, 9)
      d('#c57351', 2, -16 - up, 4, 3)
    }
    d('#1d1229', -9, -10, 18, 10)
    for (let v = 0; v < 8; v += 2)
      for (let x = -8; x < 8; x += 4) d(v % 4 ? '#c98a5b' : '#8a5a3c', x, -9 + v, 4, 2)
    d('#e6bb87', -9, -10, 18, 1)
  },
})

const things = [
  at(95, 35, { ...basket, dx: 8 }),
  // Somebody in the tower had bread with him.
  at(31, 72, loaf({ id: 'tower-loaf', era: 'now' })),
  at(126, 55, moreLamps({ id: 'more-lamps', when: 'home:overflow-3', places: [[22, 118], [66, 118], [8, 70], [96, 70], [52, 22], [152, 22], [186, 70], [218, 118], [36, 70], [170, 118], [204, 22], [80, 22]] })), // prettier-ignore
]

// What hangs there only while something is so.
const hangs = (when, thing) => {
  const { kind } = thing
  const only = (name) =>
    kind[name] && { [name]: (it, ...more) => (it.shown ? kind[name](it, ...more) : null) }
  return {
    ...thing,
    kind: {
      ...kind,
      ...only('paint'),
      ...only('light'),
      ...only('hear'),
      step(it, w, dt) {
        it.shown = w.meets(it, when)
        if (it.shown) kind.step?.(it, w, dt)
      },
    },
  }
}

const shut = { look: 'panel', stuff: 'pale', font: 'small', text: signs.shutters, up: 34, era: 'then' }
// The first line of some has slipped the way the blackboard has, and whoever put that right can read these too.
const slipped = (text) => text.replace(/^.*/, broken)
const plates = [
  at(
    33,
    37,
    sign({ text: slipped(signs.westGate), stuff: 'teal', up: 24, width: 150, dx: 7, era: 'now' }),
  ),
  at(
    12,
    45,
    sign({ text: slipped(signs.bath), look: 'panel', stuff: 'blue', up: 40, free: true, era: 'now' }),
  ),
  at(85, 35, sign({ text: slipped(signs.post), look: 'panel', stuff: 'red', up: 58, era: 'now' })),
  at(129, 35, sign({ text: signs.theatre, look: 'panel', stuff: 'brass', up: 58, era: 'now' })),
  at(
    124,
    55,
    hangs('!home:overflow-3', sign({ text: signs.lampShop, look: 'panel', up: 60, era: 'now' })),
  ),
  at(
    124,
    55,
    hangs(
      'home:overflow-3',
      sign({ text: signs.lampShopLit, look: 'panel', up: 60, lit: true, era: 'now' }),
    ),
  ),
  // Screwed to the side of the case.
  at(88, 76, sign({ text: signs.cupboards, look: 'panel', up: 46, free: true, era: 'now' })),
  at(130, 95, sign({ text: signs.doorStore, look: 'panel', up: 62, era: 'now' })),
  ...[38, 63, 78].map((col) => at(col, 35, sign(shut))),
]

// She sits on a stone that sticks out of the arch, low enough to be seen from the street.
const ledge = {
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const [dark, mild, , light] = tones
    d(dark, x - 12, y - 1, 26, 6)
    d(light, x - 11, y, 24, 2)
    d(mild, x - 11, y + 2, 24, 2)
    for (const u of [-8, 7]) d(dark, x + u, y + 5, 4, 4)
  },
}
const girl = [
  at(69, 30, { kind: ledge, w: 26, h: 10, dy: 44, free: true, era: 'then' }),
  at(69, 30, girlThen({ id: 'girl:undercroft', says: null, sits: true, face: -1, dy: 44, free: true })),
]

export const finds = [squares, pages, things, plates, girl]
