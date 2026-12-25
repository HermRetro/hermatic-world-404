// What the people left who put the sky up. In front of the words lies what they painted and built the evening
// with, behind them what they mended the night with. They meant to come back: a coat still hangs there, and
// the lamp over the bench was never put out.
import { at } from '../kit/place.js'
import { decor } from '../kit/paint/decor.js'

const ink = '#1b1430'
const wood = ['#9f514b', '#6d3945', '#472a3c', '#2f1d30']
const rim = '#ffcc87'
const sky = ['#ffbf73', '#e9995c', '#c76a5e', '#8a4650', '#5c354a', '#3a2c5a', '#1c2148']
const gold = ['#fff9d6', '#ffdc92', '#ffbf73', '#a8554c']
const chalk = '#e9e4d4'

const thing = (w, h, paint, more = {}) => ({ kind: decor({ w, h, paint, ...more }), w, h })

function pot({ d }, x, y, tone, full) {
  d(ink, x, y, 12, 12)
  d('#5b5b66', x + 1, y + 1, 10, 10)
  d('#8f8c94', x + 1, y + 1, 3, 10)
  d(tone, x + 1, y + 1, 10, full ? 2 : 1)
  // It ran down the side once and dried there.
  d(tone, x + 6, y + 2, 2, 5)
  d(tone, x + 9, y + 2, 1, 3)
}

function board({ d }, x, y, w, h = 4) {
  d(ink, x, y, w, h + 1)
  d(wood[1], x + 1, y, w - 2, h)
  d(wood[0], x + 1, y, w - 2, 2)
  d(rim, x + 1, y, w - 2, 1)
}

/** The colours of the evening from the horizon up, and the brush, stiff with the last of them. */
const paints = thing(58, 22, (b) => {
  pot(b, 0, 10, sky[1], true)
  pot(b, 14, 10, sky[2], true)
  pot(b, 44, 10, sky[5], false)
  // One stands on two others.
  pot(b, 29, 10, sky[3], true)
  const { d } = b
  d(ink, 1, 7, 26, 3)
  d(wood[0], 2, 8, 15, 1)
  d('#8f8c94', 17, 7, 4, 3)
  d(sky[2], 21, 7, 6, 3)
  d(sky[1], 26, 8, 2, 2)
})

/** Whoever swept up here swept up sky. It lies in a heap of squares, by colour, with the broom in it. */
const sweepings = thing(52, 50, (b) => {
  const { d } = b
  for (let row = 0; row < 4; row++)
    for (let n = 0; n < 9 - 2 * row; n++) {
      const [x, y] = [4 + row * 4 + n * 4 + (row % 2), 46 - row * 4]
      if (row === 3 && n === 0) continue
      d(ink, x - 1, y - 1, 6, 6)
      d(sky[Math.floor(b.rnd() * 5)], x, y, 4, 4)
      d('#ffecad', x, y, 1 + Math.floor(b.rnd() * 3), 1)
    }
  // The broom leans at the post.
  b.line(ink, 38, 36, 47, 2, 3)
  b.line(wood[0], 39, 36, 48, 2, 1)
  d(ink, 33, 35, 9, 14)
  d('#c98446', 34, 36, 7, 11)
  d('#8a4d4c', 34, 38, 7, 1)
  for (const x of [35, 37, 39]) d('#8a4d4c', x, 40, 1, 8)
  d(ink, 48, 0, 4, 50)
  d(wood[2], 49, 1, 2, 49)
})

