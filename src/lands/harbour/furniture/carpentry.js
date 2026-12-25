import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'

// What all furniture of the harbour is put together from. A tone is a list: its side in the shade, its face, its edge
// in the light.
export const wood = ['#6d3945', '#9f514b', '#ed965b']
export const dark = ['#33244a', '#4a2f56', '#8a5a62']
export const pale = ['#8d93ab', '#cfc6b4', '#fff3bb']
export const iron = ['#2a3151', '#39405f', '#8794b8']
export const brass = ['#8a4a3c', '#c57351', '#ffcc87']
export const blue = ['#1c3560', '#2f7f97', '#6fa9bd']
export const silk = ['#7a3344', '#b5533f', '#f39b57']
export const hemp = ['#5a3745', '#8a5a4c', '#d48a59']

/** A plain block with its outline: lit from above and from the left.
 * @param {string[]} tone */
export function slab(b, x, y, w, h, tone) {
  const [shade, face, light] = tone
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(face, x, y, w, h)
  if (h > 4)
    b.d(shade, x, y + h - Math.max(1, Math.round(h * 0.18)), w, Math.max(1, Math.round(h * 0.18)))
  if (w > 5) b.d(shade, x + w - 1, y, 1, h)
  b.d(light, x, y, w, 1)
}

/** A table: its board, two legs and a rail. `x` is its middle. */
export function table(b, x, foot, wide, tall = 22, tone = wood) {
  const left = Math.round(x - wide / 2)
  for (const u of [4, wide - 8]) slab(b, left + u, foot - tall + 4, 3, tall - 4, tone)
  b.d(tone[0], left + 7, foot - 8, wide - 14, 2)
  slab(b, left, foot - tall, wide, 4, tone)
}

/** A chair whose back is on the side `way`. */
export function chair(b, x, foot, way = 1, tone = wood) {
  for (const u of [-6, 4]) slab(b, x + u, foot - 11, 2, 11, tone)
  slab(b, x + (way > 0 ? 4 : -6), foot - 29, 2, 18, tone)
  slab(b, x + (way > 0 ? 3 : -6), foot - 29, 3, 8, tone)
  slab(b, x - 7, foot - 13, 14, 3, tone)
}

/** A shelf on the wall with a bracket at each end. */
export function shelf(b, x, y, wide, tone = wood) {
  for (const u of [3, wide - 6]) {
    b.d(ink, x + u - 1, y + 3, 4, 7)
    b.d(tone[0], x + u, y + 3, 2, 6)
  }
  slab(b, x, y, wide, 3, tone)
}

/** A cup, its handle on the side `way`. */
export function cup(b, x, y, way = 1, tone = pale) {
  b.d(ink, x - 4, y - 7, 8, 7)
  b.d(tone[1], x - 3, y - 6, 6, 5)
  b.d(tone[2], x - 3, y - 6, 6, 1)
  b.d(ink, x + (way > 0 ? 4 : -6), y - 5, 2, 3)
}

/** A glass jar, filled with `tone` for a part of its height. */
export function jar(b, x, y, tall, full, tone = '#2f7f97') {
  b.d(ink, x - 4, y - tall, 8, tall)
  b.d('#4a6a8f', x - 3, y - tall + 2, 6, tall - 3)
  const water = Math.round((tall - 4) * full)
  b.d(tone, x - 3, y - 1 - water, 6, water)
  b.d('#b9d3cf', x - 3, y - 1 - water, 6, 1)
  b.d('#dfe3da', x - 2, y - tall + 3, 1, tall - 6)
  b.d(ink, x - 3, y - tall - 2, 6, 3)
  b.d('#d48a59', x - 2, y - tall - 1, 4, 1)
}

