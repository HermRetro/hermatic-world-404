import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What all the furniture of the burrows is drawn with. Body, lit side, rim: wood is warm, clay is warmer, tin is grey.
export const wood = ['#6d3945', '#9f514b', '#ffcc87']
export const old = ['#54303f', '#7b4442', '#c57351']
export const clay = ['#9f514b', '#c57351', '#ffcc87']
export const tin = ['#554766', '#8a7f9e', '#e8d8c8']
export const cloth = ['#7a3458', '#a04a68', '#d07a80']
export const sack = ['#8d6a5a', '#b98d6c', '#e3c08f']
export const paper = ['#c08a6a', '#e3c79f', '#fff3bb']

/** A board, a box, a post: an outline, a body with its left third in the light, and a rim along the top. */
export function slab({ d }, x, y, w, h, [body, light, rim] = wood) {
  d(ink, x, y, w, h)
  if (w < 3 || h < 3) return
  d(body, x + 1, y + 1, w - 2, h - 2)
  d(light, x + 1, y + 1, Math.max(1, Math.round((w - 2) / 3)), h - 2)
  d(rim, x + 1, y + 1, w - 2, 1)
}

/** Something round that stands: a pot, a sack, a basket. `half(v)` is how wide it is so many pixels from its top. */
export function round({ d }, x, y, h, half, [body, light, rim] = clay) {
  for (let v = 0; v < h; v++) {
    const r = Math.round(half(v))
    d(ink, x - r - 1, y - h + v, 2 * r + 2)
    if (v === 0 || v === h - 1) continue
    d(body, x - r, y - h + v, 2 * r)
    d(v === 1 ? rim : light, x - r, y - h + v, v === 1 ? 2 * r : Math.max(1, Math.round(r * 0.6)))
  }
}

/** A nail with something on it. */
export function nail({ d }, x, y) {
  d(ink, x - 1, y - 1, 3, 3)
  d('#ffcc87', x, y - 1, 1, 1)
}

/** One piece of furniture: its size, its drawing, and what decor() takes besides. */
export function piece(w, h, paint, more = {}) {
  const kind = decor({ w, h, paint, ...more })
  return (options = {}) => ({ kind, w, h, ...options })
}
