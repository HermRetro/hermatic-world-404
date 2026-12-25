import { cream, ink, peach } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { limb } from '../../kit/behind/marks.js'

// What lies about where somebody draws. Some of it is as large as whoever it belongs to.
const R = Math.round
const S = Math.sin
const [bark, wood, warm, light] = ['#41234b', '#6d3945', '#9f514b', '#c57351']
const [deep, mid, pale, white] = ['#14234a', '#2a4478', '#6f8fb8', '#c9d4dc']

const made = (w, h, paint, more = {}) => ({ kind: decor({ w, h, paint, layer: -3, ...more }), w, h })

/** A tube of paper seen from the side; `x` its left edge, open at the top. */
function roll({ d }, x, y, tall, tone = white) {
  d(ink, x - 1, y - 1, 8, tall + 1)
  d(tone, x, y, 6, tall)
  d(pale, x + 4, y, 2, tall)
  d(ink, x + 2, y, 2, 2)
  d(cream, x, y, 6, 1)
}

/** A mug as large as a hut. Whoever drinks from it is not here at the moment, but it is still warm. */
export const mug = made(
  92,
  74,
  ({ d, line }) => {
    // Its handle.
    for (let n = 0; n <= 40; n++) {
      const a = -1.3 + (n / 40) * 2.7
      d(ink, 66 + 19 * Math.cos(a) - 4, 40 + 21 * S(a) - 4, 9, 9)
    }
    for (let n = 0; n <= 40; n++) {
      const a = -1.3 + (n / 40) * 2.7
      d('#8a4748', 66 + 19 * Math.cos(a) - 2, 40 + 21 * S(a) - 2, 5, 5)
      d(light, 66 + 19 * Math.cos(a) - 2, 40 + 21 * S(a) - 2, 5, 1)
    }
    for (let v = 0; v < 70; v++) {
      const round = v > 62 ? R((v - 62) ** 2 * 0.12) : 0
      d(ink, 5 + round, 4 + v, 62 - 2 * round, 1)
      if (v > 68) continue
      d('#8a4748', 6 + round, 4 + v, 60 - 2 * round, 1)
      d(warm, 6 + round, 4 + v, 34 - round, 1)
      d(light, 10 + round, 4 + v, 7, 1)
    }
    // Enamel, chipped along the rim, with a blue band and a drip that has dried.
    d(cream, 5, 4, 62, 3)
    d(peach, 5, 7, 62, 1)
    d(ink, 8, 5, 56, 1)
    for (const [x, w] of [
      [22, 4],
      [51, 3],
    ])
      d(ink, x, 4, w, 2)
    d(mid, 6, 22, 60, 4)
    d(pale, 6, 22, 34, 1)
    d('#41234b', 47, 8, 3, 27)
    d('#41234b', 46, 34, 5, 4)
    line('#6d3945', 58, 12, 58, 60, 1)
    // Its string has a label, and nothing is written on it.
    line(white, 30, 5, 26, 34, 1)
    d(ink, 20, 33, 13, 12)
    d(white, 21, 34, 11, 10)
    d(pale, 21, 43, 11, 1)
  },
  {
    layer: -4,
    live(it, { d }, w, t) {
      for (let n = 0; n < 5; n++) {
        const u = w.reduced ? (n + 0.5) / 5 : (t * 0.09 + n / 5) % 1
        const x = it.x - 12 + (n % 3) * 12 + R(7 * S(u * 5 + n * 2))
        const size = 2 + R(5 * u)
        if (u < 0.85 || n % 2) d(u < 0.4 ? '#8db0d6' : '#4f77a8', x, it.y - 74 - R(56 * u), size, 2)
      }
    },
    light: { y: -58, radius: 52, color: 0xffb27e, power: 0.35 },
  },
)

