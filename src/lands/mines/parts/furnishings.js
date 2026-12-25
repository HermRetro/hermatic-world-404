import { ink, peach } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { beam, iron, wheel, wood } from '../../kit/parts/rides/art.js'

// What people have left standing in the mine. It is only looked at; who sits, sleeps or cooks there comes to it.
const R = Math.round
export const dull = { light: '#8a4650', face: '#5a3142', dark: '#472a3c', deep: '#2c1d30' }

/** A drawing that stands with the middle of its foot on its square. */
export const piece = (w, h, paint, more = {}) => {
  const kind = decor({ w, h, paint, ...more })
  return (options) => ({ kind, w, h, ...options })
}

/** A board or a post with an edge. */
export function plank({ d }, x, y, w, h, tones = wood) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(tones.dark, x, y, w, h)
  d(tones.face, x, y, w, Math.max(1, h - 1))
  d(tones.light, x, y, w, 1)
}

const chair = (turned) => (b) => {
  const u = (x, w = 1) => (turned ? 20 - x - w : x)
  // The back, bent in one piece, the seat, and four legs of which one sees three.
  for (const x of [2, 5]) plank(b, u(x, 1), 2, 1, 17)
  plank(b, u(2, 4), 1, 4, 2)
  plank(b, u(2, 15), 18, 15, 3)
  for (const [x, long] of [
    [3, 10],
    [14, 10],
  ])
    plank(b, u(x, 2), 21, 2, long)
  b.d(peach, u(3, 13), 18, 13, 1)
}
/**
 * One of the choir. `turned` looks to the left.
 * @param {{ turned?: boolean, [more: string]: any }} options
 */
export const choirChair = ({ turned = false, ...more } = {}) => (turned ? leftward : rightward)(more)
const rightward = piece(20, 32, chair(false))
const leftward = piece(20, 32, chair(true))

/** A bench without a back, in front of what is worth looking at. */
export const bench = piece(58, 17, (b) => {
  for (const x of [6, 47]) plank(b, x, 5, 4, 12, dull)
  b.line(ink, 11, 15, 22, 6, 3)
  b.line(ink, 46, 15, 35, 6, 3)
  plank(b, 1, 1, 56, 4)
  b.d(peach, 1, 1, 56, 1)
})

/** A railing, seven squares long, one post of which has been knocked out of line. */
export const railing = piece(116, 27, (b) => {
  for (const [n, x] of [4, 30, 58, 84, 110].entries()) {
    b.line(ink, x + (n === 2 ? 3 : 0), 3, x, 26, 4)
    b.line(wood.dark, x + (n === 2 ? 3 : 0), 3, x, 26, 2)
  }
  plank(b, 1, 3, 114, 3, dull)
  plank(b, 1, 14, 57, 2, dull)
  b.line(ink, 60, 15, 113, 18, 4)
  b.line(dull.face, 60, 15, 113, 18, 2)
})

/** Where Una sleeps: a bunk in the rock behind a curtain that never quite shuts. */
export const bunk = piece(70, 54, (b) => {
  const { d } = b
  d('#17132a', 3, 4, 64, 50)
  plank(b, 1, 36, 68, 5, dull)
  for (const x of [2, 64]) plank(b, x, 1, 4, 53, dull)
  // Straw, a blanket in patches, a pillow with a dent.
  d(ink, 6, 25, 58, 11)
  d('#6f9a86', 7, 29, 56, 7)
  d('#4b776a', 7, 33, 56, 3)
  for (let n = 0; n < 5; n++) d(['#a45658', '#cfa766', '#694aa0'][n % 3], 24 + n * 8, 29, 7, 5)
  d('#d6c6d2', 8, 26, 14, 5)
  d('#a98f9e', 12, 26, 6, 1)
  plank(b, 0, 0, 70, 3, dull)
  // The curtain is drawn to the right.
  for (let n = 0; n < 22; n++) {
    const fold = Math.sin(n * 1.1)
    d(ink, 45 + n, 3, 1, 32 + R(2 * fold))
    d(fold > 0.3 ? '#a45658' : fold > -0.5 ? '#7a3a4c' : '#54304a', 45 + n, 4, 1, 30 + R(2 * fold))
  }
  d(peach, 45, 4, 22, 1)
})

