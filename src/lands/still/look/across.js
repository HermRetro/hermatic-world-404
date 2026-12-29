import { ink, R, part } from './tones.js'

// Two lit windows across the cut, one for each end of the fall. The supper here
// happens a little later than ours. When she saves their cup they save theirs.
const wall = '#715368'
const fold = '#994e52'
const edge = '#e69b66'
const deep = '#453448'
const sun = '#f9ce92'
const white = '#fff7cf'

function neighbour({ d, disk, line }, x, y, t, saved) {
  const roll = part(t, -0.55, 0)
  const fall = part(t, 0, 0.95)
  const lurch = R(4 * roll)
  // Somebody gets up as the cup goes and sits down again in reverse.
  d(deep, x - 26, y - 22, 2, 22)
  d(deep, x - 26, y - 11, 12, 2)
  d(deep, x - 16, y - 11, 2, 11)
  const u = x - 20 + lurch
  const v = y - 26 - lurch
  d(deep, u - 3, v + 3, 7, 23 + lurch)
  disk(deep, u, v, 5)
  d(deep, u - 7, v - 4, 14, 2)
  d(deep, u - 4, v - 9, 8, 6)
  d(white, u + 2, v - 1, 2, 1)
  line(deep, u, v + 7, u + 8 + lurch, y - 18 - lurch, 2)
  // The tablecloth catches the light. A low stool appears underneath
  // after the real catch, even in the instant she rewinds through it.
  d(deep, x - 14, y - 17, 22, 3)
  d(fold, x - 13, y - 15, 20, 5)
  for (const i of [-12, 4]) d(deep, x + i, y - 12, 2, 12)
  if (saved) {
    d(deep, x + 11, y - 8, 13, 3)
    for (const i of [12, 21]) d(deep, x + i, y - 6, 2, 6)
  }
  if (!saved && fall === 1) {
    const spread = R(part(t, 0.95, 1.15) * 5)
    d(fold, x + 10, y - 1, 13, 1)
    d(white, x + 13 - spread, y - 2, 3, 2)
    d(white, x + 15, y - 3, 2, 3)
    d(white, x + 18 + spread, y - 2, 2, 2)
    return
  }
  const a = x - 2 + R(11 * roll + 8 * fall)
  const c = y - 17 + R((saved ? 9 : 17) * fall ** 2)
  const tilt = R(Math.sin(Math.PI * fall) * 2)
  d(deep, a - 5, c - 6, 9, 6)
  d(deep, a + 4, c - 5 + tilt, 3, 4)
  d(white, a - 4, c - 5, 7, 4)
  d(edge, a - 4, c - 5, 7, 1)
  d(white, a + 4, c - 4 + tilt, 2, 2)
  if (fall === 0 || saved) {
    for (let i = 0; i < 4; i++) d(white, a + R(Math.sin(t * 6 + i)), c - 8 - i * 2, 2, 1)
  }
}

const kind = {
  layer: -5,
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    const { d } = b
    const { land } = it
    const t = land.kept.t - it.fall
    // Recessed into the other side of the gorge, just a little parallax.
    const shift = R(Math.max(-6, Math.min(6, (w.hero.x - x) * 0.027)))
    const u = x + shift
    // The front of a neighbouring house, with the eaves clear of the sky.
    for (let i = 0; i < 12; i++) {
      const half = 12 + 2 * i
      d(wall, u - half, y - 56 + i, 2 * half, 1)
      d(edge, u - half, y - 56 + i, 2, 1)
      d(deep, u + half - 3, y - 56 + i, 3, 1)
    }
    d(wall, u - 35, y - 44, 70, 55)
    d('#de9469', u - 35, y - 42, 2, 49)
    d(deep, u + 31, y - 42, 4, 49)
    d('#50394c', u - 37, y - 45, 74, 4)
    d('#e7b587', u - 37, y - 45, 74, 1)
    d(sun, u - 30, y - 39, 60, 39)
    d('#de9469', u - 30, y - 39, 60, 5)
    for (let i = 0; i < 38; i++) {
      const width = 2 + R(5 * (1 - i / 38) ** 4)
      d(fold, u - 30, y - 39 + i, width, 1)
      d(fold, u + 30 - width, y - 39 + i, width, 1)
    }
    neighbour(b, u, y, t, w.on(land, 'cup'))
    d(deep, u - 32, y, 64, 4)
    d(edge, u - 31, y, 62, 1)
    // The sill on this side closes the bottom of the opening.
    for (const side of [-1, 1]) {
      d(ink, x + side * (it.w / 2 - 2) - 2, y - 60, 4, 68)
      d(wall, x + side * (it.w / 2 - 2) - 1, y - 58, 2, 66)
    }
    d(ink, x - it.w / 2 - 3, y - 61, it.w + 6, 4)
    d(wall, x - it.w / 2 - 1, y - 60, it.w + 2, 2)
    d(ink, x - it.w / 2 - 4, y + 7, it.w + 8, 6)
    d('#96747a', x - it.w / 2 - 3, y + 8, it.w + 6, 2)
  },
}

export const across = (w, fall) => ({ kind, free: true, w, h: 60, dy: -8, fall })
