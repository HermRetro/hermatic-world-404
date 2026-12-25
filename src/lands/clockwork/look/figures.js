import { still } from '../../kit/paint/decor.js'

// The painted figures who come out of the great clock, one for each hour. They are turned from wood, they stand on
// a round foot, and the paint is a little chipped. Nobody has been drawn for four.
const ink = '#17101c'
const [wood, warm, pale] = ['#a8744a', '#d9a273', '#f3d3a8']
const [red, orange, green, blue, gold, cream, plum] = [
  '#9f514b', '#c57351', '#2f6d63', '#35507c', '#ffcc87', '#fff3bb', '#54303d',
] // prettier-ignore

/** Body, sleeves and head around x = 0, y = 0 being the foot. `wide` is half the hem of the coat. */
function body({ d, disk }, coat, shade, { wide = 8, tall = 20, skin = pale, eyes = true } = {}) {
  d(ink, -10, -4, 21, 4)
  d(wood, -9, -4, 19, 3)
  d(warm, -9, -4, 14, 1)
  for (let v = 0; v < tall; v++) {
    const half = 4 + Math.round(((wide - 4) * v) / tall)
    const y = -4 - tall + v
    d(ink, -half - 1, y, 2 * half + 3, 1)
    d(coat, -half, y, 2 * half + 1, 1)
    d(shade, half - 2, y, 3, 1)
  }
  // Sleeves lie close to the body, with round wooden hands.
  for (const side of [-1, 1]) {
    d(ink, side * 6 - 2, -4 - tall + 3, 5, 11)
    d(side < 0 ? coat : shade, side * 6 - 1, -4 - tall + 3, 3, 9)
    d(skin, side * 6 - 1, -4 - tall + 12, 3, 2)
  }
  const y = -4 - tall - 5
  disk(ink, 0, y, 7)
  disk(skin, 0, y, 6)
  d(warm, 3, y - 3, 3, 7)
  if (!eyes) return y
  d(ink, -3, y - 1, 1, 2)
  d(ink, 2, y - 1, 1, 2)
  d(orange, -5, y + 2, 2, 1)
  d(orange, 4, y + 2, 2, 1)
  d(red, -1, y + 3, 2, 1)
  return y
}

