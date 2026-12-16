import { cream, ink, peach, plum, rose, violet } from '../../brush.js'
import {
  bark,
  cabin,
  copper,
  flue,
  footing,
  gold,
  lantern,
  mint,
  post,
  rail,
  roof,
  steam,
  windowPane,
} from './timber.js'
import { bee, jun, neighbor } from './neighbors.js'

const sin = Math.sin
function skep({ d, disk }, x, y, r) {
  disk(ink, x, y - 5, r + 1, r + 5)
  for (let j = 0; j < r + 9; j += 4) {
    const w = Math.round(Math.sqrt(1 - (j / (r + 9)) ** 2) * r)
    d(bark, x - w, y - 4 - j, 2 * w + 1, 4)
    d('#ae5e42', x - w, y - 4 - j, 2 * w, 3)
    d(gold, x - w, y - 4 - j, w + 4, 2)
    d(peach, x - w + 1, y - 4 - j, 3)
  }
  disk(ink, x + 2, y - 4, 4, 3)
}

export function hives(b, f, x, y, cut) {
  const { d, line, disk } = b
  const sill = y - 16
  if (f.layer === 'land') {
    for (const i of [-27, 26]) {
      post(b, x + i, sill - 45, f.ground(x + i) + 5)
      line(bark, x + i - 1, sill - 28, x + i * 0.4, sill - 45, 4)
    }
    roof(b, x, sill - 45, 35, 20, copper, 14)
    rail(b, x - 32, sill, 64)
    skep(b, x - 14, sill, 11)
    skep(b, x + 13, sill, 10)
    rail(b, x - 26, sill - 39, 54)
    for (let i = -2; i <= 2; i++) {
      const a = x + i * 9
      d(ink, a - 3, sill - 33, 7, 4)
      d(peach, a - 2, sill - 33, 5, 2)
    }
    return
  }
  if (!cut) {
    for (const i of [-5, 0, 5]) {
      disk(gold, x + i, sill - 6, 3, 4)
      disk(peach, x + i, sill - 7, 2, 2)
      d(cream, x + i - 1, sill - 8, 2)
    }
  } else {
    d(ink, x - 6, sill - 9, 12, 9)
    d(gold, x - 5, sill - 7, 10, 6)
    d(cream, x - 5, sill - 9, 10, 2)
    d(peach, x - 3, sill - 5, 6, 2)
  }
  if (f.night) return
  const early = f.hour < 12
  neighbor(b, f, bee, x + (early ? -19 : 21), early ? 1 : -1, f.hour < 16, cut)
  for (let i = 0; i < 5; i++) {
    const a = x + 29 * sin(f.t * 1.1 + i * 8),
      v = sill - 18 + 12 * sin(3 * f.t + i * 7)
    d(ink, a - 2, v - 1, 5, 4)
    d(gold, a - 1, v, 2, 2)
    d(cream, a + 1, v - 2 - sin(f.t * 27), 2, 2)
  }
}

function flame({ d, disk }, x, y, t) {
  disk('#ff924331', x, y, 5)
  d('#ff8d43', x - 1, y - 2, 3, 5)
  d(cream, x, y - 3 + sin(7 * t + x), 1, 5)
}

