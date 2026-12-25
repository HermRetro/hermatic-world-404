import { girlThen } from '../../kit/parts/finds/girl.js'
import { label } from '../../kit/parts/notes/label.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { romans, numeral } from '../look/numerals.js'
import { row } from '../look/makers.js'
import { spot } from '../parts/dial.js'
import { makersHand } from '../parts/hand.js'
import { small, sway } from '../parts/small.js'
import { labels, prints } from '../texts.js'

// Through the handheld: a toy maker's shop, and she is as small as the toys. All of it is dusted, wound and in its
// row, everything has a price, and under every price is a slip with a name.
const ink = '#17101c'
const R = Math.round
const then = (thing) => ({ ...thing, era: 'then' })

// ---- the dolls' house

const dollsBed = still(46, 26, ({ d }) => {
  d(ink, 0, 2, 4, 24)
  d('#c57351', 1, 3, 2, 22)
  d(ink, 42, 9, 4, 17)
  d('#c57351', 43, 10, 2, 15)
  d(ink, 3, 12, 40, 9)
  d('#fff3dc', 4, 13, 38, 6)
  d('#8fb0d8', 16, 11, 26, 8)
  for (let u = 18; u < 42; u += 5) d('#fff3dc', u, 11, 1, 8)
  d(ink, 5, 9, 11, 6)
  d('#fff3dc', 6, 10, 9, 4)
})
/** A doll's bed, and under it the shoes of a girl of tin. She has gone out in her socks. */
const bed = small({
  id: 'dolls-bed',
  w: 44,
  h: 26,
  word: 'Look',
  lasts: 1.4,
  sounds: ['step metal', [0.3, 'step metal', { pitch: 1.2 }]],
  draw(b, x, y, age) {
    dollsBed(b.ctx, x, y)
    // Asked after, they take one step each and stand again.
    const hop = [0, 0.3].map((from) => (age > from && age < from + 0.3 ? 3 : 0))
    for (const [n, u] of [-4, 5].entries()) {
      b.d(ink, x + u - 3, y - 5 - hop[n], 8, 5)
      b.d('#8f8ba4', x + u - 2, y - 4 - hop[n], 6, 3)
      b.d('#fff6dc', x + u - 2, y - 4 - hop[n], 3, 1)
    }
  },
})

// ---- the toy railway

const engine = still(60, 24, ({ d, disk }) => {
  for (const [u, wide] of [
    [0, 18],
    [21, 18],
    [42, 17],
  ]) {
    // prettier-ignore
    d(ink, u, 6, wide, 13)
    d('#9f514b', u + 1, 7, wide - 2, 10)
    for (let k = 3; k < wide - 4; k += 5) d('#fff6dc', u + k, 9, 3, 4)
    disk(ink, u + 4, 20, 3)
    disk(ink, u + wide - 5, 20, 3)
  }
  d(ink, 53, 0, 4, 7)
})
const long = 41 * 16
/** Round and round, its lamps lit. Behind the box it is gone for a while, as if it went somewhere. */
const toyTrain = small({
  id: 'toy-train',
  layer: -1,
  w: long,
  h: 24,
  free: true,
  lives(it, w) {
    it.far = w.reduced ? long * 0.7 : (w.time * 52) % (long + 420)
    if (w.ticks % 90 === 0 && it.far < long) w.noise('far-train', it.x - long / 2 + it.far, it.y, { volume: 0.3, range: 200 }) // prettier-ignore
  },
  draw(b, x, y, age, it) {
    const u = x - long / 2 + (it.far ?? 0)
    for (let k = -long / 2; k < long / 2; k += 32) b.d(ink, x + k, y - 1, 28, 1)
    if ((it.far ?? 0) < long - 30) engine(b.ctx, R(u), y)
  },
}) // prettier-ignore

const signalBox = small({
  layer: -2,
  w: 80,
  h: 60,
  draw(b, x, y) {
    // Only its posts and its roof: she sits in it, and wants to be seen.
    for (const u of [-34, 30]) {
      b.d(ink, x + u, y - 58, 5, 58)
      b.d('#ffcc87', x + u + 1, y - 57, 1, 56)
    }
    b.d(ink, x - 42, y - 62, 85, 6)
    b.d('#9f514b', x - 41, y - 61, 83, 3)
    for (let n = 0; n < 3; n++) {
      b.line(ink, x + 12 + n * 6, y, x + 9 + n * 6, y - 16, 2)
      b.d('#fff6dc', x + 8 + n * 6, y - 18, 3, 3)
    }
  },
})