const draw = {
  // The baker, with a loaf before him.
  1(p) {
    const y = body(p, cream, '#cbb39a')
    p.disk(ink, 0, y - 9, 8, 5)
    p.disk(cream, 0, y - 9, 7, 4)
    p.d(ink, -6, y - 6, 13, 4)
    p.d('#f3e3c0', -5, y - 5, 11, 2)
    p.disk(ink, 0, -12, 8, 4)
    p.disk('#c98446', 0, -12, 7, 3)
    for (const x of [-4, 0, 4]) p.d(gold, x, -14, 1, 3)
  },
  // The bear.
  2(p) {
    const y = body(p, '#7a4a3f', '#5c3432', { wide: 9, skin: '#8a5a45', eyes: false })
    bearHead(p, 0, y)
    p.disk('#a8744a', 0, -13, 5, 6)
  },
  // The widow.
  3(p) {
    const y = body(p, '#33283c', '#241c2c', { wide: 10 })
    p.d(ink, -8, y - 7, 17, 4)
    p.d('#33283c', -7, y - 9, 15, 4)
    for (let v = 0; v < 10; v++) p.d('#4d3f58', -7, y - 5 + v, v % 2 ? 1 : 2)
    for (let v = 0; v < 10; v++) p.d('#4d3f58', 6, y - 5 + v, v % 2 ? 2 : 1)
    p.d(cream, -1, -14, 3, 4)
  },
  // Twelve o'clock's neighbour is the postman at five.
  5(p) {
    const y = body(p, blue, '#263a5e')
    p.d(ink, -7, y - 8, 15, 5)
    p.d(blue, -6, y - 7, 13, 3)
    p.d(ink, -9, y - 4, 9, 2)
    p.d(gold, -1, y - 6, 3, 2)
    p.d(ink, -9, -18, 12, 9)
    p.d(red, -8, -17, 10, 7)
    p.d(cream, -6, -20, 7, 5)
    p.d(red, -3, -18, 1, 1)
  },
  // Two twins on one foot, back to back: they do not speak.
  6(p) {
    p.d(ink, -14, -4, 29, 4)
    p.d(wood, -13, -4, 27, 3)
    p.d(warm, -13, -4, 20, 1)
    for (const side of [-1, 1]) {
      const [coat, shade] = side < 0 ? [green, '#1f4a4a'] : [orange, red]
      for (let v = 0; v < 17; v++) {
        const half = 3 + Math.round((3 * v) / 17)
        p.d(ink, side * 7 - half - 1, -21 + v, 2 * half + 3, 1)
        p.d(coat, side * 7 - half, -21 + v, 2 * half + 1, 1)
        p.d(shade, side * 7 + half - 2, -21 + v, 2, 1)
      }
      p.disk(ink, side * 7, -26, 6)
      p.disk(pale, side * 7, -26, 5)
      p.d(ink, side * 7 + side * 3, -27, 1, 2)
      p.d(red, side * 7 + side * 3 - 1, -23, 2, 1)
      p.d(ink, side * 7 - 5, -33, 11, 4)
      p.d(coat, side * 7 - 4, -32, 9, 3)
      p.d(ink, side * 7 - 1, -36, 3, 4)
    }
  },
  // The sailor, looking out.
  7(p) {
    const y = body(p, cream, '#b9c3cc')
    p.d(blue, -5, y + 6, 11, 4)
    p.d(blue, -2, y + 10, 5, 3)
    p.d(ink, -6, y - 9, 13, 5)
    p.d(cream, -5, y - 8, 11, 3)
    p.d(blue, -6, y - 5, 13, 2)
    p.d(ink, 3, y - 3, 12, 5)
    p.d(gold, 4, y - 2, 10, 3)
    p.d(warm, 9, y - 2, 1, 3)
  },
  // The king has a cold.
  8(p) {
    const y = body(p, red, '#6d3945', { wide: 10 })
    p.d(ink, -7, y - 10, 15, 6)
    p.d(gold, -6, y - 6, 13, 2)
    for (const x of [-6, -1, 4]) p.d(gold, x, y - 9, 3, 3)
    p.d('#cf5b46', -1, y + 1, 3, 3)
    p.d(cream, -10, -5, 21, 2)
    p.d(ink, 4, y + 4, 8, 9)
    p.d(cream, 5, y + 5, 6, 7)
    p.d('#a9d3d8', 6, y + 7, 4, 1)
  },
  // The lamplighter and his pole.
  9(p) {
    const y = body(p, '#5d4336', '#432c29')
    p.d(ink, -7, y - 6, 15, 3)
    p.d(plum, -5, y - 13, 11, 8)
    p.d(ink, -5, y - 7, 11, 1)
    p.d(ink, 9, -46, 3, 43)
    p.d(warm, 10, -45, 1, 41)
    p.disk(ink, 10, -46, 3)
    p.disk(gold, 10, -46, 2)
    p.d(cream, 9, -48, 2, 2)
  },
  // The nurse.
  10(p) {
    const y = body(p, '#a9d3d8', '#68b3bf', { wide: 9 })
    p.d(cream, -4, y + 10, 9, 14)
    p.d(red, -1, y + 13, 3, 7)
    p.d(red, -3, y + 15, 7, 3)
    p.d(ink, -7, y - 7, 15, 4)
    p.d(cream, -6, y - 8, 13, 4)
    p.d(red, 0, y - 7, 1, 3)
    p.d(red, -1, y - 6, 3, 1)
  },
  // The thief carries a clock.
  11(p) {
    const y = body(p, '#38435f', '#27304a')
    for (let v = 6; v < 24; v += 4) p.d('#8a84a6', -5, y + v, 10, 1)
    p.d(ink, -6, y - 2, 13, 4)
    p.d(cream, -4, y - 1, 2, 2)
    p.d(cream, 2, y - 1, 2, 2)
    p.d(ink, -7, y - 7, 14, 4)
    p.d('#38435f', -6, y - 8, 12, 4)
    p.disk(ink, 9, -12, 6)
    p.disk(gold, 9, -12, 5)
    p.disk(cream, 9, -12, 3)
    p.d(ink, 9, -14, 1, 3)
    p.d(ink, 9, -12, 3, 1)
  },
  // The moon in evening dress.
  12(p) {
    const y = body(p, '#27304a', '#1c2440', { eyes: false }) - 3
    p.disk(ink, 0, y, 10)
    p.disk('#fff6cf', 0, y, 9)
    p.disk(gold, 3, y, 6, 8)
    p.disk('#fff6cf', 0, y, 6, 8)
    p.d(ink, -5, y - 1, 3, 1)
    p.d(ink, 1, y - 1, 3, 1)
    p.d(red, -3, y + 4, 5, 1)
    p.d(cream, -3, y + 11, 6, 7)
    p.d(ink, -1, y + 11, 3, 2)
    p.d(ink, -6, y - 12, 13, 3)
    p.d('#27304a', -4, y - 18, 9, 7)
  },
  4: (p) => girl(p),
}

