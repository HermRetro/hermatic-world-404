import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { glow } from '../../kit/parts/lamps/glow.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { beam } from '../../kit/parts/rides/art.js'
import { write } from '../../kit/text/write.js'
import { jam } from '../parts/jam.js'
import { onion, potatoLamp } from '../parts/oddlamps.js'
import { taper } from '../parts/taper.js'
import { cloth, nail, old, piece, round, slab, tin, wood } from '../look/strokes.js'
import { signs } from '../texts.js'
import { rug } from './upper.js'

// Where the moles work, where nobody works, and what has fallen down between the two.
const R = Math.round

/** Helmets for the shift, in the order in which they are allowed to be put on. One hook has been free for years. */
const helmets = piece(78, 22, (b) => {
  slab(b, 0, 4, 78, 4, old)
  for (let n = 0; n < 5; n++) {
    const x = 9 + n * 15
    nail(b, x, 7)
    if (n === 3) continue
    b.disk(ink, x, 15, 7, 6)
    b.disk(n === 1 ? '#a04a68' : '#e8a95e', x, 15, 6, 5)
    b.d(ink, x - 7, 16, 15, 6)
    b.d(n === 1 ? '#d07a80' : '#ffcc87', x - 6, 16, 13, 2)
    b.d(n === 1 ? '#d07a80' : '#ffcc87', x - 3, 11, 4, 1)
    // A stump of candle is stuck on in front. It is out.
    b.d('#fff3bb', x + 3, 9, 2, 4)
  }
}, { layer: -3 }) // prettier-ignore

/** Shovels by size, from a tablespoon up. */
const shovels = piece(60, 46, (b, w, h) => {
  slab(b, 0, 8, 60, 4)
  for (let n = 0; n < 5; n++) {
    const x = 6 + n * 11
    const long = 16 + n * 4
    b.d(ink, x - 1, 10, 3, long)
    b.d('#d08a5c', x, 10, 1, long)
    const half = 2 + (n >> 1)
    for (let v = 0; v < 6 + n; v++) {
      const r = v > 3 + n ? half - 1 : half
      b.d(ink, x - r - 1, 8 + long + v, 2 * r + 3)
      b.d('#8a7f9e', x - r, 8 + long + v, 2 * r + 1)
      b.d('#e8d8c8', x - r, 8 + long + v, 1)
    }
  }
}, { layer: -3 }) // prettier-ignore

/** Earth, sorted into boxes. It is all the same earth. */
const samples = piece(56, 28, (b, w, h) => {
  for (const [x, y, tone] of /** @type {any[]} */ ([[0, 0, '#54404a'], [19, 0, '#7b5548'], [38, 0, '#54404a'], [9, 13, '#6a4a48'], [29, 13, '#7b5548']])) {
    b.disk(ink, x + 9, h - y - 12, 7, 4)
    b.disk(tone, x + 9, h - y - 12, 6, 3)
    slab(b, x, h - y - 12, 18, 12)
    b.d('#fff3bb', x + 6, h - y - 8, 6, 4)
  }
}) // prettier-ignore

// ---- the cellar

/** Steps of wood on a wall, brackets one above the other, for the light to find. */
const brackets = piece(26, 32, ({ d }) => {
  for (const [y, wide] of [[1, 12], [11, 21], [22, 15]])
    for (let v = 0; v < 7; v++) {
      const long = R(wide * Math.sqrt(1 - (v / 7) ** 2))
      d(ink, 0, y + v, long + 1, 1)
      d(v < 2 ? '#9a86b4' : v < 4 ? '#6b5a8a' : '#4a3a66', 0, y + v, long, 1)
      if (v === 0) d('#dcc9ef', 0, y, long, 1)
    }
}, { layer: -3 }) // prettier-ignore

/** Fen's books: numbers of moths, evening by evening, and a pencil that has nearly had enough. */
const notebooks = piece(34, 14, (b, w, h) => {
  for (const [x, y, wide, tone] of /** @type {any[]} */ ([[2, 4, 24, '#3d5a4e'], [5, 8, 20, '#6d3945'], [3, 12, 21, '#3d4a70']])) {
    b.d(ink, x, h - y - 1, wide, 5)
    b.d(tone, x + 1, h - y, wide - 2, 3)
    b.d('#e3b98f', x + wide - 4, h - y, 3, 3)
  }
  b.line('#ffcc87', 27, h - 2, 32, h - 3, 1)
}) // prettier-ignore

// ---- the boot room

/** The board over the way in. */
const board = {
  layer: -3,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    slab(b, x - 66, y - 16, 132, 15)
    for (const u of [-58, 57]) b.d(ink, x + u, y - 22, 1, 7)
    write(b, signs.bootRoom, x, y - 9, { font: 'small', align: 'center', color: '#ffcc87', shade: '#2a1830' })
  },
} // prettier-ignore

/** Forty shoes were left here by people who did as they were told. */
const shoes = piece(66, 22, (b, w, h) => {
  const shoe = (x, y, [body, light, rim], way, tall) => {
    b.d(ink, x, y - tall, 6, tall)
    b.d(ink, x - (way < 0 ? 4 : 0), y - 5, 10, 5)
    b.d(body, x + 1, y - tall + 1, 4, tall - 2)
    b.d(body, x + 1 - (way < 0 ? 4 : 0), y - 4, 8, 2)
    b.d(light, x + 1, y - tall + 1, 2, tall - 2)
    b.d(rim, x + 1, y - tall + 1, 4, 1)
    b.d('#e3b98f', x - (way < 0 ? 4 : 0), y - 1, 10, 1)
  }
  for (const [x, y, tones, way, tall] of /** @type {any[]} */ ([[6, h, old, -1, 8], [14, h, old, 1, 8], [27, h, cloth, 1, 13], [36, h, cloth, 1, 13], [50, h, tin, -1, 6], [56, h, wood, 1, 9], [20, h - 9, tin, 1, 7]])) shoe(x, y, tones, way, tall)
}) // prettier-ignore