/** Her desk, with a slope to write on, a mug with a pencil in it, and shelves of full lists below. */
export const desk = piece(46, 34, (b) => {
  const { d } = b
  for (const x of [4, 38]) plank(b, x, 12, 4, 22)
  plank(b, 8, 24, 30, 2, dull)
  for (let n = 0; n < 7; n++) {
    d(ink, 9 + n * 4, 17 + (n % 3), 4, 7 - (n % 3))
    d(n % 2 ? '#d6c6d2' : '#a98f9e', 10 + n * 4, 18 + (n % 3), 2, 6 - (n % 3))
  }
  plank(b, 1, 10, 44, 4)
  d(peach, 1, 10, 44, 1)
  // The list lies on it and hangs over the edge.
  d(ink, 11, 7, 19, 4)
  d('#fff3bb', 12, 8, 17, 2)
  d('#d6c6d2', 28, 10, 5, 9)
  d('#fff3bb', 28, 10, 4, 8)
  for (let y = 12; y < 17; y += 2) d('#8d86a8', 29, y, 2, 1)
  d(ink, 36, 3, 7, 8)
  d('#4fb8c9', 37, 4, 5, 6)
  d('#b6f2f5', 37, 4, 1, 6)
  b.line('#ffcc87', 39, 4, 42, -1 + 1, 1)
})

/** The stove of the cabin. Its pipe comes down from the roof and does not meet it. */
export const stove = piece(34, 30, (b) => {
  const { d } = b
  for (const x of [5, 25]) d(ink, x, 25, 4, 5)
  d(ink, 3, 5, 28, 21)
  d(iron.dark, 4, 6, 26, 19)
  d(iron.face, 4, 6, 12, 19)
  d(iron.light, 4, 6, 1, 19)
  d(ink, 1, 3, 32, 4)
  d(iron.face, 2, 4, 30, 2)
  d(iron.light, 2, 4, 30, 1)
  d(ink, 9, 11, 15, 10)
  d('#0a0b1a', 10, 12, 13, 8)
  for (let x = 12; x < 22; x += 3) d(iron.dark, x, 12, 1, 8)
  d(ink, 13, 0, 9, 4)
  d(iron.dark, 14, 0, 7, 4)
  d(iron.light, 14, 0, 1, 4)
})
export const pipe = piece(11, 48, ({ d }) => {
  d(ink, 1, 0, 9, 48)
  d(iron.dark, 2, 0, 7, 47)
  d(iron.face, 2, 0, 3, 47)
  d(iron.light, 2, 0, 1, 47)
  for (const y of [6, 41]) {
    d(ink, 0, y - 1, 11, 5)
    d(iron.face, 1, y, 9, 3)
    d(iron.light, 1, y, 9, 1)
  }
})

/** Five nails, of which one still holds a coat and one a cap. */
export const nails = piece(52, 40, (b) => {
  const { d } = b
  plank(b, 1, 2, 50, 3, dull)
  for (let n = 0; n < 5; n++) d(iron.light, 6 + n * 10, 4, 1, 3)
  // A coat with its collar up. One sleeve hangs before it.
  for (let n = 0; n < 31; n++) {
    const half = n < 3 ? 3 : n < 6 ? 2 + n : 8 + n * 0.08
    d(ink, 16 - half - 1, 6 + n, 2 * half + 2)
    d('#2f5550', 16 - half, 6 + n, 2 * half)
    d('#4b776a', 16 - half, 6 + n, half)
    if (n > 7 && n % 6 === 2) d('#ffcc87', 16, 6 + n, 1, 1)
  }
  d(ink, 19, 13, 6, 19)
  d('#3a6660', 20, 13, 4, 18)
  d('#6f9a86', 20, 13, 1, 16)
  d(ink, 20, 30, 4, 2)
  // And a cap on the last nail.
  d(ink, 40, 6, 11, 6)
  d('#9f514b', 41, 7, 8, 4)
  d('#c57351', 41, 7, 5, 1)
  d('#6d3945', 47, 10, 5, 1)
})