/** The girl, in the only two paints that were left, and what she never takes off. */
function girl(p, phones = true) {
  const y = body(p, '#17171c', '#17171c', { wide: 6, tall: 15, skin: '#ffffff', eyes: false })
  p.d('#ffffff', -9, -4, 14, 1)
  // Hair to her chin.
  p.disk('#17171c', 0, y - 2, 7, 5)
  p.d('#17171c', -7, y - 1, 3, 7)
  p.d('#17171c', 5, y - 1, 3, 7)
  p.d('#ffffff', -4, y, 8, 5)
  p.d('#17171c', -2, y + 1, 1, 2)
  p.d('#17171c', 2, y + 1, 1, 2)
  p.d('#ffffff', -4, -12, 9, 1)
  // An edge of light, or nobody would see her in the dark.
  for (let v = -19; v < -4; v += 1) p.d('#8a84a6', -7 + Math.round((-4 - v) / 8), v, 1, 1)
  if (!phones) return
  p.d('#ffffff', -6, y - 8, 13, 1)
  p.d('#ffffff', -8, y - 6, 1, 5)
  p.d('#ffffff', 8, y - 6, 1, 5)
  p.d('#ffffff', -9, y - 2, 3, 5)
  p.d('#ffffff', 7, y - 2, 3, 5)
}

export function bearHead({ d, disk }, x, y) {
  for (const side of [-1, 1]) {
    disk(ink, x + side * 6, y - 6, 4)
    disk('#8a5a45', x + side * 6, y - 6, 3)
  }
  disk(ink, x, y, 9, 8)
  disk('#8a5a45', x, y, 8, 7)
  disk('#c99a72', x, y + 3, 4, 3)
  d(ink, x - 1, y + 1, 3, 2)
  d(ink, x - 5, y - 2, 2, 2)
  d(ink, x + 4, y - 2, 2, 2)
}

const [wide, tall] = [48, 60]
const shifted = (b, x, y) => ({
  d: (c, u, v, w = 1, h = 1) => b.d(c, x + u, y + v, w, h),
  disk: (c, u, v, r, k) => b.disk(c, x + u, y + v, r, k),
})
/** `figures[hour](ctx, x, y)`, one to twelve, her foot at `x, y`. The fourth is there only once somebody was. */
export const figures = Object.fromEntries(
  Object.entries(draw).map(([hour, one]) => [
    hour,
    still(wide, tall, (b) => one(shifted(b, wide / 2, tall))),
  ]),
)
/** How she came about: bare wood, white all over, and black on it but her ears still free. */
const only = (color) =>
  still(wide, tall, (b) => {
    girl(shifted(b, wide / 2, tall))
    b.ctx.globalCompositeOperation = 'source-in'
    b.d(color, 0, 0, wide, tall - 4)
    b.ctx.globalCompositeOperation = 'source-over'
    b.d(ink, wide / 2 - 10, tall - 4, 21, 4)
    b.d(wood, wide / 2 - 9, tall - 4, 19, 3)
  })
export const unpainted = [
  only('#c08a5c'),
  only('#f4f0ee'),
  still(wide, tall, (b) => girl(shifted(b, wide / 2, tall), false)),
]
/** The bear off duty has his head under his arm. */
export const headless = still(wide, tall, (b) => {
  const p = shifted(b, wide / 2, tall)
  body(p, '#7a4a3f', '#5c3432', { wide: 9, skin: '#8a5a45', eyes: false })
  // Where his head was there is a wooden peg.
  b.ctx.clearRect(0, 0, wide, tall - 24)
  p.d(ink, -3, -28, 7, 5)
  p.d(warm, -2, -27, 5, 4)
  p.disk('#a8744a', 0, -13, 5, 6)
  bearHead(p, 9, -13)
})
