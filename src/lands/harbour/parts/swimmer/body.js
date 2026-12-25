import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'
import { speck } from '../../../kit/paint/raster.js'

// What swims behind the clouds and has no flag: a back as long as the Kite Field with grass on it, a tree and a house.
// It faces left and has no eye, and nobody has ever said that it needs one. Pixels are counted from the nose to the
// right and from the level of its back downwards; everything is drawn once for each size it is seen at.
const R = Math.round
export const [long, tailed] = [336, 484]
const [above, below] = [112, 150]
/** Where the house stands on it, and the window she looks out of. */
export const house = { left: 176, right: 304, high: 74 }
export const pane = { x: 262, y: -44, w: 22, h: 22 }

const tones = {
  ink: '#0e1530',
  deep: '#1c2f55',
  body: '#2f4d7a',
  lit: '#4a719b',
  rim: '#8fb4cc',
  pale: '#5f7da6',
}

/** How far below its back's level the skin lies at each pixel of its length. */
export function backAt(u) {
  if (u >= 96) return R(1.5 * Math.sin(u * 0.045))
  const t = Math.max(0, u) / 96
  return R(52 * (1 - Math.sqrt(1 - (1 - t) ** 2.2)) + 1.5 * Math.sin(96 * 0.045))
}
const under = (u) => {
  if (u < 150) return 62 + 74 * Math.sin((Math.max(0, u) / 150) ** 0.6 * (Math.PI / 2))
  return 136 - 72 * ((u - 150) / (long - 150)) ** 1.5
}

// The tail grows out of its end and rises to two broad flukes.
function tail(d) {
  for (let u = long; u < tailed; u++) {
    const k = (u - long) / (tailed - long)
    const middle = 32 + 30 * Math.sin(k * 2.2) - 44 * k * k
    const half = 32 * (1 - k) ** 0.8 + 5
    d(tones.ink, u, middle - half - 1, 1, 2 * half + 2)
    d(tones.deep, u, middle - half, 1, 2 * half)
    d(tones.body, u, middle - half, 1, half * 1.1)
    d(tones.rim, u, middle - half, 1, 1)
  }
  for (const [side, far] of [
    [-1, 62],
    [1, 40],
  ])
    for (let n = 0; n < far; n++) {
      const k = n / far
      const wide = 34 * Math.sin(Math.PI * (0.25 + 0.75 * k)) + 3
      const [u, v] = [tailed - 10 + 26 * k, 12 + side * n]
      d(tones.ink, u - 1, v, wide + 2, 1)
      d(side < 0 ? tones.body : tones.deep, u, v, wide, 1)
      d(tones.rim, u + wide - 2, v, 2, 1)
    }
}

function skin(d) {
  for (let u = 0; u < long; u++) {
    const [top, foot] = [backAt(u), under(u)]
    const tall = foot - top
    d(tones.ink, u, top - 1, 1, tall + 3)
    d(tones.deep, u, top, 1, tall)
    d(tones.body, u, top, 1, tall * (0.62 + 0.03 * Math.sin(u * 0.11)))
    d(tones.lit, u, top, 1, tall * (0.2 + 0.03 * Math.sin(u * 0.17 + 2)))
    // Its throat is pale and lies in long folds.
    if (u < 190) {
      const from = 74 + 26 * (1 - u / 190)
      for (let v = from; v < foot - 3; v += 7) {
        d(tones.pale, u, v + Math.sin(u * 0.03) * 3, 1, 4)
        d(tones.deep, u, v + 4 + Math.sin(u * 0.03) * 3, 1, 1)
      }
    }
  }
  // A mouth that is content.
  for (let u = 4; u < 104; u++) d(tones.ink, u, 72 + 9 * Math.sin((u / 104) * Math.PI) - u * 0.03, 1, 2)
  for (let n = 0; n < 5; n++) d(tones.ink, 104 + n, 70 - n * 2, 2, 3)
  // Old scars and small shells.
  for (let n = 0; n < 34; n++) {
    const u = 20 + speck(n, 1, 8) * 300
    const v = backAt(u) + 14 + speck(n, 2, 8) * 40
    d(n % 3 ? tones.lit : tones.rim, u, v, 2 + speck(n, 3, 8) * 5, 1)
  }
}

function fin(d) {
  for (let n = 0; n < 58; n++) {
    const k = n / 58
    const wide = 44 * (1 - k) ** 0.7 + 4
    const u = 128 + 46 * k * k + n * 0.5
    d(tones.ink, u - 1, 92 + n, wide + 2, 1)
    d(tones.body, u, 92 + n, wide, 1)
    d(tones.lit, u, 92 + n, wide * 0.3, 1)
    d(tones.rim, u, 92 + n, 1, 1)
  }
}

function garden(d) {
  for (let u = 84; u < long; u++) {
    const y = backAt(u)
    const n = speck(u, 4, 8)
    d('#24564f', u, y - 2, 1, 6 + n * 3)
    d('#3f8a78', u, y - 2, 1, 2)
    if (n > 0.55) d(n > 0.8 ? '#8fc3a0' : '#3f8a78', u, y - 3 - n * 4, 1, 3 + n * 2)
    if (n < 0.03) d('#ffcc87', u, y - 6, 2, 2)
  }
  // The tree leans the way the wind always comes to it.
  for (let v = 0; v < 42; v++)
    d(v % 5 ? '#6d3945' : '#41234b', 128 + (v / 42) ** 2 * 9, -v, 6 - v / 11, 1)
  for (const [u, v, r, h] of [
    [142, -56, 25, 17],
    [126, -48, 17, 12],
    [158, -48, 16, 11],
    [142, -70, 17, 11],
  ])
    for (const [tone, less, lift] of [
      [tones.ink, -1, 0],
      ['#24564f', 0, 0],
      ['#3f8a78', 4, 2],
      ['#8fc3a0', 11, 5],
    ])
      for (let y = -h; y <= h; y++) {
        const wide = Math.sqrt(Math.max(0, 1 - (y / h) ** 2)) * (r - Number(less))
        const rag = speck(R(y / 2), r, 9) * 3
        if (wide > 0 && (less !== 11 || y < 0))
          d(tone, u - wide - Number(lift) * 0.5 - rag * 0.5, v + y - Number(lift), 2 * wide + rag, 1)
      }
}