/** A roll of sticky tape on a brass foot, with a strip hanging out that has caught a feather. */
export const tape = made(66, 50, ({ d, disk, line }) => {
  d(ink, 2, 40, 62, 10)
  d('#5c344a', 3, 41, 60, 8)
  d('#a85c50', 3, 41, 60, 4)
  d(peach, 3, 41, 60, 1)
  disk(ink, 26, 22, 22)
  disk('#a9bfd6', 26, 22, 20)
  disk(pale, 26, 22, 17)
  disk(mid, 26, 22, 13)
  disk(ink, 26, 22, 10)
  disk(deep, 26, 22, 8)
  line(cream, 14, 6, 32, 2, 1)
  for (let x = 40; x < 60; x++) d(x % 3 ? '#a9bfd6' : cream, x, 14 + R((x - 40) * 1.1), 1, 2)
  for (let x = 54; x < 64; x += 3) d(ink, x, 35, 2, 6)
  line(cream, 57, 35, 63, 27, 1)
  line(pale, 59, 33, 60, 27, 1)
})

/** An overturned wastepaper basket. */
export const basket = made(56, 36, ({ d }) => {
  for (let u = 0; u < 46; u++) {
    const half = R(17 - (u / 46) * 6)
    const y = 35 - 2 * half
    d(ink, 6 + u, y - 1, 1, 2 * half + 1)
    for (let v = 0; v < 2 * half - 1; v++) {
      const weave = (R(u / 3) + R(v / 3)) % 2
      d(weave ? warm : v < half ? light : wood, 6 + u, y + v)
    }
    if (u % 9 < 2) d(peach, 6 + u, y, 1, 1)
  }
  // Its mouth, and what has stayed inside.
  for (let v = -17; v <= 16; v++) {
    const half = R(6 * Math.sqrt(1 - (v / 17.5) ** 2))
    d(ink, 7 - half, 18 + v, 2 * half + 2, 1)
    if (half > 1) d(bark, 8 - half, 18 + v, 2 * half - 1, 1)
    d(peach, 7 - half, 18 + v)
  }
  for (const [x, y] of [
    [2, 27],
    [6, 21],
  ]) {
    d(ink, x - 1, y - 1, 10, 9)
    d(white, x, y, 8, 7)
    d(pale, x + 2, y + 3, 5, 1)
  }
})

/** A stand full of rolled sheets. */
export const rolls = made(34, 44, (b) => {
  const { d } = b
  for (const [x, y, tone] of /** @type {[number, number, string][]} */ ([
    [6, 5, white],
    [13, 0, '#a9bfd6'],
    [20, 8, white],
    [24, 3, '#dcc9a9'],
  ]))
    roll(b, x, y + 1, 32, tone)
  d(ink, 2, 20, 31, 24)
  d(wood, 3, 21, 29, 22)
  d(warm, 3, 21, 12, 22)
  d(peach, 2, 20, 31, 1)
  for (const y of [26, 38]) d(ink, 3, y, 29, 1)
  for (const y of [27, 39]) d(light, 3, y, 14, 1)
})

/** A jar as tall as she is, for brushes and pencils that somebody still needs. */
export const jar = made(30, 58, ({ d, line, disk }) => {
  for (const [x, X, y, tone] of /** @type {[number, number, number, string][]} */ ([
    [9, 3, 8, light],
    [14, 13, 2, '#8a4748'],
    [19, 25, 6, '#dcc9a9'],
    [16, 20, 13, mid],
  ])) {
    line(ink, x, 38, X, y, 5)
    line(tone, x, 38, X, y, 3)
    d(ink, X - 1, y - 2, 3, 3)
  }
  // One is a brush, with its hair up.
  disk(ink, 25, 4, 4, 5)
  disk('#41234b', 25, 4, 3, 4)
  d(peach, 24, 1, 1, 3)
  d(ink, 3, 26, 25, 32)
  d('#23406f', 4, 27, 23, 30)
  d('#3a6696', 4, 27, 8, 30)
  d('#6f9cc8', 6, 30, 2, 24)
  d(white, 3, 26, 25, 2)
  // The water has long been blue.
  d('#101c40', 5, 42, 21, 15)
  d('#4f86bd', 5, 42, 21, 1)
})

