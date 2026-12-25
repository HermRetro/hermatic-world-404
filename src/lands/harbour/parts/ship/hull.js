import { ink } from '../../../../art/brush.js'
import { broken, write } from '../../../kit/text/write.js'
import { still } from '../../../kit/paint/decor.js'
import { signs } from '../../texts.js'

// The Punctual, seen from her left side. She has been mended with whatever was there: nineteen of her planks are
// of another colour. Pixels are counted from the upper left corner of her deck.
const R = Math.round
export const [long, high] = [480, 128]
// How far she reaches down at each pixel of her length. Both ends hang over, the middle is flat.
const belly = (u) => {
  const t = Math.abs((2 * (u + 0.5)) / long - 1)
  return Math.min(high, 14 + 138 * (1 - t ** 5.5) ** 0.62)
}

const cream = ['#fff3bb', '#ead9b4', '#cfc6b4', '#8d93ab']
const blue = ['#6fa9bd', '#2f7f97', '#2b5b86', '#1c3560']
const others = ['#7a3344', '#c57351', '#63a68e', '#6b7ba6', '#ed965b', '#4a5478']
const row = 9
// Where the cream ends and the blue begins, in rows of planks.
const line = 7

function planks(b) {
  for (let v = 0, n = 0; v < high; v += row, n++) {
    const tones = n < line ? cream : blue
    for (let u = 0; u < long; u++) {
      const low = Math.min(row, belly(u) - v)
      if (low <= 0) continue
      b.d(tones[n === line ? 0 : 1], u, v, 1, low)
      b.d(tones[2], u, v + low * 0.55, 1, low * 0.45)
      b.d(tones[3], u, v + low - 1, 1, 1)
    }
    // Where two planks meet, a joint and two nails.
    for (let u = 34 + ((n * 47) % 80); u < long; u += 84)
      if (belly(u) > v + row) {
        b.d(tones[3], u, v, 1, row)
        for (const x of [-4, 4]) b.d(tones[3], u + x, v + 4, 1, 1)
      }
  }
}

function mended(b) {
  for (let n = 0; n < 19; n++) {
    const v = row * (1 + ((n * 5) % 12))
    const wide = 26 + ((n * 13) % 34)
    const u = 18 + ((n * 101) % (long - 70))
    if (belly(u) < v + row || belly(u + wide) < v + row) continue
    // Her name stays free.
    if (v < 50 && u + wide > 316 && u < 440) continue
    const tone = others[n % others.length]
    b.d(ink, u - 1, v - 1, wide + 2, row + 1)
    b.d(tone, u, v, wide, row - 1)
    b.d('#fff3bb44', u, v, wide, 2)
    // The one with a blue stripe has been a rowing boat before.
    if (n === 7) b.d('#2f7f97', u, v + 3, wide, 3)
    for (const x of [2, wide - 4]) b.d('#dfe3da', u + x, v + 3, 2, 2)
  }
}

function round(b, u, v, r) {
  b.disk(ink, u, v, r + 3)
  b.disk('#c9744c', u, v, r + 2)
  b.disk('#ffcc87', u - 1, v - 1, r + 1)
  b.disk(ink, u, v, r)
  b.disk('#1c3560', u, v, r - 1)
  b.disk('#2b5b86', u - 1, v - 1, r - 3)
}
/** The round windows of the hold. One of them has light behind it. */
export const portholes = [92, 154, 216, 278]
export const lit = 216
export const eye = 50

