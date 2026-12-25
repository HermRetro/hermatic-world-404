import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { emit } from '../../../lighting/lights.js'
import { ribbon, whirl } from '../parts/flutter.js'
import { block, blue, brass, cup, dark, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// Old Hollow from its roots to the Eye, and the heaps of needles on both sides of it. What is lost up there arrives
// here some time.
const R = Math.round
const S = Math.sin

/**
 * The marks on the door post, only that this door post is a tree: from the roots up to the Eye, a line for every
 * year, further apart each time. Beside some of them lies a hand.
 */
const marks = (first, many) =>
  piece(26, 190, ({ d }, w, h) => {
    for (let n = 0; n < many; n++) {
      const v = h - 8 - n * (180 / many)
      const year = first + n
      d('#c08a6a', 2, v, 12 + (year % 3) * 2, 1)
      d('#6d3945', 2, v + 1, 12 + (year % 3) * 2, 1)
      // Not a number but strokes, as many as she could count.
      for (let i = 0; i < Math.min(6, year % 7); i++) d('#ffcc87', 17 + i * 2, v - 3, 1, 4)
      if (year % 4 !== 2) continue
      // A hand, dipped into berries.
      for (let i = 0; i < 4; i++) d('#c2453f', 4 + i * 2, v - 9 - (i % 3 ? 1 : 0), 1, 4)
      d('#c2453f', 4, v - 6, 7, 4)
      d('#c2453f', 11, v - 5, 2, 1)
    }
  })

/** A bucket on a very long line. It comes up with what is down there, and that is a frog. */
const bucket = toy({
  id: 'long-bucket',
  w: 34,
  h: 46,
  layer: 3,
  word: prompts.pull,
  lasts: 4.2,
  busy: 0.95,
  does(it, w) {
    w.noise('ratchet', it.x, it.y - 20, { volume: 0.5 })
    it.told = false
  },
  lives(it, w) {
    if (it.told !== false || w.time - it.at < 1.9) return
    it.told = true
    w.noise('frog', it.x + 14, it.y, { volume: 0.7 })
  },
  paint(b, x, y, u, it, t) {
    block(b, x - 9, y - 40, 4, 40, wood)
    block(b, x - 9, y - 42, 30, 4, wood)
    b.line('#d48a59', x - 6, y - 26, x + 6, y - 38, 2)
    b.disk(ink, x + 16, y - 36, 4)
    b.disk('#8a7f9e', x + 16, y - 36, 3)
    // Down, over the edge of the boards and out of the picture.
    const up = u ? Math.min(1, 1.9 * S(u * Math.PI)) : 0
    const foot = R(y + 150 - up * 158)
    const sway = R(S(t * 1.1) * 2 * (1 - up))
    b.d('#d48a59', x + 18, y - 36, 1, foot - y + 22)
    const v = foot - 14
    b.d('#8a7f9e', x + 12 + sway, v, 13, 1)
    for (let i = 0; i < 11; i++) {
      const half = 6 - i * 0.2
      b.d(ink, x + 18 - half - 1 + sway, v + i + 1, half * 2 + 2)
      b.d(i % 5 ? '#2f7f97' : '#5fb7c6', x + 18 - half + sway, v + i + 1, half * 2)
    }
    if (up < 0.95) return
    const jump = R(3 * Math.max(0, S(u * 60)))
    b.d(ink, x + 13, v - 6 - jump, 11, 7)
    b.d('#8fae62', x + 14, v - 5 - jump, 9, 6)
    for (const i of [14, 20]) {
      b.d('#8fae62', x + i, v - 7 - jump, 3, 3)
      b.d(ink, x + i + 1, v - 6 - jump, 1, 1)
    }
    b.d('#e4dc92', x + 16, v - 1 - jump, 5, 1)
  },
})

/** On the step in the trunk where one gets out of breath there is a stool, a cup and a candle end. */
const rest = piece(
  34,
  24,
  (b, w, h) => {
    trestle(b, 2, h - 9, 16, 9, wood, 3)
    cup(b, 21, h, blue)
    block(b, 27, h - 6, 4, 6, pale)
  },
  {
    light: { x: 11, y: -8, radius: 34, color: '#ffbe74', power: 0.5 },
    live: (b, x, y, t) => b.d('#fff3bb', x + 28, y + 15 - (R(t * 4) % 2), 2, 3),
  },
)

/** Brooms, all worn down to different lengths. Stairs of needles are never swept. */
const brooms = piece(40, 40, (b, w, h) => {
  for (let n = 0; n < 4; n++) {
    const u = 5 + n * 9
    const long = 34 - n * 6
    b.line(ink, u, h - 6, u + 4, h - long, 3)
    b.line('#d48a59', u, h - 6, u + 4, h - long, 1)
    const left = 9 - n * 2
    for (let i = 0; i < 8; i++) b.line(i % 2 ? '#d99a52' : '#a5643c', u - 1 + (i % 3), h - left, u - 4 + i, h - 1, 1)
    b.d('#c2453f', u - 2, h - left - 1, 5, 2)
  }
}) // prettier-ignore

// ---- in the needles ----

const cone = (b, x, y, high) => {
  const half = Math.max(1, R(high * 0.36))
  b.disk(ink, x, y - high / 2, half + 1, high / 2 + 1)
  b.disk('#8d4c47', x, y - high / 2, half, high / 2)
  for (let v = 1; v < high; v += 3) {
    const wide = half * Math.sqrt(Math.max(0, 1 - ((v - high / 2) / (high / 2)) ** 2))
    b.d('#d48a59', x - wide, y - v - 1, wide * 1.2, 1)
    b.d('#573046', x - wide * 0.4, y - v, wide * 1.2, 1)
  }
}
/** Cones by size, along the whole wall of the cellar. One gap is left between the seventh and the ninth. */
const sorted = piece(132, 34, (b, w, h) => {
  let u = 4
  for (let n = 0; n < 11; n++) {
    const high = 4 + n * 2.4
    if (n === 7) {
      b.d('#c08a6a', u, h - 1, 11, 1)
      u += 14
      continue
    }
    cone(b, u + high * 0.36, h, high)
    u += high * 0.72 + 4
  }
})
const chairs = piece(38, 26, (b, w, h) => {
  // One low chair in front of it, and a needle case.
  block(b, 3, h - 9, 14, 3, wood)
  for (const u of [3, 14]) block(b, u, h - 6, 2, 6, wood)
  block(b, 3, h - 20, 2, 12, wood)
  block(b, 24, h - 7, 11, 7, red)
  for (let n = 0; n < 5; n++) b.d('#ffcc87', 25 + n * 2, h - 12 - (n % 3), 1, 5)
})

/** Of the piano one sees the last octave and a half. The rest plays along further down. */
const piano = toy({
  id: 'sunken-piano',
  w: 64,
  h: 34,
  word: prompts.press,
  lasts: 1.7,
  does(it, w) {
    const tune = [0, 2, 4, 3, 1, 5]
    const note = tune[(it.times - 1) % tune.length]
    w.noise('plate', it.x, it.y - 12, { note, volume: 0.7 })
    w.noise('spring', it.x, it.y, { note, volume: 0.35 })
  },
  paint(b, x, y, u, it) {
    // It stands askew, one end already under.
    const low = (v) => R(v * 0.18)
    for (let i = -31; i < 27; i++) {
      b.d(ink, x + i, y - 32 + low(i), 1, 34 - low(i))
      b.d(i < 25 ? '#573046' : '#41234b', x + i, y - 31 + low(i), 1, 32 - low(i))
      b.d('#c57351', x + i, y - 31 + low(i), 1, 1)
      b.d('#6d3945', x + i, y - 26 + low(i), 1, 5)
      b.d(ink, x + i, y - 17 + low(i), 1, 6)
    }
    const pressed = u && u < 0.6 ? (it.times * 5) % 11 : -1
    for (let n = 0; n < 11; n++) {
      const i = -28 + n * 5
      const v = y - 16 + low(i) + (pressed === n ? 1 : 0)
      b.d('#fff3bb', x + i, v, 4, 4)
      b.d('#c08a6a', x + i, v + 3, 4, 1)
      if (n % 7 !== 2 && n % 7 !== 6) b.d(ink, x + i + 3, v - 1, 3, 3)
    }
    for (const i of [-22, 16]) block(b, x + i, y - 37 + low(i), 3, 6, brass)
    for (let n = 0; n < 34; n++) {
      const i = -33 + n * 2
      const high = 3 + speck(n, 1, 171) * 5 + Math.max(0, i) * 0.16
      b.line(
        n % 3 ? '#a5643c' : '#d99a52',
        x + i,
        y + 1,
        x + i + (speck(n, 2, 171) - 0.5) * 9,
        y - high,
        1,
      )
    }
  },
})

/** Clothes on a rake, because it is warm here from below. */
const drying = piece(48, 34, (b, w, h) => {
  for (const u of [4, 42]) {
    b.line(ink, u, h, u + 2, h - 32, 3)
    b.line('#d48a59', u, h, u + 2, h - 32, 1)
  }
  b.d('#d48a59', 5, h - 30, 40, 1)
  // Four socks, no two of them ever met before.
  for (const [n, tones] of [red, blue, brass, green].entries()) {
    const u = 9 + n * 8
    b.d(ink, u - 1, h - 30, 6, 13)
    b.d(tones[1], u, h - 29, 4, 9)
    b.d(tones[1], u, h - 20, 6, 3)
    b.d(tones[2], u, h - 29, 4, 2)
    b.d(tones[0], u + 3, h - 27, 1, 7)
  }
})
const stuck = piece(52, 26, (b, w, h) => {
  // What came down and went in head first: an umbrella stand, a trumpet, half a picture of a hill.
  block(b, 3, h - 14, 9, 14, steel)
  b.line('#ffe08a', 20, h - 3, 26, h - 18, 2)
  b.disk(ink, 27, h - 20, 5)
  b.disk('#d99a52', 27, h - 20, 4)
  b.disk('#573046', 27, h - 20, 2)
  block(b, 35, h - 15, 14, 15, dark)
  b.d('#ffcc87', 37, h - 13, 10, 8)
  b.disk('#4d7a56', 42, h - 5, 5, 4)
  for (let n = 0; n < 20; n++) b.line(n % 3 ? '#a5643c' : '#d99a52', n * 2.6, h, n * 2.6 + 3 - (n % 5), h - 3 - (n % 3), 1)
}) // prettier-ignore

/** Moss that glimmers where the shaft goes down, one drop at a time. */
const damp = piece(60, 40, () => {}, {
  live(b, x, y, t) {
    for (let n = 0; n < 16; n++) {
      const [u, v] = [x + 2 + speck(n, 1, 172) * 56, y + 4 + speck(n, 2, 172) * 34]
      const on = 0.5 + 0.5 * S(t * 0.8 + n * 1.7)
      b.d(on > 0.6 ? '#a9d3d8' : '#2f7f97', u, v, 2, 1)
      if (n % 4 === 0) emit(b.ctx, u, v, 10, 0x5fb7c6, 0.25 + 0.25 * on)
    }
  },
})

export const atTrunk = [
  // Up the inside of the tree.
  at(56, 69, { ...marks(1, 8), free: true, dx: -14 }),
  at(47, 57, { ...marks(9, 6), free: true, dx: 14 }),
  at(55, 48, { ...marks(15, 4), free: true, dx: -6 }),
  at(55, 52, { ...rest, dx: 0 }),
  at(46, 72, { ...brooms, dx: 2 }),
  at(51, 73, { ...damp, free: true, dx: 0, dy: -6 }),
  // The bridge through the Eye.
  at(62, 35, { ...bucket, dx: 6 }),
  at(42, 35, ribbon({ up: 26, dx: 0 })),
  at(59, 35, whirl({ up: 46, r: 11, first: 1, dx: 4 })),
  // The needles.
  at(21, 77, { ...sorted, dx: 14 }),
  at(27, 77, { ...chairs, dx: -10 }),
  at(30, 69, { ...piano, dx: 8, dy: 9 }),
  at(37, 71, { ...stuck, dx: 0 }),
  at(68, 71, { ...drying, dx: 4 }),
].flat()
