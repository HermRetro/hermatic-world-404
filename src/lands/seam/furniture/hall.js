import { cream } from '../../../art/brush.js'
import { gravel, ink, paper, plaster, water, weed, wood } from '../look/tones.js'
import { prints } from '../texts.js'
import { heap, inSea, onDry, shelf } from './piece.js'

// The Reading Room, twice. What somebody has set down in the library has something of its size and shape in the
// sea, and only the line decides which of the two it is.
const R = Math.round
const brass = wood.gold

/** A clock as tall as a man. It runs, but it only has an hour hand: nobody here is in a hurry. */
const clock = onDry(
  34,
  92,
  (b, w, h) => {
    const { d, disk } = b
    d(ink, 2, h - 12, 30, 12)
    d(wood.face, 3, h - 11, 28, 10)
    d(wood.light, 3, h - 11, 28, 2)
    d(ink, 6, 30, 22, h - 42)
    d(wood.face, 7, 30, 20, h - 42)
    d(wood.light, 7, 30, 2, h - 42)
    d(ink, 11, 36, 12, 40)
    d('#1f1a38', 12, 37, 10, 38)
    d(ink, 2, 6, 30, 28)
    d(wood.face, 3, 7, 28, 26)
    d(wood.light, 3, 7, 2, 26)
    d(wood.gold, 3, 7, 28, 1)
    for (let v = 0; v < 6; v++) d(v < 1 ? wood.gold : wood.face, 16 - v * 2, 1 + v, 2 + v * 4, 1)
    disk(ink, 17, 20, 11)
    disk(brass, 17, 20, 10)
    disk(paper.light, 17, 20, 8)
    for (let n = 0; n < 12; n++)
      d(ink, R(17 + 7 * Math.sin((n * Math.PI) / 6)), R(20 - 7 * Math.cos((n * Math.PI) / 6)))
  },
  {
    live(it, { d, disk, line }, w, t) {
      const [x, y] = [R(it.x) - 17, R(it.y) - 92]
      const turn = t * 0.004
      line(ink, x + 17, y + 20, x + 17 + 5 * Math.sin(turn), y + 20 - 5 * Math.cos(turn), 1)
      const swing = w.reduced ? 0 : R(3 * Math.sin(t * Math.PI))
      line('#8a6a62', x + 17, y + 40, x + 17 + swing * 0.7, y + 64, 1)
      disk(brass, x + 17 + swing, y + 67, 3)
      d(cream, x + 16 + swing, y + 65)
    },
  },
)

/** What hangs in its place in the sea: a thermometer with two suckers. It says that all is well with the fish. */
const thermometer = inSea(
  20,
  96,
  ({ d, disk }, w, h) => {
    for (const y of [9, h - 24]) {
      disk('#33566a', 10, y, 9, 7)
      disk('#4f7f8c', 9, y - 1, 6, 4)
    }
    d('#24405a', 5, 2, 10, h - 12)
    d('#c7dcc0', 6, 3, 8, h - 14)
    d('#e6f4dc', 6, 3, 2, h - 14)
    disk('#24405a', 10, h - 9, 8)
    disk('#a45658', 10, h - 9, 6)
    disk('#d98a86', 8, h - 11, 2)
    d('#a45658', 9, 40, 3, h - 52)
    for (let v = 8; v < h - 22; v += 5) d('#33506a', 11, v, v % 3 ? 2 : 3, 1)
    // The band in which one is well.
    d('#3f8f6a', 6, 34, 1, 20)
  },
  { layer: -5 },
)

/** The world, as far as it had been drawn. */
const globe = onDry(44, 58, ({ d, disk, line }, w, h) => {
  line(ink, 22, h - 20, 8, h - 1, 4)
  line(ink, 22, h - 20, 34, h - 1, 4)
  line(wood.light, 23, h - 20, 9, h - 2, 2)
  line(wood.face, 23, h - 20, 35, h - 2, 2)
  d(ink, 20, h - 26, 5, 14)
  d(brass, 21, h - 26, 2, 14)
  disk(ink, 22, 22, 19)
  disk('#2f5d6d', 22, 22, 17)
  disk('#3f7f86', 19, 18, 12)
  for (const [x, y, a, c] of [
    [16, 13, 8, 5],
    [25, 24, 7, 6],
    [13, 28, 4, 4],
    [31, 14, 3, 5],
  ]) {
    disk('#8a7a52', x, y, a, c)
    disk('#c9ad6e', x - 1, y - 1, a - 2, c - 2)
  }
  // A white place, where he who drew it stopped.
  disk(paper.light, 30, 32, 4, 3)
  for (let n = 0; n < 40; n++) {
    const a = -2.2 + (n / 40) * 3.1
    d(brass, R(22 + 20 * Math.sin(a + 0.6)), R(22 - 20 * Math.cos(a + 0.6)), 2, 2)
  }
})