// ---- the dial of paper

const paper = still(384, 384, ({ d, disk, line }) => {
  disk(ink, 192, 192, 190)
  disk('#fff6dc', 192, 192, 186)
  disk('#e4dcc8', 192, 192, 160)
  disk('#fff6dc', 192, 192, 157)
  for (const [n, word] of romans.entries()) {
    const [u, v] = spot(n / 12, 138)
    numeral((tone, x, y) => d(tone, 192 + (x - 192) * 3, 192 + (y - 192) * 3, 3, 3), word, 192 + R(u / 3), 189 + R(v / 3), ink, 7) // prettier-ignore
  }
  // Painted on, for the window: ten past ten looks friendliest.
  for (const [part, far, wide] of [[10.17 / 12, 86, 9], [10 / 60, 130, 6]]) { // prettier-ignore
    const [u, v] = spot(part, far)
    line(ink, 192, 192, 192 + u, 192 + v, wide)
  }
  disk(ink, 192, 192, 10)
}) // prettier-ignore
const paperDial = small({ layer: -7, w: 384, h: 384, free: true, draw: (b, x, y) => paper(b.ctx, x, y) })

// ---- the full shelves

const boards = [
  [171, 23, 18, 5],
  [170, 26, 12, 2],
  [187, 29, 9, 7],
  [173, 29, 12, 4],
  [187, 20, 6, 3],
].map(([col, foot, cols, seed]) => {
  const art = row(cols, seed, foot === 29 && cols === 9 ? 2 : -9)
  return at(col, foot, small({ layer: -2, w: cols * 16, h: 34, draw: (b, x, y) => art(b.ctx, x + cols * 8 - 8, y) }))
}) // prettier-ignore

const { prices, keptFor } = prints
/** A price, and under it for whom. */
const card = (col, row, price, who, more) =>
  at(col, row, label({ text: [price, who].filter(Boolean).join('\n'), look: 'tag', width: 90, up: 30, ...more })) // prettier-ignore
const cards = [
  card(174, 23, prices.mouse, keptFor[0]),
  card(180, 23, prices.horse, keptFor[1]),
  card(186, 23, prices.dollsHouse, keptFor[2]),
  card(172, 26, prices.soldiers, keptFor[3]),
  card(178, 26, prices.train, keptFor[4]),
  card(176, 29, prices.chair, keptFor[5]),
  card(182, 29, prices.musicalBox, keptFor[6]),
  // This shelf has slips already, and no toys yet.
  [7, 8, 9, 10, 11].map((n, k) =>
    card(188 + k * 2, 35 - (k % 2), '', keptFor[n], { up: 16 + (k % 2) * 18, free: true }),
  ),
]

/** A row of cotton wool on the pond, and her in it, upside down and in all her colours. */
const mirror = small({
  layer: 2,
  w: 208,
  h: 8,
  draw(b, x, y, age, it, w) {
    for (let u = -104; u < 104; u += 7) b.disk('#fff6dc', x + u, y + 1, 4, 2)
    const { hero: h } = w
    if (Math.abs(h.x - x) > 100 || Math.abs(h.y - y) > 40) return
    // Seen in glass: a skirt, a face, a bow.
    const v = y + 6 + R(y - h.y)
    b.d('#8da685', h.x - 5, v, 10, 8)
    b.disk('#d2dcae', h.x, v + 14, 6)
    b.d('#4b675c', h.x - 7, v + 17, 14, 4)
  },
})

const knock = small({
  id: 'cotton',
  w: 24,
  h: 14,
  word: 'Tap',
  sounds: 'cloth',
  draw(b, x, y, age) {
    const u = R(sway(age, 0.8, 2, 20))
    for (const [k, r] of [[-7, 5], [0, 7], [7, 5]]) b.disk('#fff6dc', x + k, y - r + u, r) // prettier-ignore
  },
})

export const longAgo = [
  makersHand({ id: 'makers-hand' }),
  [
    at(55, 47, bed),
    at(112, 57, { ...toyTrain, dx: 128 }),
    at(120, 54, signalBox),
    at(14, 55, mirror),
    at(23, 55, knock),
    { ...paperDial, x: 8240, y: 84 + 192 },
    boards,
    cards,
    at(194, 35, label({ text: labels.drummerThen, look: 'card', width: 120, up: 58 })),
  ]
    .flat(3)
    .map(then),
  at(
    118,
    54,
    girlThen({ id: 'girl:clockwork', does: 'look', sits: true, face: -1, dx: -4, says: undefined }),
  ),
]
