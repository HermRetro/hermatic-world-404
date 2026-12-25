import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What all the furniture is drawn with: evening on its left side and along its upper edges.
export const wood = ['#6d3945', '#9f514b', '#d48a59']
export const dark = ['#41234b', '#6d3945', '#9f514b']
export const pale = ['#c08a6a', '#e3b98f', '#fff3bb']
export const steel = ['#3d4668', '#6f7390', '#b9b0b8']
export const brass = ['#a5643c', '#d99a52', '#ffe08a']
export const blue = ['#28506e', '#2f7f97', '#5fb7c6']
export const red = ['#8a2f3c', '#c2453f', '#ee8a5e']
export const green = ['#2c4a45', '#4d7a56', '#8fae62']

/** A block with an edge round it, light from above and from the left.
 * @param {*} b @param {number} x @param {number} y @param {number} w @param {number} h
 * @param {string[]} tones shade, face and light */
export function block({ d }, x, y, w, h, tones) {
  const [shade, face, light] = tones
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(face, x, y, w, h)
  d(shade, x + w - Math.max(1, Math.round(w / 6)), y, Math.max(1, Math.round(w / 6)), h)
  d(shade, x, y + h - 1, w, 1)
  d(light, x, y, w, 1)
  d(light, x, y, 1, h - 1)
}

/** A board on two legs: tables, benches, shelves that stand.
 * @param {string[]} tones */
export function trestle(b, x, y, w, h, tones, thick = 4) {
  for (const u of [x + 2, x + w - 5]) block(b, u, y + thick, 3, h - thick, tones)
  block(b, x, y, w, thick, tones)
}

/** A cup, `x`, `y` its foot on the left.
 * @param {string[]} tones */
export function cup(b, x, y, tones = blue) {
  b.d(ink, x + 5, y - 5, 3, 4)
  block(b, x, y - 6, 5, 6, tones)
}

/**
 * Something that only stands there, `w` by `h` px, drawn once. `live(b, x, y, t)` paints over it whatever moves,
 * `x`, `y` its corner at the upper left. `light` is what `decor` takes.
 * @param {number} w @param {number} h @param {(b: *, w: number, h: number) => void} paint @param {*} more
 */
export const piece = (w, h, paint, more = {}) => {
  const { layer, light, live, seed, ...thing } = more
  const moves =
    live &&
    ((it, b, world, t) => live(b, Math.round(it.x - w / 2), Math.round(it.y) - h, world.reduced ? 0 : t))
  return { kind: decor({ w, h, paint, layer, light, live: moves, seed }), w, h, ...thing }
}
