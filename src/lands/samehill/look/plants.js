import { grass, snail } from './colours.js'

// What grows on the hill, and what lies about beside the road. The umbels have the crowns of the trees on the
// horizon, and nobody says which of the two is the larger one.
const R = Math.round
const S = Math.sin
const dark = '#11172f'

/** Dry stems with flat crowns, each `[across, height, half the width of its crown]`. */
const umbels =
  (...stems) =>
  ({ d, line }, x, y) => {
    for (const [u, high, wide] of stems) {
      const lean = R(high * 0.12)
      const top = y - high
      line(dark, x + u, y + 2, x + u + lean, top, 2)
      line(grass[2], x + u, y + 2, x + u + lean, top)
      const mid = x + u + lean
      // Every ray ends in a small tuft of its own, and all of them together make a dome.
      for (const dot of [dark, null])
        for (let n = -3; n <= 3; n++) {
          const cx = R(mid + (n / 3) * wide)
          const cy = R(top - wide * 1.15 * Math.sqrt(1.12 - (n / 3) ** 2) - 1)
          const r = 1 + R(wide * 0.13)
          if (dot) d(dot, cx - r - 1, cy - 1, 2 * r + 3, 4)
          else {
            line(grass[2], mid, top + 1, cx, cy + 1)
            d(grass[3], cx - r, cy, 2 * r + 1, 2)
            d(grass[n % 2 ? 4 : 5], cx - r + (n % 2), cy - 1, 2 * r, 1)
          }
        }
      // One pair of leaves, low down.
      d(grass[2], x + u - 5, y - R(high * 0.3), 5, 2)
      d(grass[3], x + u + 1, y - R(high * 0.42), 5, 2)
    }
  }

/** A stone that has been something else: turn within turn, leaning in the grass. */
const coil =
  (r) =>
  ({ d, disk }, x, y) => {
    const my = y - R(r * 0.72)
    disk(dark, x, my, r + 1, r + 1)
    disk('#4d6078', x, my, r, r)
    disk('#415173', x + 1, my + 2, r - 3, r - 4)
    // One groove from the edge to the middle, with a little light on its lower lip.
    const turns = 2.25 * 2 * Math.PI
    const groove = (tone, dy) => {
      for (let a = 0; a < turns; a += 0.04) {
        const at = (r - 0.5) * (1 - a / turns)
        d(tone, x + at * Math.cos(a + 0.6), my + dy + at * S(a + 0.6))
      }
    }
    groove('#7b91a0', 1)
    groove(dark, 0)
    for (let a = -2.6; a < -1; a += 0.05) d('#b3c4c0', x + r * Math.cos(a), my + r * S(a))
    for (let u = -r; u <= r; u += 3) d(grass[u % 2 ? 3 : 4], x + u, y - 2 - R(2 * Math.abs(S(u))), 1, 5)
  }

/** Pale caps, close together, each with a little less room than it wants. */
const caps =
  (...all) =>
  ({ d }, x, y) => {
    for (const [u, high, half] of all) {
      const at = x + u
      d(dark, at - 2, y - high, 4, high + 2)
      d(snail[4], at - 1, y - high, 2, high + 1)
      for (let v = 0; v <= half; v++) {
        const w = R(half * Math.sqrt(1 - (1 - v / half) ** 2 * 0.86))
        d(dark, at - w - 1, y - high - half + v, 2 * w + 2, 2)
        d(v < 2 ? snail[5] : v < half - 1 ? snail[4] : snail[2], at - w, y - high - half + v, 2 * w)
      }
    }
  }

/** A bush with more thorns than leaves. */
const thorn = ({ d, line }, x, y) => {
  for (const [u, v, U, V] of [
    [-3, 0, -20, -17],
    [2, 0, 21, -20],
    [0, 0, -5, -27],
    [-9, -7, -24, -6],
    [10, -10, 25, -9],
    [-3, -13, 11, -31],
    [-12, -10, -14, -28],
    [14, -14, 15, -28],
  ]) {
    line(dark, x + u, y + v, x + U, y + V, 3)
    line('#41234b', x + u + 1, y + v + 1, x + U + 1, y + V + 1)
    for (let n = 1; n < 6; n++) {
      const [mx, my] = [x + u + ((U - u) * n) / 5, y + v + ((V - v) * n) / 5]
      d('#8a5f68', mx + (n % 2 ? 2 : -2), my - 1, 2)
      if (n > 2) d(grass[2], mx + (n % 2 ? -4 : 2), my, 4, 3)
      if (n > 3) d(grass[4], mx + (n % 2 ? -3 : 3), my, 2)
    }
  }
}

/** Split wood, the cut ends towards the road. */
const woodpile = ({ d, disk }, x, y) => {
  for (const [v, many] of [
    [0, 3],
    [1, 2],
    [2, 1],
  ])
    for (let n = 0; n < many; n++) {
      const [cx, cy] = [x - 10 + v * 5 + n * 10, y - 4 - v * 8]
      disk(dark, cx, cy, 5)
      disk('#694459', cx, cy, 4)
      disk((n + v) % 3 ? '#8a5f68' : '#b28a80', cx, cy, 3)
      d('#694459', cx - 1, cy, 2)
      d('#d8c3b4', cx - 2, cy - 3, 3)
    }
}

const round = 80
const ring = {
  105: umbels([-9, 34, 11], [3, 52, 15]),
  114: coil(11),
  118: caps([-4, 5, 4], [3, 8, 5], [9, 3, 3]),
}
const beside = {
  11: thorn,
  14: umbels([0, 34, 12]),
  18: caps([-5, 7, 5], [4, 11, 6], [11, 4, 3]),
  62: umbels([-6, 30, 10], [5, 47, 14]),
  69: coil(12),
  74: umbels([0, 28, 11]),
  203: umbels([0, 30, 12]),
  219: woodpile,
  236: caps([-3, 4, 3], [3, 6, 4]),
}

/** What stands on this column of the land. On the ring it stands there again after every round, either way. */
export function plantAt(col) {
  if (col < 78 || col > 202) return beside[col]
  const here = 100 + ((((col - 100) % round) + round) % round)
  return ring[Math.min(here, 280 - here)]
}