/** In the sea it has grown spines. */
const urchin = inSea(56, 46, ({ d, disk, line }, w, h) => {
  const [x, y] = [28, h - 17]
  for (let n = 0; n < 23; n++) {
    const a = Math.PI + 0.5 - (n / 22) * (Math.PI + 1) + Math.PI
    const long = 20 + (n % 3) * 4
    line('#1a2a4c', x, y, x + long * Math.cos(a), Math.min(h - 2, y + long * Math.sin(a)), 2)
    line(
      n % 2 ? '#8a5a86' : '#694459',
      x,
      y,
      x + long * Math.cos(a),
      Math.min(h - 2, y + long * Math.sin(a)),
      1,
    )
  }
  disk(ink, x, y, 14, 13)
  disk('#4a2f5a', x, y, 13, 12)
  disk('#694479', x - 3, y - 4, 8, 6)
  for (let n = 0; n < 5; n++) d('#c58ab0', x - 9 + n * 4, y - 6 + Math.abs(n - 2) * 2, 2, 2)
  d(gravel[2], x - 12, h - 3, 24, 3)
})

/** The founder, or whoever sat still long enough. She has been given spectacles. */
const bust = onDry(34, 72, ({ d, disk }, w, h) => {
  d(ink, 5, h - 34, 24, 34)
  d('#5f4250', 6, h - 33, 22, 33)
  d('#8a6060', 6, h - 33, 3, 33)
  d(ink, 2, h - 37, 30, 6)
  d('#8a6060', 3, h - 36, 28, 3)
  d(ink, 2, h - 6, 30, 6)
  d('#73505a', 3, h - 5, 28, 4)
  d(wood.gold, 11, h - 22, 12, 5)
  d(ink, 13, h - 20, 8, 1)
  const [low, mid, high] = ['#a08263', '#cbb68c', '#efe0b4']
  disk(ink, 17, 33, 14, 7)
  disk(mid, 17, 33, 13, 6)
  d(low, 5, 36, 25, 1)
  d(ink, 12, 22, 9, 10)
  d(low, 13, 22, 7, 9)
  disk(ink, 17, 15, 9, 11)
  disk(mid, 17, 15, 8, 10)
  disk(high, 15, 12, 5, 6)
  // Her knot of hair, and the nose.
  disk(ink, 24, 6, 5)
  disk(low, 24, 6, 4)
  d(mid, 7, 16, 3, 3)
  for (const x of [11, 17]) {
    disk(ink, x, 15, 3)
    disk('#bcd8c8', x, 15, 2)
  }
})

/** The same stand in the sea carries a diver of lead and paint, who opens a chest that has long been empty. */
const diver = inSea(40, 62, ({ d, disk, line }, w, h) => {
  const [a, b, c] = ['#5f6b52', '#8f9a68', '#c3c284']
  d(ink, 4, h - 6, 32, 6)
  d(plaster[1], 5, h - 5, 30, 5)
  d(gravel[2], 7, h - 6, 8, 2)
  for (const x of [11, 21]) {
    d(ink, x - 1, h - 22, 9, 18)
    d(a, x, h - 21, 7, 16)
    d(b, x, h - 21, 2, 14)
    d(ink, x - 2, h - 9, 11, 5)
    d('#8a5a4c', x - 1, h - 8, 9, 3)
  }
  d(ink, 9, h - 40, 22, 22)
  d(a, 10, h - 39, 20, 20)
  d(b, 10, h - 39, 7, 18)
  d(c, 10, h - 39, 20, 1)
  d('#8a5a4c', 10, h - 25, 20, 3)
  d(brass, 18, h - 25, 4, 3)
  line(ink, 9, h - 36, 4, h - 24, 6)
  line(b, 9, h - 35, 5, h - 24, 3)
  line(ink, 29, h - 36, 34, h - 46, 6)
  line(a, 30, h - 35, 35, h - 46, 3)
  disk(ink, 20, 13, 12)
  disk('#b98a4c', 20, 13, 11)
  disk('#e6b86c', 17, 9, 6, 5)
  disk(ink, 20, 14, 7)
  disk('#2f7f97', 20, 14, 5)
  d('#b7e3d0', 17, 11, 3, 2)
  d(ink, 9, 22, 22, 4)
  d('#b98a4c', 10, 23, 20, 2)
})

/** A truck for books that go back to where they belong. Its lower board is full of those that do not. */
const truck = onDry(100, 26, ({ d, disk }, w, h) => {
  for (const x of [8, w - 11]) {
    d(ink, x - 1, 0, 5, h - 5)
    d('#8a5a4c', x, 0, 3, h - 6)
  }
  d(ink, 4, 0, w - 8, 5)
  d('#8a5a4c', 5, 1, w - 10, 3)
  d('#b98a63', 5, 1, w - 10, 1)
  d(ink, 6, h - 10, w - 12, 5)
  d('#73463f', 7, h - 9, w - 14, 3)
  const backs = ['#9f514b', '#4d6a5c', '#8a7a52', '#694459', '#c57351']
  for (let x = 14, n = 0; x < w - 20; n++) {
    const wide = 5 + ((n * 7) % 4)
    d(ink, x, 7, wide + 1, h - 17)
    d(backs[(n * 3) % 5], x + 1, 7 + (n % 3 === 0 ? 1 : 0), wide - 1, h - 17)
    x += wide + 1
  }
  for (const x of [10, w - 11]) {
    disk(ink, x, h - 3, 3)
    d(brass, x, h - 3, 1, 1)
  }
})