/** The turntable of the Points, and on it a cart that lies on its back with its wheels in the air. */
export const turntable = piece(
  112,
  40,
  (b) => {
    const { d, disk } = b
    // The table, let into the floor, seen from the side: a rim with teeth.
    d(ink, 2, 32, 108, 8)
    d(iron.dark, 3, 33, 106, 6)
    d(iron.face, 3, 33, 106, 3)
    d(iron.light, 3, 33, 106, 1)
    for (let x = 6; x < 108; x += 7) d(ink, x, 36, 3, 3)
    for (const x of [22, 78]) plank(b, x, 30, 14, 2, dull)
    // The cart. Its load has run out beside it.
    for (let n = 0; n < 17; n++) {
      const half = 27 - n * 0.5
      d(ink, 56 - half - 1, 30 - n, 2 * half + 2)
      d(n > 12 ? wood.light : wood.face, 56 - half, 30 - n, 2 * half)
      if (n % 6 === 5) d(wood.dark, 56 - half, 30 - n, 2 * half)
    }
    for (const x of [36, 55, 74]) {
      d(ink, x - 2, 14, 5, 17)
      d(iron.face, x - 1, 14, 3, 16)
      d(iron.light, x - 1, 14, 1, 16)
    }
    d(ink, 32, 11, 49, 4)
    d(iron.face, 33, 12, 47, 2)
    for (const [x, r] of [
      [88, 5],
      [95, 4],
      [101, 3],
      [82, 3],
    ]) {
      disk(ink, x, 32 - r, r + 1)
      disk(r > 3 ? '#694aa0' : '#41306e', x, 32 - r, r)
      d('#d9b8f2', x - r + 1, 32 - r - 1, 2, 1)
    }
  },
  {
    // Nobody has touched them for a long time, and they turn.
    live(it, b, w, t) {
      for (const [n, x] of [-15, 15].entries())
        wheel(b, it.x + x, it.y - 35, 8, w.reduced ? 0.4 : t * (n ? 0.9 : 2.3))
    },
  },
)

/** Half a mattress on moss, with a bolster at its western end: the bed of something fourteen squares long. */
export const bed = piece(236, 30, ({ d, rnd }) => {
  for (let x = 0; x < 236; x++) {
    const u = x / 236
    const high =
      11 + 8 * Math.sin(u * Math.PI) ** 0.4 + 2.4 * Math.sin(x * 0.13) - 7 * Math.max(0, u - 0.6)
    const top = R(30 - high)
    d(ink, x, top - 1, 1, 31 - top)
    d('#1f3a3a', x, top, 1, 30 - top)
    d('#2f5550', x, top, 1, 6)
    d('#4b776a', x, top, 1, 2 + R(rnd()))
    if (rnd() < 0.4) d('#6f9a86', x, top - 1 - R(rnd() * 2), 1, 2)
  }
  // The mattress is striped, and worn hollow by one long back.
  for (let x = 30; x < 128; x++) {
    const sag = R(3 * Math.sin(((x - 30) / 98) * Math.PI))
    d(ink, x, 6 + sag, 1, 13)
    d(x % 14 < 3 ? '#8d86a8' : '#d6c6d2', x, 7 + sag, 1, 10)
    d('#efe4e0', x, 7 + sag, 1, 1)
    d('#a98f9e', x, 14 + sag, 1, 3)
  }
  d(ink, 127, 8, 2, 10)
  for (let n = 0; n < 9; n++) d(n % 2 ? '#cfa766' : '#a45658', 128 + (n % 3) * 2, 9 + n, 4, 1)
  // The bolster.
  for (let n = 0; n < 12; n++) {
    const half = R(16 * Math.sqrt(1 - ((n - 5.5) / 7) ** 2))
    d(ink, 26 - half - 1, 7 + n, 2 * half + 3)
    d(n < 3 ? '#efe4e0' : n < 8 ? '#d6c6d2' : '#a98f9e', 26 - half, 7 + n, 2 * half + 1)
  }
})

/** Timber on both sides of a shaft, with a cross-piece every four squares. `tall` in pixels. */
export const lining = ({ tall, wide = 78, ...more }) => ({
  kind: decor({
    w: wide,
    h: tall,
    layer: -7,
    paint(b) {
      for (let y = 30; y < tall - 50; y += 62) {
        plank(b, 2, y, wide - 4, 5, dull)
        for (const side of [0, 1]) {
          const x = side ? wide - 8 : 8
          b.line(ink, x, y + 19, x + (side ? -13 : 13), y + 5, 5)
          b.line(dull.face, x, y + 19, x + (side ? -13 : 13), y + 5, 3)
        }
      }
      for (const x of [4, wide - 4]) beam(b, x, 0, tall, 6, dull)
    },
  }),
  w: wide,
  h: tall,
  free: true,
  ...more,
})