/** An easel with the plan of something high, and a lantern at its foot. */
export const easel = made(50, 70, ({ d, line }) => {
  for (const [x, X] of [
    [13, 4],
    [36, 46],
    [25, 25],
  ]) {
    line(ink, x, 14, X, 69, 5)
    line(warm, x, 14, X, 68, 3)
    line(light, x - 1, 14, X - 1, 68, 1)
  }
  d(ink, 3, 4, 44, 46)
  d(wood, 4, 5, 42, 44)
  d(peach, 4, 5, 42, 1)
  d(ink, 7, 8, 36, 37)
  d('#234a83', 8, 9, 34, 35)
  for (let v = 15; v < 44; v += 7) d('#2f5c98', 8, v, 34, 1)
  // Two towers in one, crossed out, and beside it a question that is only a dot so far.
  for (const [x, y, X, Y] of [
    [16, 41, 17, 21],
    [28, 41, 27, 21],
    [17, 21, 22, 12],
    [27, 21, 22, 12],
    [16, 41, 28, 41],
    [19, 30, 34, 30],
    [34, 30, 34, 41],
  ])
    line('#a9cdf0', x, y, X, Y, 1)
  line('#a45658', 13, 38, 37, 17, 1)
  d(ink, 1, 48, 48, 5)
  d(light, 2, 49, 46, 3)
  d(peach, 2, 49, 46, 1)
  d(cream, 34, 46, 7, 3)
})

/** Something to sit on when the line has to be straight. */
export const stool = made(26, 32, ({ d, line, disk }) => {
  for (const [x, X] of [
    [9, 4],
    [17, 22],
  ]) {
    line(ink, x, 7, X, 31, 4)
    line(warm, x, 7, X, 31, 2)
  }
  d(ink, 7, 20, 13, 3)
  d(wood, 7, 21, 13, 1)
  disk(ink, 13, 5, 12, 4)
  disk('#8a4748', 13, 4, 11, 3)
  d(peach, 5, 2, 16, 1)
  // A cushion with one patch.
  d('#2a4478', 5, 1, 17, 3)
  d(pale, 6, 0, 14, 1)
})

/** A basket for a dog who is there only in outline, with a blanket that has a dent. */
export const bed = made(46, 20, ({ d }) => {
  for (let v = 0; v < 14; v++) {
    const round = v > 9 ? (v - 9) * 2 : 0
    d(ink, 1 + round, 6 + v, 44 - 2 * round, 1)
    if (v > 12) continue
    for (let u = 2 + round; u < 44 - round; u++) d((R(u / 4) + R(v / 3)) % 2 ? warm : wood, u, 6 + v)
  }
  d(peach, 1, 6, 44, 1)
  for (let u = 4; u < 42; u++) {
    const dent = R(4 * Math.exp(-(((u - 22) / 8) ** 2)))
    d(ink, u, 1 + dent, 1, 1)
    d(u % 7 < 3 ? '#a45658' : '#bf7161', u, 2 + dent, 1, 5 - dent)
  }
  d(cream, 34, 3, 3, 3)
})

/** A bowl of what a drawn dog drinks. */
export const bowl = made(20, 9, ({ d }) => {
  d(ink, 1, 1, 18, 8)
  d(white, 2, 2, 16, 6)
  d(pale, 12, 3, 6, 5)
  d('#234a83', 3, 1, 14, 2)
  d('#8db8e0', 5, 1, 4, 1)
})

/** The one who sharpens: a small machine with a crank, and what comes out of it. */
export const sharpener = made(46, 36, ({ d, disk, line }) => {
  for (let n = 0; n < 15; n++) {
    const x = 1 + ((n * 17) % 40)
    const y = 35 - R(5 * S((x / 44) * Math.PI)) + (n % 3)
    d(ink, x, y - 4, 7, 5)
    d(n % 2 ? light : '#dcc9a9', x + 1, y - 3, 5, 3)
    d(peach, x + 1, y - 3, 5, 1)
    d('#8a4748', x + 1, y - 1, 5, 1)
  }
  d(ink, 9, 8, 24, 24)
  d('#5c344a', 10, 9, 22, 22)
  d('#a85c50', 10, 9, 13, 22)
  d(peach, 10, 9, 22, 1)
  disk(ink, 16, 20, 6)
  disk(deep, 16, 20, 4)
  line(ink, 32, 18, 40, 9, 4)
  line(white, 32, 18, 40, 9, 2)
  d(ink, 37, 3, 8, 6)
  d(light, 38, 4, 6, 4)
  d(ink, 5, 29, 32, 4)
  d(wood, 6, 30, 30, 2)
})