/** The room of the house, with one chair and a hook. */
function room(d) {
  const { left, right, high } = house
  const wide = right - left
  d(tones.ink, left - 1, -high - 1, wide + 2, high + 2)
  d('#4a2f56', left, -high, wide, high)
  for (let v = 0; v < high; v += 9) d('#41234b', left, -v - 1, wide, 1)
  for (let u = 12; u < wide; u += 30) d('#6d3945', left + u, -high, 4, high)
  d('#9f514b', left, -4, wide, 4)
  d('#ffcc87', left, -4, wide, 1)
  // A table for one.
  d(tones.ink, 204, -21, 34, 4)
  d('#c57351', 205, -20, 32, 2)
  for (const u of [208, 231]) d('#9f514b', u, -17, 3, 13)
  // A hook, such as a lantern hangs on.
  d(tones.ink, 238, -high, 3, 14)
  d('#a9b6cf', 239, -high, 1, 13)
  d('#a9b6cf', 237, -high + 13, 4, 1)
  d('#a9b6cf', 236, -high + 10, 1, 4)
  // The chair stands with its back to the room.
  d(tones.ink, 246, -30, 4, 27)
  d('#d48a59', 247, -29, 2, 25)
  d(tones.ink, 246, -17, 17, 4)
  d('#d48a59', 247, -16, 15, 2)
  d('#d48a59', 260, -14, 2, 10)
}

/** What is drawn on its wall: a girl on a rock with a great many flags, from very far away. */
function drawing(d) {
  d(tones.ink, 212, -58, 24, 20)
  d('#ead9b4', 213, -57, 22, 18)
  d('#5b6f95', 213, -46, 22, 7)
  for (let n = 0; n < 5; n++) d('#3a3656', 222 - n, -51 + n * 2, 4 + n * 2, 2)
  d(tones.ink, 223, -54, 2, 3)
  for (const [u, v, tone] of [
    [216, -55, '#e17c50'],
    [219, -53, '#2b5b86'],
    [227, -55, '#e17c50'],
    [230, -53, '#2b5b86'],
  ])
    d(tone, u, v, 2, 1)
}

function window(d) {
  const { x, y, w, h } = pane
  d(tones.ink, x - 3, y - 3, w + 6, h + 6)
  d('#c57351', x - 2, y - 2, w + 4, h + 4)
  d('#101a38', x, y, w, h)
}

/** Its front wall and the roof, with a gap at either end to walk in. */
function front(d) {
  const { left, right, high } = house
  for (let u = left + 20; u < right - 20; u++) d(u % 13 ? '#8a5a4c' : '#6d3945', u, -high, 1, high)
  for (let v = 8; v < high; v += 17) d('#6d3945', left + 20, -v, right - left - 40, 1)
  for (const u of [left + 18, right - 21]) {
    d(tones.ink, u, -high, 5, high)
    d('#c57351', u + 1, -high, 3, high)
  }
}
function roof(d) {
  const { left, right, high } = house
  for (let n = 0; n < 24; n++) {
    d(tones.ink, left - 13 + n * 1.6, -high - n - 1, right - left + 26 - n * 3.2, 2)
    d(
      n % 5 === 4 ? '#5b2f45' : n % 5 ? '#9f514b' : '#c57351',
      left - 12 + n * 1.6,
      -high - n,
      right - left + 24 - n * 3.2,
      1,
    )
  }
  d(tones.ink, right - 42, -high - 35, 11, 20)
  d('#8a5a4c', right - 41, -high - 34, 9, 18)
  d('#c57351', right - 41, -high - 34, 3, 18)
}

const parts = {
  whole: [tail, skin, fin, garden, room, drawing, front, window, roof],
  body: [skin, fin, garden, room, drawing, window, roof],
  front: [front, window],
}
const made = new Map()

/** One of its pictures at a size: `whole` for the distance, `body` with the room open, `front` the wall over it. */
export function picture(part, scale = 1) {
  const key = part + scale
  let image = made.get(key)
  if (image) return image
  image = canvas(Math.ceil((tailed + 70) * scale), Math.ceil((above + below) * scale))
  const b = brush(image.getContext('2d'))
  const d = (tone, u, v, w = 1, h = 1) => {
    const [x, y] = [Math.floor((u + 4) * scale), Math.floor((v + above) * scale)]
    b.d(tone, x, y, Math.max(1, Math.ceil(w * scale)), Math.max(1, Math.ceil(h * scale)))
  }
  for (const paint of parts[part]) paint(d)
  made.set(key, image)
  return image
}

/** Puts a picture so that pixel 0, 0 of the animal is at `x`, `y`. */
export const put = (ctx, part, x, y, scale = 1) =>
  ctx.drawImage(picture(part, scale), R(x) - Math.floor(4 * scale), R(y) - Math.floor(above * scale))