export function chandler(b, f, x, y, dipped) {
  const { d, line, disk } = b
  const sill = y - 9
  if (f.layer === 'land') {
    flue(b, x - 28, sill - 123, 52)
    cabin(b, f, x, sill, 44, 72)
    roof(b, x, sill - 72, 54, 67)
    windowPane(b, f, x, sill - 95, 12)
    // A candlestick finial, with a little brass saucer and a cut-glass flame.
    d(ink, x - 4, sill - 161, 9, 18)
    d(peach, x - 2, sill - 159, 5, 15)
    d(cream, x - 2, sill - 159, 2, 11)
    d(gold, x - 9, sill - 147, 19, 3)
    disk(gold, x, sill - 165, 4, 6)
    d(cream, x, sill - 171, 2, 9)
    d(ink, x - 35, sill - 60, 71, 43)
    for (const offset of [-31, 16]) {
      for (let j = 0; j < 4; j++) {
        const a = x + offset + j * 5
        line(rose, a, sill - 58, a, sill - 52)
        d(j % 2 ? peach : '#f08562', a - 1, sill - 52, 3, 13 + j * 2)
        d(cream, a - 1, sill - 52, 1, 11 + j * 2)
      }
    }
    rail(b, x - 36, sill - 60, 73)
    rail(b, x - 37, sill - 22, 75)
    for (let i = -3; i <= 3; i++) {
      const a = x + i * 10
      d(i % 2 ? '#d86955' : '#efae71', a - 5, sill - 63, 10, 7)
      disk(i % 2 ? '#b84754' : '#f8d48a', a, sill - 56, 5, 4)
    }
    disk(bark, x, sill - 21, 12, 9)
    disk(rose, x, sill - 23, 11, 7)
    disk(ink, x, sill - 26, 12, 4)
    disk(gold, x, sill - 26, 10, 2)
    d(peach, x - 7, sill - 21, 3, 3)
    return
  }
  const working = f.hour > 6 && f.hour < 16
  if (working || dipped) steam(b, x - 28, sill - 126, f.t)
  if (dipped)
    for (const offset of [-31, -25, 24, 30]) {
      const h = 7 + (Math.abs(offset) % 4)
      d(peach, x + offset, sill - 22 - h, 4, h)
      d(cream, x + offset, sill - 22 - h, 2, h)
      flame(b, x + offset + 1, sill - 25 - h, f.t)
    }
  if (f.hour < 5 || f.hour > 22) return
  const dir = f.hour < 12 ? -1 : 1
  neighbor(b, f, jun, x - dir * 15, dir, working, dipped)
}

export function vigil(b, f, x, y, lit) {
  const { d, disk } = b
  const end = -1152,
    top = y - 91,
    tip = f.ground(end) - 97
  const height = (i) => top + (tip - top) * i + 19 * sin(i * Math.PI)
  if (f.layer === 'land') {
    for (const a of [x, end]) {
      const h = a === x ? top : tip
      post(b, a, h - 5, f.ground(a) + 7)
      disk(gold, a, h - 7, 4)
      d(peach, a - 2, h - 10, 3)
    }
    for (let i = x; i <= end; i++) {
      const v = height((i - x) / (end - x))
      d(ink, i, v, 1, 3)
      d(rose, i, v, 1)
    }
    for (let i = 1; i < 8; i++) {
      const a = x + (i * (end - x)) / 8
      d(bark, a, height(i / 8), 1, 10)
      lantern(b, a, height(i / 8) + 12, false)
    }
    return
  }
  if (!lit) return
  for (let i = 1; i < 8; i++) {
    const a = x + (i * (end - x)) / 8,
      v = height(i / 8) + 12
    lantern(b, a, v, true, i % 2 ? '#ff7652' : gold)
    const u = a + 9 * sin(f.t * 2 + i),
      z = v + 11 * sin(f.t + 5 * i)
    d(cream, u - 2, z, 5, 2)
    d(mint, u - 1, z - 2 * sin(f.t * 16), 3, 3)
    d(bark, u, z, 1, 2)
  }
}

export function theater(b, f, x, y, open) {
  const { d, disk, line } = b
  const sill = y - 13
  if (f.layer === 'land') {
    footing(b, f, x, sill, 18)
    d(ink, x - 18, sill - 53, 37, 50)
    for (const a of [x - 17, x + 17]) post(b, a, sill - 56, sill)
    roof(b, x, sill - 56, 22, 19, copper, 5)
    d(plum, x - 12, sill - 52, 25, 37)
    for (let i = -2; i <= 2; i++) {
      d(violet, x + i * 5 - 1, sill - 51, 2, 33)
      d(peach, x + i * 5, sill - 18, 2, 3)
    }
    rail(b, x - 20, sill - 15, 41)
    return
  }
  if (!open) return
  const lift = Math.max(0, sin(3 * f.t)) * 10
  d('#ffc570', x - 12, sill - 52, 25, 36)
  disk(cream, x + 5, sill - 43, 6)
  disk(rose, x + 5, sill - 43, 4)
  const a = x - 3 + 3 * sin(f.t * 3),
    v = sill - 21 - lift
  line(bark, a, v, x - 2, sill - 16)
  disk(ink, a, v, 6, 4)
  disk(ink, a + 4, v - 5, 4)
  disk(ink, a - 6, v - 2, 2)
  for (const dx of [-3, 1]) line(ink, a + 3, v - 6, a + dx, v - 14, 2)
  d(cream, a + 5, v - 6)
}
