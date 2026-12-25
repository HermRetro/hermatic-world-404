import { drift, speck } from '../../kit/paint/raster.js'

// The rock under this valley is made of towers. Each of them hung in the air once, came down, and was covered by
// the dust of the next: a storey with its windows, half a dial, a flight of stairs, a bell. They are hardly lighter
// than the rock, and only lie where it is thick, so that nobody takes one for a room.
const R = Math.round
const [hole, face, edge, rim] = ['#262138', '#393152', '#463b5b', '#5a4c63']

// One of them at most lies in every field of so many squares.
const [wide, high] = [12, 7]

/** A wall that has lost pieces: columns of it end sooner or later, as if bitten off. */
function wall({ d }, x, y, w, h, seed) {
  for (let u = 0; u < w; u += 3) {
    const top = R(9 * Math.max(0, drift((x + u) * 0.05, seed, 71) - 0.45))
    const foot = R(16 * Math.max(0, drift((x + u) * 0.04, seed, 72) - 0.4))
    d(face, x + u, y + top, 3, h - top - foot)
    d(edge, x + u, y + top, 3, 1)
  }
}

function arch({ d }, x, y, w, h) {
  for (let u = 0; u < w; u++) {
    const c = (2 * (u + 0.5)) / w - 1
    const v = R((w / 2) * (1 - Math.sqrt(1 - c * c)))
    d(hole, x + u, y + v, 1, h - v)
    d(edge, x + u, y + v - 1)
  }
}

const things = [
  // A storey: a moulding, a row of windows, another moulding.
  (b, x, y, seed) => {
    const w = 118
    const left = x - w / 2
    wall(b, left, y - 26, w, 58, seed)
    for (let n = 0; n < 4; n++) {
      if (speck(seed, n, 73) < 0.2) continue
      arch(b, left + 12 + n * 27, y - 10, 13, 24)
      b.d(rim, left + 10 + n * 27, y + 15, 17, 1)
    }
    b.d(edge, left - 4, y - 21, 74, 3)
    b.d(rim, left - 4, y - 21, 58, 1)
  },
  // Half of a great dial, face up, with its hand.
  ({ d }, x, y) => {
    const r = 46
    const foot = y + 22
    for (let v = 0; v < r; v++) {
      const half = R(Math.sqrt(r * r - v * v))
      d(face, x - half, foot - v, 2 * half, 1)
      d(edge, x - half, foot - v, 2, 1)
      d(edge, x + half - 2, foot - v, 2, 1)
    }
    for (let n = 0; n <= 24; n++) {
      const a = Math.PI + (n * Math.PI) / 24
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const long = n % 5 === 2 ? 9 : 4
      for (let i = 0; i < long; i++)
        d(n % 5 === 2 ? rim : edge, x + R(c * (r - 5 - i)), foot + R(s * (r - 5 - i)))
    }
    for (let i = 0; i < 32; i++) d(hole, x + R(i * 0.72), foot - 1 - R(i * 0.69), 2, 2)
  },
  // Stairs that go on down for a while.
  ({ d }, x, y, seed) => {
    const way = speck(seed, 1, 74) > 0.5 ? 1 : -1
    for (let n = 0; n < 9; n++) {
      const u = x + way * (n * 13 - 56) - (way < 0 ? 13 : 0)
      const v = y - 30 + n * 7
      d(face, u, v, 13, 13)
      d(edge, u, v, 13, 1)
      d(rim, u + 1, v, 6, 1)
      d(hole, way > 0 ? u + 12 : u, v + 1, 1, 6)
    }
  },
  // A bell on its side of the world.
  ({ d }, x, y) => {
    for (let v = 0; v < 44; v++) {
      const u = v / 44
      const half = R(8 + 15 * u ** 0.6 + 12 * Math.max(0, u - 0.72) * 3.4 * u)
      d(v % 11 === 9 ? edge : face, x - half, y - 22 + v, 2 * half, 1)
      d(edge, x - half, y - 22 + v, 1, 1)
      if (v > 4 && v < 34) d(rim, x - half + 4, y - 22 + v, 1, 1)
    }
    d(edge, x - 5, y - 29, 10, 8)
    d(hole, x - 2, y - 27, 4, 4)
    d(hole, x - 26, y + 21, 52, 2)
    d(edge, x - 3, y + 21, 6, 6)
  },
]

const mod = (n, m) => ((n % m) + m) % m

export function sunken() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 1) return
    const j = Math.floor(s.row / high)
    // Every other row of fields is moved, so that nothing stands above anything.
    const col = s.col + (mod(j, 2) ? wide / 2 : 0)
    const i = Math.floor(col / wide)
    const [c, r] = [Math.floor(speck(i, j, 75) * 4) + 4, Math.floor(speck(i, j, 76) * 2) + 3]
    if (mod(col, wide) !== c || mod(s.row, high) !== r) return
    for (let dr = -4; dr <= 4; dr++) for (let dc = -5; dc <= 5; dc++) if (s.open(dc, dr)) return
    // One stays away now and then, and two beside each other are never the same.
    if (speck(i, j, 77) < 0.15) return
    things[mod(i + 2 * j + (speck(0, j, 78) > 0.5 ? 1 : 0), things.length)](
      b,
      R(s.x),
      R(s.y + 8),
      i * 31 + j,
    )
  }
  pass.across = 6
  pass.along = 4
  return pass
}