/** An anemone where a lamp would stand: it opens and shuts by itself. */
const anemone = inSea(
  52,
  44,
  ({ d, disk }, w, h) => {
    d(ink, 15, h - 20, 22, 20)
    d('#8a4a5c', 16, h - 19, 20, 19)
    d('#b86a6c', 16, h - 19, 5, 19)
    for (let v = 0; v < 18; v += 4) d('#6a3a50', 16, h - 17 + v, 20, 1)
    disk('#5a3048', 26, h - 20, 12, 3)
  },
  {
    live(it, { d }, w, t) {
      const [x, y] = [R(it.x), R(it.y) - 21]
      const open = w.reduced ? 0.8 : 0.7 + 0.3 * Math.sin(t * 0.5 + it.x)
      for (let n = 0; n < 11; n++) {
        const part = (n - 5) / 5
        const long = 20 - Math.abs(part) * 5
        for (let v = 0; v < long; v += 2) {
          const u =
            part * (9 + open * v * 0.75) + (w.reduced ? 0 : 1.6 * Math.sin(t * 1.1 + n + v * 0.16))
          d(v > long - 5 ? '#ffc4a8' : n % 2 ? '#d98a86' : '#b86a6c', x + u, y - v, 2, 2)
        }
      }
    },
  },
)

/** Grass from a shop, let down among the real one. Its price is still on it. */
const plastic = inSea(46, 74, ({ d, disk }, w, h) => {
  for (const [n, [lean, long]] of [
    [-13, 48],
    [-5, 66],
    [5, 58],
    [14, 42],
  ].entries())
    for (let v = 0; v < long; v += 2) {
      const u = 22 + lean * (v / long) ** 1.4
      d('#1f6656', u - 1, h - 6 - v, 4, 2)
      if (v % 6 === 0) {
        const wide = 8 - (v / long) * 5
        d(n % 2 ? '#7fb35a' : '#5a9a4c', u - wide, h - 8 - v, wide * 2 + 2, 2)
        d('#b8d66a', u - wide, h - 9 - v, 3, 1)
      }
    }
  disk(ink, 23, h - 3, 14, 3)
  disk('#a45658', 23, h - 4, 12, 2)
  d('#33506a', 31, 28, 1, 7)
  d(paper.light, 28, 34, 9, 7)
  d('#a45658', 30, 36, 5, 1)
  d(weed[0], 30, 38, 4, 1)
})

/** A bubble pump's stone with a hose to nowhere, which is why it is always about to stop. */
const stone = inSea(
  30,
  14,
  ({ d }, w, h) => {
    d(ink, 5, h - 9, 20, 9)
    d('#5a8a9c', 6, h - 8, 18, 7)
    d('#8fc0c4', 6, h - 8, 18, 2)
    for (let x = 8; x < 23; x += 3) d('#24405a', x, h - 5 + (x % 2), 1, 1)
    d('#b7e3d0', 0, h - 3, 6, 2)
  },
  {
    live(it, { d }, w, t) {
      if (w.reduced) return
      for (let n = 0; n < 9; n++) {
        const part = (t * 0.22 + n / 9) % 1
        const u = R(it.x + (n % 3) * 5 - 5 + 3 * Math.sin(part * 14 + n))
        const v = R(it.y - 10 - part * 150)
        const r = n % 3 === 0 ? 3 : 2
        d(water[6], u, v, r, 1)
        d(water[5], u - 1, v + 1, 1, r - 1)
        d(water[5], u + r, v + 1, 1, r - 1)
        d(water[5], u, v + r, r, 1)
      }
    },
  },
)

export const hall = [
  shelf(prints.westGallery.slice(0, 4))(58, 12),
  shelf(prints.deskShelf.slice(0, 3))(51, 29),
  shelf(prints.eastGallery.slice(0, 3))(90, 14),
  shelf(prints.bookworm, { eaten: true })(114, 30),
  heap(prints.truck.slice(2))(89, 37, { dy: -26 }),
  truck(89, 37),
  clock(84, 37),
  thermometer(74, 27, { free: true }),
  globe(110, 37),
  urchin(110, 36),
  bust(94, 37),
  diver(76, 37),
  anemone(85, 37),
  plastic(104, 35),
  stone(97, 37),
  // On the galleries.
  bust(110, 17),
]