/** The bench: a letter that was begun and not finished, half of it gold already. Nobody knows which one. */
const bench = thing(
  70,
  62,
  (b) => {
    const { d } = b
    for (const x of [6, 58]) {
      d(ink, x, 42, 6, 20)
      d(wood[2], x + 1, 42, 4, 20)
      d(wood[1], x + 1, 42, 1, 20)
    }
    d(ink, 8, 53, 54, 4)
    d(wood[2], 9, 54, 52, 2)
    board(b, 2, 38, 66, 5)
    // Rolled drawings under it, a tin of nails.
    for (const [n, tone] of [chalk, '#b9b4b0', chalk].entries()) {
      const x = 16 + 6 * n
      d(ink, x, 47, 7, 7)
      d(tone, x + 1, 48, 5, 5)
      d(ink, x + 3, 50, 1, 1)
    }
    d(ink, 44, 46, 10, 8)
    d('#5b7590', 45, 47, 8, 6)
    for (const x of [46, 49, 51]) d('#c4cbd2', x, 44, 1, 3)
    // The letter, still clamped.
    d(ink, 12, 16, 27, 23)
    d(wood[1], 13, 17, 25, 21)
    d(gold[3], 13, 17, 9, 21)
    d(gold[1], 13, 17, 8, 20)
    d(gold[0], 13, 17, 8, 1)
    d(gold[2], 21, 17, 6, 8)
    d(gold[1], 21, 18, 3, 6)
    d(wood[0], 27, 17, 11, 7)
    d(ink, 22, 25, 8, 6)
    d('#5b5b66', 34, 32, 7, 3)
    d('#5b5b66', 38, 32, 3, 9)
    // A hammer.
    d(ink, 43, 35, 14, 3)
    d(wood[0], 44, 36, 9, 1)
    d('#8f8c94', 53, 33, 3, 5)
    // The arm of the lamp.
    d(ink, 62, 6, 4, 33)
    d(wood[2], 63, 7, 2, 31)
    d(ink, 48, 5, 18, 4)
    d(wood[1], 49, 6, 16, 2)
    d('#8f8c94', 50, 9, 1, 4)
    d(ink, 46, 13, 9, 9)
    d('#fff3bb', 48, 15, 5, 5)
    d(rim, 47, 14, 1, 6)
    d('#a8554c', 46, 12, 9, 2)
  },
  { light: { x: 15, y: -45, radius: 58, color: 0xffb066, power: 0.75 } },
)

/** A coat and a cap on a nail in the post, and under them a pair of boots with the laces open. */
const coat = thing(34, 62, (b) => {
  const { d } = b
  d(ink, 14, 0, 6, 62)
  d(wood[2], 15, 1, 4, 61)
  d(wood[1], 15, 1, 1, 61)
  d(ink, 10, 9, 14, 3)
  d('#8f8c94', 11, 10, 2, 1)
  // The cap.
  d(ink, 7, 5, 11, 6)
  d('#5b7590', 8, 6, 8, 3)
  d('#3c4a66', 6, 9, 12, 1)
  // The coat, full of paint.
  d(ink, 12, 12, 16, 32)
  d('#3c4a66', 13, 13, 14, 29)
  d('#5b7590', 13, 13, 3, 27)
  d('#26304f', 21, 16, 2, 26)
  d(ink, 9, 16, 5, 19)
  d('#3c4a66', 10, 17, 3, 17)
  d(sky[1], 16, 30, 3, 2)
  d(sky[2], 24, 35, 2, 3)
  d(sky[1], 11, 31, 1, 3)
  // The boots.
  for (const x of [2, 24]) {
    d(ink, x, 52, 8, 10)
    d(wood[1], x + 1, 53, 4, 8)
    d(wood[0], x + 1, 53, 4, 1)
    d(wood[1], x + 4, 58, 3, 3)
    d(chalk, x + 6, 56, 1, 2)
  }
})

/** Gold for the front of the words, and stones that were left over. */
const spare = thing(46, 34, (b) => {
  const { d } = b
  for (const [x, y] of [
    [0, 18],
    [16, 18],
    [6, 2],
  ]) {
    d(ink, x, y, 16, 16)
    d(gold[3], x + 1, y + 1, 14, 14)
    d(gold[2], x + 1, y + 1, 12, 12)
    d(gold[1], x + 1, y + 1, 12, 1)
    d(gold[1], x + 1, y + 1, 1, 12)
  }
  pot(b, 34, 22, gold[1], true)
  // The drip on the boards has set hard.
  d(gold[2], 32, 33, 3, 1)
})

const coil = thing(18, 10, ({ d }) => {
  for (const y of [1, 4, 7]) {
    d(ink, 0, y - 1, 18, 4)
    d('#c57351', 1, y, 16, 2)
    d('#e9995c', 3, y, 5, 1)
  }
  d('#c57351', 15, 8, 3, 1)
})

const tin = thing(16, 12, ({ d }) => {
  d(ink, 0, 3, 16, 9)
  d('#a45658', 1, 4, 14, 7)
  d('#bf7161', 1, 4, 14, 2)
  d(ink, 5, 0, 7, 4)
  d('#bf7161', 6, 1, 5, 1)
})

// Behind ---------------------------------------------------------------------------------------------------