/** A rack of umbrellas that have never been wet. */
const umbrellas = piece(28, 40, (b, w, h) => {
  for (const [x, lean, tone] of /** @type {any[]} */ ([[9, -4, '#3f8a8a'], [14, 0, '#a04a68'], [18, 5, '#6b5a8a']])) {
    b.line(ink, x, h - 6, x + lean, 9, 5)
    b.line(tone, x, h - 6, x + lean, 10, 3)
    b.d(ink, x + lean - 1, 2, 3, 8)
    b.d('#ffcc87', x + lean, 3, 1, 6)
    b.d('#ffcc87', x + lean + 1, 2, 2, 1)
  }
  round(b, 14, h, 17, (v) => 9 - v * 0.1, tin)
}) // prettier-ignore

// ---- the drop

/** What came down in all the years: a chair, half a stair, a pram wheel, a bucket. It has got moss by now. */
const fallen = piece(84, 46, (b, w, h) => {
  for (let u = 0; u < 84; u++) {
    const v = R(15 * Math.sin((u / 83) * Math.PI) + 3 * Math.sin(u * 0.4))
    b.d(ink, u, h - v - 1, 1, v + 1)
    b.d(u % 5 < 2 ? '#41283f' : '#54404a', u, h - v, 1, v)
    if ((u * 7) % 11 < 6) b.d('#56685a', u, h - v, 1, 2)
  }
  // The string of the stair still holds four steps, and leans on the heap with them.
  b.line(ink, 9, h - 8, 38, h - 30, 6)
  b.line('#5a3546', 9, h - 8, 38, h - 30, 4)
  for (let n = 0; n < 4; n++) slab(b, 8 + n * 7, h - 14 - n * 6, 13, 6, old)
  b.disk(ink, 56, h - 20, 13, 13)
  b.disk('#8a7f9e', 56, h - 20, 12, 12)
  b.disk('#3a2338', 56, h - 20, 10, 10)
  for (const [u, v] of [[0, 11], [11, 0], [8, 8], [8, -8]]) b.line('#8a7f9e', 56 - u, h - 20 - v, 56 + u, h - 20 + v, 1)
  b.disk('#e8d8c8', 56, h - 20, 2, 2)
  b.line(ink, 72, h - 8, 80, h - 34, 4)
  b.line('#9f514b', 72, h - 8, 80, h - 34, 2)
  b.line(ink, 66, h - 24, 80, h - 18, 4)
  b.line('#9f514b', 66, h - 24, 80, h - 18, 2)
}) // prettier-ignore

/** A lid in the floor with a ring in it. Whatever knocks at it from below has to be let in some day. */
const lid = piece(64, 7, (b) => {
  for (const x of [0, 21, 42]) slab(b, x, 1, 22, 6)
  for (const x of [8, 50]) b.d('#8a7f9e', x, 2, 5, 4)
  b.d(ink, 29, 0, 7, 3)
  b.d('#e8d8c8', 30, 0, 5, 1)
})

const candles = (...list) => list.map(([col, row, on, more]) => at(col, row, taper({ on, ...more })))
const jar = (radius, cord) => jam({ radius, cord })

/** The gallery carries one post of the great wheel. Under the other there is none, so it goes on down to the floor. */
const under = {
  layer: -4,
  paint: (it, b) => beam(b, it.x, it.y - it.h, it.y, 7),
}

const works = [
  at(134, 35, { kind: under, w: 9, h: 130, dx: -8 }),
  at(130, 26, jar(80, 84)),
  // Not before the board: one is to read it.
  at(152, 26, onion({ cord: 2, sort: 0 })),
  at(122, 35, potatoLamp()),
  at(152, 33, shovels({ free: true, dx: -5 })),
  at(146, 33, helmets({ free: true, dy: 12, dx: -34 })),
  at(128, 35, samples({ dx: -10 })),
  at(145, 35, sign({ text: signs.moleWorks, look: 'panel', stuff: 'wood', font: 'small', up: 52 })),
  at(155, 35, sign({ text: signs.waterworks, look: 'panel', stuff: 'wood', font: 'small', up: 38 })),
]

const cellar = [
  candles([156, 44, 'lid']),
  at(145, 55, notebooks()),
  at(128, 50, brackets({ free: true, dx: 5 })),
  at(125, 55, glow({ look: 'moss', mood: 'calm', radius: 40 })),
]

const boots = [
  candles([122, 71, 'bottle']),
  at(130, 67, jar(70, 28)),
  at(156, 66, jar(80, 36)),
  at(125, 67, { kind: board, w: 132, h: 20, free: true }),
  at(152, 69, shoes({ dx: 24 })),
  at(158, 69, umbrellas({ dx: -2 })),
  at(125, 71, rug({ dy: 1 })),
  at(127, 71, shoes({ dx: 10 })),
]

const drop = [
  at(144, 91, lid({ dx: 8, dy: 4 })),
  at(128, 88, onion({ cord: 14, sort: 1 })),
  at(156, 91, fallen({ dx: 6, dy: 2 })),
  at(156, 87, onion({ cord: 14, sort: 2 })),
  at(139, 91, sign({ text: signs.drop, points: -1, era: 'now' })),
]

export const east = [works, cellar, boots, drop]