export const outside = still(long + 8, high + 8, (b) => {
  b.ctx.translate(4, 4)
  for (let u = -1; u <= long; u++) b.d(ink, u, -2, 1, belly(Math.max(0, Math.min(long - 1, u))) + 4)
  planks(b)
  mended(b)
  // A rail along the deck, and the shadow of the round.
  b.d('#6d3945', 0, 0, long, 5)
  b.d('#c57351', 0, 0, long, 3)
  b.d('#ffcc87', 0, 0, long, 1)
  for (let u = 0; u < long; u++) {
    const low = belly(u)
    b.d('#11172f55', u, low - 12, 1, 12)
    b.d('#11172f55', u, low - 5, 1, 5)
  }
  for (const u of portholes) round(b, u, eye, 11)
  // Barnacles. Seen from near they are buttons.
  for (let n = 0; n < 45; n++) {
    const u = 40 + n * 8.6 + ((n * 7) % 5)
    const v = belly(u) - 4 - ((n * 11) % 29)
    b.disk(ink, u, v, 3)
    b.disk(n % 3 ? '#cfc6b4' : '#e17c50', u, v, 2)
    for (const x of [-1, 1]) b.d(ink, u + x, v, 1, 1)
  }
  // The light behind the third window.
  b.disk('#c57351', lit, eye, 10)
  b.disk('#ffcc87', lit - 1, eye - 1, 8)
  b.d(ink, lit - 10, eye, 21, 2)
  b.d(ink, lit, eye - 10, 2, 21)
  // The iron nose that her chain runs through.
  b.disk(ink, 26, 26, 8)
  b.disk('#6b7ba6', 26, 26, 6)
  b.disk(ink, 26, 26, 4)
  write(b, signs.belowKeel, 352, 35, { font: 'lean', color: '#7a3344' })
})

/** Her name, slid apart. Only the handheld shows it whole. */
export const named = (b, left, top, clear) =>
  write(b, broken(signs.keel), left + 330, top + 20, { font: 'bold', color: '#1c3560', clear })

/** The hold, cut open: `x` from 48 to 352, `y` from 32 to 96. */
export const inside = still(long + 8, high + 8, (b) => {
  b.ctx.translate(4, 4)
  for (let u = -1; u <= long; u++) b.d(ink, u, -2, 1, belly(Math.max(0, Math.min(long - 1, u))) + 4)
  for (let u = 0; u < long; u++) {
    b.d('#41234b', u, 0, 1, belly(u))
    b.d('#6d3945', u, 0, 1, Math.min(5, belly(u)))
  }
  for (let v = 100; v < high; v += row)
    for (let u = 0; u < long; u++) if (belly(u) > v + 2) b.d('#54304d', u, v, 1, 2)
  b.d('#6d3945', 0, 0, long, 5)
  b.d('#c57351', 0, 0, long, 3)
  b.d('#ffcc87', 0, 0, long, 1)
  // Boards behind, and the ribs they are nailed to.
  b.d('#3a2a4e', 48, 32, 304, 64)
  for (let v = 32; v < 96; v += 8) b.d(v % 16 ? '#46305a' : '#33244a', 48, v, 304, 6)
  for (let u = 60; u < 350; u += 44) {
    b.d('#241a3a', u - 1, 32, 9, 64)
    b.d('#6d3945', u, 32, 6, 64)
    b.d('#9f514b', u, 32, 2, 64)
  }
  for (const u of portholes) {
    b.disk(ink, u, eye, 13)
    b.disk('#c9744c', u, eye, 11)
    b.disk('#6fa9bd', u, eye, 9)
    b.disk('#b9d3cf', u - 2, eye - 3, 5)
  }
  b.d('#241a3a', 48, 32, 304, 3)
  b.d('#ffcc87', 48, 96, 304, 1)
  b.d('#c57351', 48, 97, 304, 3)
  // A hammock with a dent in it.
  for (let u = 0; u <= 62; u++) {
    const t = u / 62
    const y = 62 + 16 * 4 * t * (1 - t)
    b.d(ink, 270 + u, y - 1, 1, 9)
    b.d(u % 6 < 3 ? '#e17c50' : '#ead9b4', 270 + u, y, 1, 7)
  }
  b.line('#d48a59', 260, 56, 270, 63, 1)
  b.line('#d48a59', 332, 63, 344, 56, 1)
  // The captain's table: two legs, a cloth, an inkwell, his cap.
  b.d(ink, 118, 74, 60, 5)
  b.d('#c57351', 119, 75, 58, 3)
  b.d('#ffcc87', 119, 75, 58, 1)
  for (const u of [122, 170]) {
    b.d(ink, u - 1, 79, 6, 17)
    b.d('#9f514b', u, 79, 3, 17)
  }
  b.d(ink, 126, 66, 14, 8)
  b.d('#2b5b86', 127, 67, 12, 5)
  b.d('#fff3bb', 127, 71, 12, 2)
  b.d(ink, 162, 69, 5, 5)
  b.line('#ead9b4', 165, 69, 170, 58, 1)
})

/** The upper left corner of her deck. */
export const deckOf = (it) => [R(it.x - it.w / 2), R(it.y) - high]
