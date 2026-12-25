// The small pictures in the holes of the post office, one for each land, sixteen pixels square. They are drawn
// upright; the case has fallen on its right side, so in the holes they lie with their heads to the right.
const cream = '#fff3bb'
const gold = '#e0a052'
const teal = '#4a9392'
const mint = '#99e3ca'
const rust = '#c9743c'
const leaf = '#6f9a62'

const cog = (p) => {
  for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7], [3, 3], [11, 3], [3, 11], [11, 11]]) p(gold, x, y, 2, 2) // prettier-ignore
  p(gold, 4, 4, 8, 8)
  p('#8a5236', 6, 6, 4, 4)
}
const plank = (p, x, y, step) => {
  for (let n = 0; n < 7; n++) p('#8f5d5e', x + 2 * n, y + step * n, 3, 3)
}

const pictures = {
  nailed(p) {
    plank(p, 0, 1, 2)
    plank(p, 0, 13, -2)
    for (const [x, y] of [[2, 3], [13, 3], [2, 13], [13, 13]]) p('#cfc5d2', x, y) // prettier-ignore
  },
  // A lamp with a shade.
  samehill(p) {
    p(cream, 6, 8, 4, 1)
    p(gold, 5, 2, 6, 2)
    p(gold, 4, 4, 8, 2)
    p('#ffe29c', 3, 6, 10, 2)
    p('#8a5236', 7, 9, 2, 4)
    p('#8a5236', 4, 13, 8, 2)
  },
  thumbnail(p) {
    p('#d9655a', 1, 1, 6, 6)
    p(gold, 9, 1, 6, 6)
    p(teal, 1, 9, 6, 6)
    p('#a285be', 9, 9, 6, 6)
  },
  // The arrow of a mouse, as large as a house.
  overflow(p) {
    for (let n = 0; n < 9; n++) p(cream, 4, 1 + n, 1 + n)
    p(cream, 4, 10, 3, 2)
    p(cream, 8, 10, 2, 2)
    p(cream, 9, 12, 2, 3)
  },
  burrows(p) {
    p('#c57351', 7, 0, 3, 6)
    p('#c57351', 5, 5, 3, 4)
    p('#c57351', 3, 8, 2, 5)
    p('#c57351', 9, 5, 3, 3)
    p('#c57351', 11, 8, 2, 4)
    p('#c57351', 7, 8, 2, 7)
    p('#ffcc87', 7, 0, 1, 5)
  },
  marsh(p) {
    p(leaf, 7, 3, 2, 12)
    p('#8a5236', 6, 1, 4, 7)
    p(leaf, 3, 8, 1, 7)
    p(leaf, 4, 6, 1, 3)
    p(leaf, 12, 9, 1, 6)
    p(leaf, 11, 7, 1, 3)
    p(teal, 1, 15, 14)
  },
  canopy(p) {
    for (let n = 0; n < 11; n++) {
      const half = [1, 2, 4, 5, 5, 5, 4, 4, 3, 2, 1][n]
      p(leaf, 8 - half, 1 + n, 2 * half)
    }
    p('#cfe08a', 7, 2, 1, 13)
    for (const y of [4, 7]) {
      p('#cfe08a', 5, y, 2)
      p('#cfe08a', 8, y + 1, 3)
    }
  },
  // A pine that grows downwards.
  underside(p) {
    p('#8f5d5e', 7, 0, 2, 4)
    for (let n = 0; n < 11; n++) {
      const half = [6, 5, 4, 5, 4, 3, 4, 3, 2, 1, 1][n]
      p(n % 3 ? teal : mint, 8 - half, 3 + n, 2 * half)
    }
    p('#8f5d5e', 0, 0, 16)
  },
  waterworks(p) {
    p('#cfc5d2', 4, 1, 8, 2)
    p('#857a9f', 7, 3, 2, 2)
    p('#857a9f', 1, 5, 11, 4)
    p('#857a9f', 9, 8, 4, 3)
    p('#cfc5d2', 1, 5, 11, 1)
    p(mint, 10, 12, 2, 3)
  },
  road(p) {
    for (let n = 0; n < 6; n++) p('#d9655a', 7 - n, 2 + n, 2 + 2 * n)
    p('#9f514b', 3, 8, 10, 7)
    p('#ffe29c', 5, 10, 3, 3)
    p('#41234b', 10, 10, 2, 5)
    p('#cfc5d2', 11, 1, 2, 4)
  },
  // Nothing, in a good frame.
  blank(p) {
    p(gold, 1, 1, 14, 2)
    p(gold, 1, 13, 14, 2)
    p(gold, 1, 1, 2, 14)
    p(gold, 13, 1, 2, 14)
    p('#f1e9dc', 3, 3, 10, 10)
  },
  // Half a book.
  seam(p) {
    p('#a45658', 1, 2, 9, 12)
    p('#f0e2cf', 3, 3, 6, 10)
    for (const y of [5, 7, 9]) p('#8f7f8c', 4, y, 4)
    for (let y = 2; y < 14; y += 2) p('#f0e2cf', 9, y, 2)
  },
  undercroft(p) {
    for (let n = 0; n < 5; n++) p('#a285be', 7 - n, 1 + n, 2 + 2 * n)
    p('#70558c', 3, 6, 10, 9)
    for (const [x, y] of [[4, 7], [9, 7], [4, 11]]) p('#ffe29c', x, y, 2, 2) // prettier-ignore
    p('#ffe29c', 9, 11, 2, 4)
  },
  clockwork: cog,
  harbour(p) {
    p('#cfc5d2', 6, 0, 4, 3)
    p('#1d1229', 7, 1, 2, 1)
    p('#cfc5d2', 7, 3, 2, 12)
    p('#cfc5d2', 4, 4, 8, 2)
    p('#cfc5d2', 1, 9, 2, 3)
    p('#cfc5d2', 13, 9, 2, 3)
    p('#cfc5d2', 2, 12, 5, 2)
    p('#cfc5d2', 9, 12, 5, 2)
  },
  mines(p) {
    for (let n = 0; n < 14; n++) {
      const half = [1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 1][n]
      p(mint, 7 - half, 1 + n, 2 * half)
    }
    p('#eafff6', 5, 3, 1, 9)
    for (let n = 0; n < 7; n++) p(teal, 12 - (n > 1 ? 1 : 0), 8 + n, n > 1 ? 4 : 2)
  },
  // A line, and then none.
  edge(p) {
    p(cream, 0, 7, 9, 2)
    p('#d9655a', 9, 4, 1, 8)
  },
  deadair(p) {
    p(cream, 1, 13, 2, 2)
    for (const r of [5, 9, 13])
      for (let n = 0; n <= 12; n++) {
        const a = (n / 12) * (Math.PI / 2)
        p(teal, 1 + r * Math.sin(a), 14 - r * Math.cos(a), 2, 2)
      }
  },
  // An hourglass that has lain down.
  still(p) {
    p(gold, 0, 2, 2, 12)
    p(gold, 14, 2, 2, 12)
    for (let n = 0; n < 6; n++) {
      p(mint, 2 + n, 3 + n, 1, 10 - 2 * n)
      p(mint, 13 - n, 3 + n, 1, 10 - 2 * n)
      if (n < 4) p('#ffcc87', 2 + n, 9, 1, 4 - n)
    }
  },
  unfinished(p) {
    for (let n = 1; n < 15; n += 3) {
      p(cream, n, 1, 2)
      p(cream, n, 14, 2)
      p(cream, 1, n, 1, 2)
      p(cream, 14, n, 1, 2)
    }
  },
  sleeper(p) {
    for (let n = 0; n < 32; n++) {
      const a = (n / 16) * Math.PI
      p(rust, 7 + 6 * Math.sin(a), 7 + 6 * Math.cos(a), 2, 2)
    }
    for (const [x, y, w, h] of [[7, 2, 2, 12], [2, 7, 12, 2]]) p('#8f5d5e', x, y, w, h) // prettier-ignore
    p(gold, 6, 6, 4, 4)
  },
}

/** Which land looks out of which hole, as the case hangs now: west above, the sky to the right. */
export const holes = [
  ['nailed', 'nailed', 'samehill', 'thumbnail'],
  ['overflow', 'burrows', 'marsh', 'canopy'],
  ['underside', 'waterworks', 'road', 'blank'],
  ['seam', 'undercroft', 'clockwork', 'harbour'],
  ['nailed', 'mines', 'edge', 'deadair'],
  ['nailed', 'still', 'unfinished', 'sleeper'],
]

/** Paints one with its upper left corner at `x`, `y`; `lying` with its head to the right. */
export function picture(b, name, x, y, lying) {
  const R = Math.round
  pictures[name]((color, u, v, w = 1, h = 1) => {
    ;[u, v] = [R(u), R(v)]
    if (lying) b.d(color, x + 16 - v - h, y + u, h, w)
    else b.d(color, x + u, y + v, w, h)
  })
}
