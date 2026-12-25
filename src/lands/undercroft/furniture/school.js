import { brass, dim, ink, iron, lying, piece, slab, wood } from './piece.js'

// Number 7 on its left side. Its floor is the right wall now: whatever was screwed to it grows from there to
// the left, and what hung on hooks hangs.

// It stopped when the house fell, at four minutes past four.
function clock(b, w) {
  const d = lying(b, w, 'right')
  const box = (c, u, v, l, t) => d(c, u, v, l, t)
  box(ink, 1, 0, 26, w - 1)
  box(wood[1], 2, 0, 24, 14)
  box(wood[2], 5, 14, 18, w - 42)
  box(wood[3], 5, 14, 1, w - 42)
  box(ink, 9, 20, 10, w - 54)
  box('#1c1a38', 10, 21, 8, w - 56)
  // Weights and a pendulum, all leaning on the glass that is below them now.
  box(brass[2], 16, 26, 1, 26)
  box(brass[3], 14, 24, 4, 5)
  box(wood[2], 2, w - 28, 24, 26)
  box(wood[3], 2, w - 28, 1, 26)
  const [mu, mv] = [14, w - 15]
  for (let u = -9; u <= 9; u++)
    for (let v = -9; v <= 9; v++) {
      const r = Math.hypot(u, v)
      if (r < 9.6) box(r > 8.4 ? brass[2] : '#e9dcc6', mu + u, mv + v, 1, 1)
    }
  for (let n = 0; n < 12; n++)
    box(ink, Math.round(mu + 7 * Math.sin(n * 0.5236)), Math.round(mv + 7 * Math.cos(n * 0.5236)), 1, 1)
  for (let i = 0; i < 6; i++) box(ink, mu + i, Math.round(mv + i * 0.45 - 1), 1, 1)
  for (let i = 0; i < 4; i++) box(ink, mu + i, mv - i, 1, 1)
}

function strut({ d, line }, w, at, long) {
  line(ink, w, at + long, w - long, at, 4)
  line(iron[3], w, at + long + 1, w - long, at + 1, 1)
  d(ink, w - 4, at + long - 3, 4, 8)
}

function locker(b, w) {
  const d = lying(b, w, 'right')
  d(ink, 0, 0, 27, w)
  d(iron[1], 1, 0, 25, w - 1)
  for (const u of [2, 14]) {
    d(iron[2], u, 3, 11, w - 6)
    d(iron[3], u, 3, 1, w - 6)
    for (let v = w - 18; v < w - 8; v += 3) d(ink, u + 3, v, 5, 1)
    d(iron[4], u + 8, 26, 1, 5)
  }
  strut(b, w, 27, 12)
}

const spines = ['#694459', '#4d5a78', '#8a4a5b', '#5d5680', '#9f6a45']
function bookcase(b, w, h) {
  const d = lying(b, w, 'right')
  d(ink, 6, 0, h - 6, w)
  d(wood[1], 7, 0, h - 6, w - 1)
  for (let v = 1; v < w - 4; v += 19) {
    d('#2b1c36', 8, v + 3, h - 11, 14)
    d(wood[2], 6, v, h - 7, 3)
    d(wood[3], 6, v + 2, h - 7, 1)
  }
  d(wood[2], 6, w - 4, h - 6, 3)
  d(wood[2], h - 3, 0, 3, w - 1)
  // The books have slid to what is the bottom of each shelf now and lie on each other.
  for (let n = 0; n < 5; n++) {
    let y = h - 3
    for (let i = 0; i < 3 + ((n * 7) % 4); i++) {
      const thick = 3 + ((n * 5 + i * 3) % 3)
      const long = 11 + ((n + i * 5) % 3)
      y -= thick + 1
      const x = w - 1 - (n * 19 + 4) - long
      b.d(ink, x - 1, y - 1, long + 2, thick + 1)
      b.d(spines[(n * 3 + i) % 5], x, y, long, thick)
      b.d('#cfc5d2', x + long - 2, y, 1, thick)
    }
  }
}

function desk({ d }, w, h) {
  for (const u of [2, w - 30]) {
    slab({ d }, u, 7, 27, h - 9, wood)
    for (const v of [10, 19]) {
      slab({ d }, u + 3, v, 21, 6, ['', wood[1], wood[1], wood[2]])
      d(wood[4], u + 11, v + 2, 5, 1)
    }
  }
  d(wood[1], 29, 7, w - 58, 4)
}

const cloth = ['#4d5a78', '#694459', '#7a5f74', '#5f7478', '#8a4a5b', '#5d5680']
function coats({ d }, w) {
  for (let n = 0; n < 7; n++) {
    const x = 9 + n * 18
    d(ink, x - 1, 6, 4, 5)
    d(brass[3], x, 6, 2, 4)
    // The fifth hook is empty, and a satchel hangs from the last.
    if (n === 4) continue
    const long = n === 6 ? 13 : 20 + ((n * 5) % 7)
    for (let v = 0; v < long; v++) {
      const half = n === 6 ? 7 : v < 3 ? 2 + v : 5 + (v >> 3)
      d(ink, x + 1 - half - 1, 10 + v, 2 * half + 2)
      d(cloth[n % 6], x + 1 - half, 10 + v, 2 * half)
    }
    d(ink, x + 1, 14, 1, long - 6)
    if (n === 6) d(brass[3], x, 16, 3, 2)
  }
}

// Desk and bench of iron and wood, one row above the other up the wall.
function rows(b, w) {
  const d = lying(b, w, 'right')
  for (const u of [8, 41]) {
    d(dim[0], u, 0, 27, 2)
    d(dim[2], u + 5, 0, 3, 19)
    d(dim[2], u + 20, 0, 2, 11)
    d(dim[0], u - 1, 17, 16, 6)
    d(dim[3], u, 18, 14, 4)
    d(dim[4], u, 21, 14, 1)
    d(dim[0], u + 16, 10, 11, 5)
    d(dim[3], u + 17, 11, 9, 3)
    // An inkwell, stuck for good.
    d('#1c1a38', u + 1, 22, 3, 3)
  }
}

export const school = [
  piece(150, 151, 17, 218, rows),
  piece(146, 151, 10, 32, clock, { dy: 5 }),
  piece(148, 151, 14, 48, locker, { dy: 5 }),
  piece(146, 151, 17, 48, bookcase),
  piece(138, 143, 10, 32, desk),
  piece(126, 133, 13, 48, coats),
]
