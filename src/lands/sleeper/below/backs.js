import { ink } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { sheet } from '../country/sheet.js'

// The pieces of the country seen from behind: canvas on laths, patched, with a sign chalked on it that says
// which one it is.
const [wide, high] = [360, 132]
const chalk = '#d9c7b4'

const signs = {
  h({ d }, x, y) {
    d(chalk, x - 26, y + 10, 52, 3)
    for (const u of [-18, 15]) d(chalk, x + u, y - 6, 3, 16)
    d(chalk, x - 22, y - 8, 44, 3)
    d(chalk, x - 22, y - 16, 44, 3)
  },
  s(b, x, y) {
    b.disk(chalk, x, y, 14, 9)
    b.disk('#5c4a5c', x, y, 12, 7)
    b.disk(chalk, x + 16, y - 4, 5)
    for (const u of [-8, 6]) b.d(chalk, x + u, y + 8, 2, 8)
  },
  w({ d }, x, y) {
    for (let v = 0; v < 30; v += 2) d(chalk, x - (v >> 1), y - 18 + v, 2 * (v >> 1) + 2, 1)
    d(chalk, x - 2, y + 12, 4, 10)
  },
  p({ d }, x, y) {
    for (const u of [-24, 0, 24]) {
      d(chalk, x + u, y - 16, 2, 34)
      d(chalk, x + u - 7, y - 11, 16, 2)
    }
  },
  a({ d, disk }, x, y) {
    for (const [u, v] of [
      [-14, -6],
      [0, 4],
      [14, -6],
    ]) {
      disk(chalk, x + u, y + v + 6, 4)
      d(chalk, x + u - 1, y + v - 3, 3, 7)
    }
  },
  t({ d }, x, y) {
    for (let n = 0; n <= 40; n++) {
      const a = (Math.PI * n) / 40
      d(chalk, Math.round(x - 20 * Math.cos(a)), Math.round(y + 2 - 20 * Math.sin(a)), 3, 3)
    }
    for (const u of [-20, 20]) d(chalk, x + u, y + 2, 3, 16)
  },
  o({ d }, x, y) {
    for (const v of [-8, 2, 12])
      for (let u = -24; u < 24; u += 2) d(chalk, x + u, y + v + Math.round(2.5 * Math.sin(u / 4)), 2, 2)
  },
  m(b, x, y) {
    b.disk(chalk, x, y, 17)
    b.disk('#5c4a5c', x + 8, y - 4, 15)
  },
  r(b, x, y) {
    for (const [u, h] of [
      [-20, 22],
      [-4, 32],
      [14, 18],
    ])
      b.d(chalk, x + u, y + 16 - h, 11, h)
  },
  c({ line }, x, y) {
    line(chalk, x - 18, y - 14, x + 18, y + 14, 4)
    line(chalk, x + 18, y - 14, x - 18, y + 14, 4)
  },
  g(b, x, y) {
    for (const u of [-18, 0, 18]) {
      b.disk(chalk, x + u, y + 4, 8)
      b.disk('#5c4a5c', x + u, y + 6, 6)
    }
  },
  f({ d }, x, y) {
    for (let u = -26; u <= 26; u += 13) d(chalk, x + u, y - 14, 3, 32)
    for (const v of [-8, 6]) d(chalk, x - 28, y + v, 60, 2)
  },
}

function lath({ d }, x, y, w, h) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d('#a85c50', x, y, w, h)
  d('#d4825f', x, y, w > h ? w : 2, w > h ? 1 : h)
}

const paint = (letter) => (b) => {
  const { d } = b
  for (let x = 0; x < wide; x += 2)
    for (let y = 0; y < high; y += 2) {
      const n = drift(x * 0.03, y * 0.05, letter.charCodeAt(0))
      d(n > 0.62 ? '#6d5668' : n < 0.3 ? '#4b3c52' : '#5c4a5c', x, y, 2, 2)
      if ((x + y) % 12 === 0) d('#4b3c52', x, y, 1, 1)
    }
  // Paint of the other side has come through where it was laid on thick.
  for (let n = 0; n < 14; n++) {
    const [x, y] = [320 * drift(n * 7.3, 1, 33), 95 * drift(n * 5.1, 2, 34)]
    b.disk(n % 2 ? '#41405e' : '#4a5a5c', x + 20, y + 20, 14, 6)
  }
  for (const [x, y, w] of [
    [38, 70, 26],
    [196, 22, 34],
  ]) {
    d('#8a6d78', x, y, w, 20)
    for (let u = 0; u < w; u += 5) for (const v of [-1, 19]) d('#e8c99a', x + u, y + v, 2, 2)
  }
  for (const x of [0, 175, 351]) lath(b, x, 0, 9, high)
  for (const y of [0, high - 9]) lath(b, 0, y, wide, 9)
  for (const x of [9, 184])
    for (let u = 0; u < 166; u++) {
      const y = Math.round(high - 14 - u * 0.62)
      d(ink, x + u, y - 1, 1, 8)
      d('#8a4650', x + u, y, 1, 6)
      d('#c57351', x + u, y, 1, 1)
    }
  signs[letter]?.(b, 292, 72)
  // Two arrows: this side up.
  for (const x of [112, 134]) {
    d(chalk, x, 38, 4, 24)
    for (let v = 0; v < 8; v++) d(chalk, x + 1 - v, 30 + v, 2 * v + 2, 1)
  }
}

const sheets = {}

/** The back of the piece she sits on, right behind her. */
export function back(b, letter, x, y) {
  sheets[letter] ??= sheet(wide, high, paint(letter), 12)
  sheets[letter].flat(b.ctx, x - 190, y - 106)
}