/** Somebody has put a twig into a milk bottle. */
export const bottle = made(14, 30, ({ d, line, disk }) => {
  line(ink, 7, 20, 9, 6, 3)
  line(warm, 7, 20, 9, 6, 1)
  line(warm, 8, 12, 4, 5, 1)
  disk('#a45658', 4, 4, 2)
  disk('#bf7161', 10, 4, 3)
  d(cream, 10, 3, 1, 1)
  d(ink, 4, 13, 7, 4)
  d(ink, 2, 17, 11, 13)
  d('#a9cdf0', 5, 14, 5, 3)
  d('#6fa4d8', 3, 18, 9, 11)
  d(white, 3, 24, 9, 5)
  d(cream, 4, 18, 1, 9)
})

const kept = [
  ({ d, disk }, x) => {
    disk('#fff3bb', x, 13, 3)
    d('#2b4a80', x + 1, 9, 3, 7)
  },
  ({ d }, x) => {
    for (const [u, y, w] of [
      [-3, 12, 7],
      [-2, 10, 4],
    ])
      d(white, x + u, y, w, 3)
    for (const u of [-2, 0, 2]) d('#8db8e0', x + u, 16 + (u ? 0 : 1), 1, 2)
  },
  ({ d }, x) => {
    for (let u = -4; u < 5; u++) d('#67c6d8', x + u, 13 + R(1.6 * S(u * 1.1)), 1, 5)
  },
  ({ d }, x) => {
    d('#ffcc87', x - 2, 14, 5, 4)
    d('#a45658', x - 3, 13, 7, 1)
    d('#a45658', x - 1, 11, 3, 2)
  },
  ({ line }, x) => {
    line('#ffb27e', x - 3, 17, x + 3, 9, 1)
    line('#8fa05c', x, 13, x + 3, 14, 1)
  },
]
/** Weather and small places, put up in jars for later. */
export const jars = made(
  104,
  32,
  (b) => {
    const { d, line } = b
    for (const x of [10, 90]) {
      line(ink, x, 23, x, 31, 3)
      line(ink, x, 31, x + (x < 50 ? 7 : -7), 24, 2)
    }
    for (const [n, own] of kept.entries()) {
      const x = 12 + n * 20
      d(ink, x - 7, 4, 15, 18)
      d('#2b4a80', x - 6, 5, 13, 16)
      d('#5b92c4', x - 6, 5, 2, 15)
      own(b, x)
      d(ink, x - 6, 1, 13, 4)
      d(n % 2 ? light : '#a45658', x - 5, 1, 11, 2)
    }
    d(ink, 0, 21, 104, 4)
    d(wood, 1, 22, 102, 2)
    d(peach, 1, 21, 102, 1)
  },
  { light: { y: -18, radius: 62, color: 0x57e6ea, power: 0.5 } },
)

/** A heap of graphite with a shovel in it. */
export const heap = made(58, 32, (b) => {
  const { d, line } = b
  line(ink, 40, 18, 50, 0, 4)
  line(warm, 40, 18, 50, 0, 2)
  limb(b, ink, [
    [8, 27, 6],
    [26, 19, 11],
    [46, 26, 7],
  ])
  for (let n = 0; n < 46; n++) {
    const x = 5 + ((n * 19) % 46)
    const y = 30 - ((n * 7) % 17) * S(((x - 2) / 54) * Math.PI)
    d(n % 4 ? '#2a2c4c' : '#6a7090', x, y, 4, 2)
  }
  d(ink, 0, 30, 58, 2)
})