/** A round dial with a hand; `turn` in turns from the top. */
export function dial(b, x, y, r, turn, rim = brass, plate = '#ead9b4') {
  b.disk(ink, x, y, r + 2)
  b.disk(rim[1], x, y, r + 1)
  b.disk(rim[2], x - 1, y - 1, r)
  b.disk(plate, x, y, r - 1)
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4
    b.d('#8a5a4c', x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), 1, 1)
  }
  if (turn !== null)
    b.line(
      ink,
      x,
      y,
      x + Math.sin(turn * 2 * Math.PI) * (r - 3),
      y - Math.cos(turn * 2 * Math.PI) * (r - 3),
      1,
    )
}

/** A small iron stove; `lit` shows its fire. Its pipe goes up `pipe` pixels. */
export function stove(b, x, foot, pipe) {
  b.d(ink, x + 4, foot - 28 - pipe, 7, pipe + 3)
  b.d(iron[1], x + 5, foot - 28 - pipe, 5, pipe + 2)
  b.d(iron[2], x + 5, foot - 28 - pipe, 1, pipe + 2)
  for (let v = 14; v < pipe; v += 26) b.d(ink, x + 3, foot - 28 - v, 9, 2)
  slab(b, x - 12, foot - 27, 24, 24, iron)
  slab(b, x - 14, foot - 28, 28, 2, iron)
  b.d(ink, x - 8, foot - 20, 16, 11)
  b.d('#c5553f', x - 7, foot - 19, 14, 9)
  b.d('#ff9a51', x - 6, foot - 15, 12, 5)
  b.d('#ffdf85', x - 3, foot - 13, 7, 3)
  for (const u of [-5, 0, 5]) b.d(ink, x + u, foot - 19, 1, 9)
  for (const u of [-11, 8]) b.d(ink, x + u, foot - 3, 3, 3)
}

/** A row of books or ledgers, standing. */
export function books(b, x, y, wide, tones = ['#7a3344', '#2b5b86', '#8a5a4c', '#2f6f73', '#cfc6b4']) {
  for (let u = 0; u < wide - 2;) {
    const [w, h] = [3 + Math.floor(b.rnd() * 3), 9 + Math.floor(b.rnd() * 6)]
    const tone = tones[Math.floor(b.rnd() * tones.length)]
    b.d(ink, x + u - 1, y - h - 1, w + 2, h + 1)
    b.d(tone, x + u, y - h, w, h)
    b.d('#ead9b466', x + u, y - h, 1, h)
    b.d('#ffcc87', x + u + 1, y - h + 3, w - 2, 1)
    u += w + 1
  }
}

/** A paper with some lines on it, pinned to a wall. */
export function sheet(b, x, y, w, h, tone = '#ead9b4') {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(tone, x, y, w, h)
  for (let v = 3; v < h - 2; v += 3)
    b.d('#8a7f7e', x + 2, y + v, Math.round((w - 4) * (0.5 + 0.5 * b.rnd())), 1)
  b.d('#b5533f', x + Math.round(w / 2), y - 1, 2, 2)
}

/** Something that stands on the floor of a square: `paint(b, w, h)` in pixels of its own. */
export const stands = (col, row, w, h, paint, more = {}) => {
  const { light, live, layer = -3, seed = 71, ...rest } = more
  return at(col, row, { kind: decor({ w, h, paint, light, live, layer, seed }), w, h, ...rest })
}
/** The same for what hangs on a wall or from something else. */
export const hangs = (col, row, w, h, paint, more = {}) =>
  stands(col, row, w, h, paint, { free: true, ...more })

/** Smoke from a chimney whose mouth is at `x`, `y`: up a little, and then where the wind goes, which is east up here. */
export function smoke(b, w, t, x, y, much = 5) {
  for (let n = 0; n < much; n++) {
    const k = w.reduced ? (n + 0.5) / much : (t * 0.09 + n / much) % 1
    const size = 2 + Math.round(5 * k)
    b.d(
      k < 0.6 ? '#aebbd04d' : '#aebbd026',
      x + Math.round(46 * k * k),
      y - Math.round(26 * Math.sqrt(k)) - size,
      size + 2,
      size,
    )
  }
}
