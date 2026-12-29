import { cream, ink } from '../../../art/brush.js'
import { hull, limb } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'
import { folk } from '../../kit/parts/folk/folk.js'
import { hairs, head, skins } from '../../kit/parts/folk/figure.js'
import { sewn, sleeveOf } from '../../kit/parts/folk/clothes.js'

// Otis, in a grey suit and slippers, with a newspaper. He sits: at the table, by the fire, and in between for
// forty seconds on nothing at all.
const R = Math.round
const [suit, lit, fold, shirt, grey] = ['#7b7488', '#b3a7ac', '#47405a', '#fff3d6', '#c5b6b1']
const [slipper, sole] = ['#c57351', '#8f4d49']
const [tie, tieDark] = ['#d99a5f', '#8f4d49']
const cloth = [suit, lit, fold, shirt, grey]

const face = (top, x = 0) =>
  head({
    skin: skins.tan,
    hair: hairs.silver,
    top,
    x,
    worn(b) {
      // Half-moon glasses, far down his nose, and a moustache that is older than the suit.
      b.d(ink, -1, 6, 11, 1)
      b.d(cream, 4, 7, 4, 1)
      b.d(ink, 0, 8, 9, 3)
      b.d('#fce2bb', 1, 8, 7, 2)
    },
  })

export const otis = folk({
  tall: 36,
  voice: -3,
  parts: {
    body: sewn('coat', cloth),
    face: face(-31),
    sleeve: sleeveOf(cloth),
    cuff: shirt,
    work: 'reads',
    legs: { cloth: [suit, fold], boot: [slipper, sole] },
  },
})

// ---- on nothing: leaning back with crossed legs, as in a chair

const wide = 76
const high = 66
/** @param {boolean} torn whether the sheet with column four is missing */
const seated = (torn) =>
  still(wide, high, (b) => {
    const { ctx, d } = b
    ctx.translate(wide >> 1, high)
    const leg = (dy, points) => {
      limb(b, ink, points, 1.4)
      limb(b, dy ? fold : suit, points)
    }
    const shoe = (x, y) => {
      d(ink, x - 1, y - 6, 11, 7)
      d(sole, x, y - 2, 9, 2)
      d(slipper, x, y - 5, 8, 3)
      d('#ffcc87', x, y - 5, 5, 1)
    }
    // The leg behind hangs a little lower; the other lies across its knee.
    leg(1, [
      [-9, -9, 4],
      [7, -11, 3.4],
      [15, -5, 2.6],
    ])
    shoe(14, 0)
    hull(b, ink, [
      [-23, -28],
      [-9, -30],
      [-2, -10],
      [-5, -1],
      [-17, -1],
      [-21, -9],
    ])
    hull(b, suit, [
      [-21, -27],
      [-10, -28],
      [-4, -10],
      [-7, -3],
      [-16, -3],
      [-19, -9],
    ])
    hull(b, fold, [
      [-21, -14],
      [-17, -10],
      [-10, -5],
      [-7, -3],
      [-16, -3],
      [-19, -9],
    ])
    for (let v = -26; v < -10; v += 1) d(lit, -21 + R((v + 26) * 0.12), v, 1)
    hull(b, shirt, [
      [-15, -28],
      [-9, -28],
      [-7, -20],
    ])
    leg(0, [
      [-9, -10, 4],
      [8, -16, 3.6],
      [17, -10, 2.8],
    ])
    d(lit, -4, -16, 10, 1)
    shoe(16, -7)
    ctx.save()
    ctx.translate(-13, 0)
    face(-41)(b, { gaze: -1 })
    ctx.restore()
    broadsheet(b, torn)
    // The hand that holds it, and its sleeve.
    limb(b, ink, [
      [-12, -22, 3.4],
      [-2, -16, 3],
      [5, -20, 2.6],
    ])
    limb(b, suit, [
      [-12, -22, 2.2],
      [-2, -16, 1.9],
      [5, -20, 1.5],
    ])
    d(shirt, 4, -22, 2, 4)
    d(ink, 5, -23, 5, 6)
    d(skins.tan.F, 6, -22, 3, 4)
  })

function broadsheet({ d }, torn) {
  const [x, y] = [6, -37]
  const columns = torn ? 1 : 2
  d(ink, x - 1, y - 1, 11 * columns + 3, 24)
  d(grey, x, y, 11 * columns + 1, 22)
  for (let n = 0; n < columns; n++) {
    const u = x + n * 11
    d(cream, u, y, 10, 22)
    d(ink, u + 1, y + 2, 8, 2)
    for (let v = 6; v < 20; v += 2) d('#857d96', u + 1, y + v, n || v < 14 ? 8 : 5)
  }
  d('#c57351', x + 8, y, torn ? 3 : 6, 2)
  // Where the next column was there is an edge that somebody tore in a hurry.
  if (torn)
    for (let v = 0; v < 22; v++) if ((v * 5) % 7 < 3) d(cream, x + 11, y + v, 1 + ((v * 3) % 2), 1)
}

const poses = [seated(false), seated(true)]

/** He falls: the middle of his soles at x, y. What is loose on him points upwards and beats by T. */
export function falling(b, x, y, t, torn, calm) {
  const beat = (n) => (calm ? 0 : R(2 * Math.sin(t * 5 + n)))
  // Tails, then the man, then the tie before him.
  for (const [n, u, long] of [
    [0, -20, 24],
    [1, -15, 19],
  ])
    for (let i = 0; i < long; i++) {
      const lean = R(-i * 0.45 + (beat(n) * i) / long)
      b.d(ink, x + u + lean - 1, y - 9 - i, 7, 1)
      b.d(n ? suit : fold, x + u + lean, y - 9 - i, i > long - 3 ? 3 : 5, 1)
    }
  poses[torn ? 1 : 0](b.ctx, x, y)
  for (let i = 0; i < 17; i++) {
    const lean = R(i * 0.35 + (beat(2) * i) / 17)
    b.d(ink, x - 11 + lean - 1, y - 27 - i, 5, 1)
    b.d(i % 6 < 3 ? tie : tieDark, x - 11 + lean, y - 27 - i, 3, 1)
  }
}

// ---- what he sits on while there is something to stand it on

/** @type {[string, number, number, number, number][]} */
const seat = [
  [ink, 3, 4, 7, 36],
  ['#8f4d49', 4, 5, 4, 34],
  ['#c57351', 4, 5, 4, 14],
  ['#ffcc87', 4, 5, 1, 13],
  [ink, 3, 26, 25, 8],
  ['#8f4d49', 4, 27, 23, 5],
  ['#c57351', 4, 27, 23, 2],
  [ink, 4, 34, 5, 6],
  [ink, 23, 34, 5, 6],
  ['#8f4d49', 5, 34, 2, 5],
  ['#8f4d49', 24, 34, 2, 5],
]
/** A dining chair with a tall back, seen from the side: it looks to the right. */
export const diningChair = [1, -1].map((way) =>
  still(32, 40, ({ d }) => {
    for (const [color, x, y, w, h] of seat) d(color, way > 0 ? x : 32 - x - w, y, w, h)
  }),
)
