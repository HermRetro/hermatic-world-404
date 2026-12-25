import { cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'

// What every house of the street is made of. `p` paints whole pixels, see `d`, `line` and `disk` of the brush.
const R = Math.round
export const night = '#1e1734'

const clay = { body: '#b9523c', dark: '#823a40', light: '#e98550', rim: '#ffbd7a' }
const slate = { body: '#5b4470', dark: '#41325a', light: '#7d5c86', rim: '#d9827a' }
export const tiles = { clay, slate }

/** A roof from its ridge down to its eaves, `[left, right, y]` each. */
export function roof({ d }, [a, z, top], [A, Z, low], { body, dark, light, rim }) {
  for (let y = top; y <= low; y++) {
    const u = (y - top) / (low - top)
    const from = R(a + (A - a) * u)
    const to = R(z + (Z - z) * u)
    const row = R((y - top) / 5)
    const seam = (y - top) % 5 === 4
    d(night, from - 1, y, to - from + 2)
    d(seam ? dark : body, from, y, to - from)
    // Tiles lie half over each other, and here and there one is newer.
    for (let x = from - (from % 7) + (row % 2) * 3; x < to; x += 7) {
      if (x > from && !seam) d(dark, x, y)
      const one = speck(x, (y - top - ((y - top) % 5)) / 5, 51)
      if (!seam && one > 0.72) d(light, Math.max(from, x + 1), y, Math.min(6, to - x - 1))
      if (!seam && one < 0.1) d(dark, Math.max(from, x + 1), y, Math.min(6, to - x - 1))
    }
  }
  d(night, a - 1, top - 2, z - a + 2, 2)
  d(rim, a, top - 1, z - a)
  d(night, A - 1, low, Z - A + 2, 3)
  d(light, A, low, Z - A)
}

/** A wall with a dark edge and shade under the eaves. */
export function wall({ d }, x, y, w, h, [body, dark, light]) {
  d(night, x - 1, y, w + 2, h)
  d(body, x, y, w, h)
  d(dark, x, y, w, 5)
  for (let i = 0; i < (w * h) / 60; i++) {
    const u = x + R(speck(i, x, 52) * (w - 6))
    const v = y + 6 + R(speck(i, x, 53) * (h - 8))
    d(speck(i, x, 54) > 0.5 ? dark : light, u, v, 2 + (i % 4), 1)
  }
}

/** A window with somebody at home. `lit` keeps the count of them. */
export function pane({ d }, lit, x, y, w, h, { across = h > 9, sill = true } = {}) {
  lit.push([x + 2, y + 2])
  d(night, x - 2, y - 2, w + 4, h + 4)
  d('#a4605a', x - 1, y - 1, w + 2, h + 2)
  d('#f39a4e', x, y, w, h)
  d('#ffc870', x, y, w - 1, h - R(h / 4))
  d('#ffe7a6', x + 1, y + 1, R(w / 2), R(h / 2))
  if (w > 5) d('#7b4350', x + (w >> 1), y, 1, h)
  if (across) d('#7b4350', x, y + (h >> 1), w, 1)
  if (!sill) return
  d(night, x - 3, y + h + 1, w + 6, 3)
  d('#d9827a', x - 3, y + h + 1, w + 6, 1)
}

export function chimney({ d }, x, y, w, h, smoke = 0) {
  d(night, x - 1, y, w + 2, h)
  d('#8a4a50', x, y, w, h)
  d('#ca6a55', x, y, 2, h)
  for (let v = 4; v < h; v += 4) d('#6a3746', x, y + v, w, 1)
  d(night, x - 2, y - 2, w + 4, 4)
  d('#e08a66', x - 1, y - 1, w + 2, 1)
  for (let i = 0; i < smoke; i++) {
    const wide = 2 + i * 0.16
    const u = x + w / 2 + 3 * Math.sin(i * 0.24 + x) - i * 0.16
    if (i % 6 !== 5)
      d(i < 10 ? '#b98088' : i < 20 ? '#8f6786' : '#66517c', u - wide / 2, y - 4 - i, wide, 1)
  }
}

export function door({ d }, x, y, w, h, [body, dark, light]) {
  d(night, x - 2, y - 2, w + 4, h + 2)
  d(dark, x, y, w, h)
  d(body, x + 1, y + 1, w - 2, h - 1)
  d(light, x + 1, y + 1, 1, h - 1)
  for (const v of [R(h * 0.2), R(h * 0.6)]) {
    d(dark, x + 3, y + v, w - 6, R(h * 0.26))
    d(body, x + 4, y + v + 1, w - 7, R(h * 0.26) - 1)
  }
  d('#ffcc87', x + w - 3, y + R(h * 0.55), 1, 2)
}

const digits = {
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  1: ['.#', '##', '.#', '.#', '.#'],
}
/** The number of a house on its plate. */
export function plate({ d }, x, y, number) {
  const rows = digits[number]
  d(night, x - 2, y - 2, rows[0].length + 4, 9)
  d('#35466f', x - 1, y - 1, rows[0].length + 2, 7)
  for (const [v, row] of rows.entries())
    for (const [u, one] of [...row].entries()) if (one === '#') d(cream, x + u, y + v)
}

/** A street lamp that has just been lit. */
export function lamp({ d, disk }, x, foot, tall) {
  d(night, x - 1, foot - tall, 3, tall)
  d('#7d5c86', x, foot - tall, 1, tall)
  d(night, x - 3, foot - 3, 7, 3)
  d(night, x - 2, foot - 14, 5, 2)
  const y = foot - tall - 11
  for (const [r, tone] of /** @type {[number, string][]} */ ([[8, '#e58f6c']]))
    for (let v = -r; v <= r; v += 2) {
      const half = R(Math.sqrt(r * r - v * v))
      d(tone, x - half, y + 5 + v, 2 * half + 1, 1)
    }
  d(night, x - 4, y, 9, 11)
  disk('#ffc870', x, y + 5, 3, 4)
  d(cream, x - 1, y + 3, 3, 5)
  d(night, x - 5, y - 1, 11, 2)
  d('#d9827a', x - 4, y - 1, 9, 1)
  d(night, x - 2, y - 3, 5, 2)
}