function star({ d }, x, y, tone = '#fff3bb') {
  d('#ffcc87', x - 2, y, 5, 1)
  d('#ffcc87', x, y - 2, 1, 5)
  d(tone, x - 1, y - 1, 3, 3)
}

/** Stars, sorted and packed in straw. They are not out: nobody has hung them up yet. */
const stars = thing(
  52,
  30,
  (b) => {
    const { d } = b
    d('#8a4d4c', 6, 9, 40, 6)
    for (let n = 0; n < 16; n++) d('#c98446', 6 + n * 2.5, 7 + Math.floor(b.rnd() * 4), 3, 1)
    for (const [x, y] of [
      [11, 8],
      [21, 6],
      [30, 9],
      [40, 7],
    ])
      star(b, x, y)
    for (const y of [13, 21]) board(b, 2, y, 48, 6)
    for (const x of [2, 46]) {
      d(ink, x, 11, 5, 19)
      d(wood[1], x + 1, 12, 3, 18)
    }
    star(b, 26, 21, '#ffecad')
  },
  { light: { x: 0, y: -22, radius: 40, color: 0xffd986, power: 0.45 } },
)

/** The night is cloth. A roll of it, and a piece with a tear on which the needle still hangs. */
const cloth = thing(62, 52, (b) => {
  const { d } = b
  for (const x of [4, 52]) {
    d(ink, x, 2, 5, 50)
    d(wood[2], x + 1, 3, 3, 49)
    d(wood[1], x + 1, 3, 1, 49)
  }
  d(ink, 0, 0, 62, 10)
  d('#26305f', 1, 1, 60, 8)
  d('#3c4885', 1, 1, 60, 2)
  d('#1c2148', 1, 7, 60, 2)
  // It hangs down in folds.
  d(ink, 12, 9, 36, 34)
  d('#1c2148', 13, 9, 34, 32)
  for (const x of [15, 23, 32, 41]) d('#26305f', x, 9, 3, 32)
  for (const [x, y] of [
    [19, 15],
    [37, 13],
    [43, 24],
    [16, 33],
  ])
    d('#fff3bb', x, y, 1, 1)
  // The tear, sewn as far as this.
  for (let n = 0; n < 9; n++) d('#05070f', 25 + n, 17 + n * 2, 2, 3)
  for (let n = 0; n < 5; n++) d(chalk, 23 + n, 18 + n * 2, 5, 1)
  d(chalk, 28, 27, 1, 9)
  d('#c4cbd2', 27, 35, 1, 6)
})

const stool = thing(24, 22, (b) => {
  const { d } = b
  board(b, 0, 8, 24, 4)
  for (const x of [3, 18]) {
    d(ink, x, 13, 4, 9)
    d(wood[1], x + 1, 13, 2, 9)
  }
  // Thread, and a cup that has been cold for years.
  d(ink, 3, 1, 8, 8)
  d(chalk, 4, 2, 6, 6)
  d('#b9b4b0', 4, 4, 6, 1)
  d('#b9b4b0', 4, 6, 6, 1)
  d(ink, 14, 3, 7, 6)
  d('#5b7590', 15, 4, 5, 4)
})

/** Bags of sand that keep the back of the words from falling over. */
const sand = thing(44, 22, ({ d }) => {
  for (const [x, y] of [
    [0, 12],
    [15, 12],
    [29, 12],
    [7, 2],
    [22, 2],
  ]) {
    d(ink, x, y, 15, 10)
    d('#555073', x + 1, y + 1, 13, 8)
    d('#8f7f86', x + 1, y + 1, 12, 2)
    d('#3a3656', x + 11, y + 4, 3, 5)
  }
})

export const furniture = [
  at(191, 56, { id: 'paints', ...paints }),
  at(181, 55, { id: 'workbench', ...bench }),
  at(188, 56, { id: 'sweepings', ...sweepings }),
  at(172, 56, { id: 'work-coat', ...coat }),
  at(188, 39, { id: 'spare-stones', ...spare }),
  at(190, 50, { id: 'coil', ...coil }),
  at(194, 47, { id: 'lunch', ...tin }),

  at(4, 56, { id: 'star-crate', ...stars }),
  at(18, 55, { id: 'night-cloth', ...cloth }),
  at(15, 55, { id: 'sewing-stool', ...stool }),
  at(7, 39, { id: 'sandbags', ...sand }),
  at(5, 50, { id: 'coil-behind', ...coil }),
]
