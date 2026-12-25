import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../../art/brush.js'

// What has been waiting in the Scales for a ship: crates of three makers, two barrels, a trunk, a chair and a piano,
// all under one net.
const woods = [
  ['#6d3945', '#9f514b', '#c57351', '#ffcc87'],
  ['#5a3b52', '#7d5564', '#a5776f', '#e6b893'],
  ['#5b4a3e', '#8a6c4c', '#b8935f', '#f0d595'],
]
const wide = 144
const high = 64
// The chair stands on top of it all.
export const spare = 14

const stencils = {
  up: (b, x, y) => {
    b.d(ink, x, y, 1, 7)
    b.d(ink, x - 1, y + 1, 3, 1)
    b.d(ink, x - 2, y + 2, 5, 1)
  },
  cup: (b, x, y) => {
    b.d(ink, x - 2, y, 5, 4)
    b.d(ink, x, y + 4, 1, 3)
    b.d(ink, x - 2, y + 7, 5, 1)
  },
  fish: (b, x, y) => {
    b.d(ink, x - 3, y + 2, 6, 3)
    b.d(ink, x + 3, y + 1, 2, 5)
  },
  drop: (b, x, y) => {
    b.d(ink, x, y, 1, 2)
    b.d(ink, x - 1, y + 2, 3, 2)
    b.d(ink, x - 2, y + 4, 5, 3)
  },
}

function crate(b, x, y, w, h, wood, mark) {
  const [dark, base, lit, rim] = woods[wood]
  b.d(ink, x, y, w, h)
  b.d(dark, x + 1, y + 1, w - 2, h - 2)
  for (let u = 4; u < w - 5; u += 6) b.d(base, x + u, y + 4, 5, h - 8)
  b.d(lit, x + 1, y + 1, w - 2, 3)
  b.d(rim, x + 1, y + 1, w - 2, 1)
  b.d(lit, x + 1, y + h - 4, w - 2, 3)
  b.d(lit, x + 1, y + 1, 3, h - 2)
  b.d(base, x + w - 4, y + 1, 3, h - 2)
  for (const u of [2, w - 3]) for (const v of [2, h - 3]) b.d(ink, x + u, y + v, 1, 1)
  if (mark) stencils[mark](b, x + (w >> 1), y + (h >> 1) - 3)
}

function barrel(b, x, y) {
  for (let v = 0; v < 32; v++) {
    const half = 6 + Math.round(1.6 * Math.sin((v / 31) * Math.PI))
    b.d(ink, x + 8 - half, y + v, 2 * half, 1)
    if (v === 0 || v === 31) continue
    b.d('#7a4a3c', x + 9 - half, y + v, 2 * half - 2, 1)
    b.d('#c9744c', x + 10 - half, y + v, 4, 1)
    b.d('#6b7ba6', x + 9 - half, y + v, v % 12 === 5 || v % 12 === 6 ? 2 * half - 2 : 0, 1)
  }
}

function piano(b, x, y) {
  b.d(ink, x, y, 48, 32)
  b.d('#3b2142', x + 1, y + 1, 46, 30)
  b.d('#6a3d63', x + 1, y + 1, 46, 3)
  b.d('#a5678a', x + 1, y + 1, 46, 1)
  for (const u of [5, 27]) {
    b.d('#512e54', x + u, y + 6, 17, 8)
    b.d('#6a3d63', x + u, y + 6, 17, 1)
  }
  // The keys, two of them missing.
  b.d(ink, x + 1, y + 16, 46, 7)
  b.d('#fff3d6', x + 3, y + 17, 42, 4)
  for (let u = 6; u < 44; u += 3) b.d(ink, x + u, y + 17, 1, u % 9 ? 3 : 4)
  for (const u of [18, 33]) b.d(ink, x + u, y + 17, 2, 4)
  b.d('#6a3d63', x + 1, y + 22, 46, 2)
  b.d('#512e54', x + 8, y + 25, 32, 5)
  for (const u of [21, 25]) b.d('#ffcc87', x + u, y + 29, 3, 1)
  for (const u of [3, 42]) {
    b.d('#c9744c', x + u, y + 8, 3, 1)
    b.d('#fff3d6', x + u + 1, y + 5, 1, 3)
  }
}

// On its side, with its legs in the air.
function chair(b, x, y) {
  b.line(ink, x, y + 12, x + 12, y + 12, 3)
  b.line('#c57351', x, y + 12, x + 12, y + 12, 1)
  for (const u of [2, 11]) {
    b.line(ink, x + u, y + 12, x + u + 2, y + 1, 3)
    b.line('#c57351', x + u, y + 12, x + u + 2, y + 1, 1)
  }
}

let image
/** All of it, once drawn. Its foot is the foot of the picture. */
export function heap() {
  if (image) return image
  image = canvas(wide, high + spare)
  const b = brush(image.getContext('2d'), 5)
  const y = spare
  chair(b, 20, y + 2)
  crate(b, 16, y + 16, 32, 16, 1, 'cup')
  piano(b, 48, y)
  crate(b, 96, y + 16, 16, 16, 2, null)
  crate(b, 0, y + 32, 32, 32, 0, 'fish')
  crate(b, 32, y + 32, 24, 32, 2, 'up')
  crate(b, 56, y + 32, 32, 16, 1, null)
  crate(b, 56, y + 48, 32, 16, 0, null)
  crate(b, 88, y + 32, 40, 32, 1, 'drop')
  barrel(b, 128, y + 32)
  net(b, y)
  return image
}

// Two ropes over everything, and a knot where they cross.
function net(b, y) {
  const over = [
    [3, 63, 17, 17],
    [17, 17, 48, 1],
    [94, 1, 111, 17],
    [111, 17, 141, 63],
  ]
  for (const [x0, y0, x1, y1] of over) {
    b.line('#452b3e', x0, y + y0, x1, y + y1, 3)
    b.line('#d48a59', x0, y + y0, x1, y + y1, 1)
  }
  b.d('#452b3e', 1, y + 45, wide - 2, 3)
  b.d('#d48a59', 1, y + 46, wide - 2, 1)
  for (let u = 6; u < wide; u += 9) b.d('#ffcc87', u, y + 46, 3, 1)
}
