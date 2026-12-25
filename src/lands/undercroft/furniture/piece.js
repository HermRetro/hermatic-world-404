import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { size } from '../../kit/tiles.js'

// What all furniture of this land is made of, and how it is set down.

export const ink = '#1d1229'
/** Tones from dark to light: shadow, dark side, face, light, edge. */
export const wood = ['#41234b', '#6d3945', '#9f514b', '#c57351', '#ffcc87']
/** Wood that stands far back, so nobody takes it for a step. */
export const dim = ['#2b1c36', '#3f2640', '#57344a', '#734655', '#8f5d5e']
export const iron = ['#211d38', '#3f3a5e', '#5d5680', '#857a9f', '#cfc5d2']
export const brass = ['#4b2c3a', '#8a5236', '#b9743f', '#e0a052', '#ffe29c']
export const plaster = ['#2a2544', '#423b5f', '#4a4368', '#675d85', '#8d82a6']

/**
 * A drawing over the squares from column `from` to column `to` that ends on the first solid row `floor` and is
 * `h` pixels high. `out` widens it to both sides. `paint(b, w, h)` works in its own pixels.
 *
 * @param {Record<string, any>} [options]
 */
export function piece(from, to, floor, h, paint, options = {}) {
  const { out = 0, light = null, live = null, ...more } = options
  const w = (to - from + 1) * size + 2 * out
  return at(from, floor - 1, {
    kind: decor({ w, h, paint, light, live }),
    w,
    h,
    dx: ((to - from) * size) / 2,
    free: true,
    ...more,
  })
}

/** Something that stands only today. On the old page its place was another one. */
export const today = { era: 'now' }

/**
 * A box with an outline, a light upper edge and a dark lower one.
 *
 * @param {string[]} tones
 */
export function slab(b, x, y, w, h, tones) {
  const [, low, face, light] = tones
  const { d } = b
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(face, x, y, w, h)
  d(light, x, y, w, 1)
  d(light, x, y, 1, h)
  d(low, x, y + h - 1, w, 1)
  d(low, x + w - 1, y, 1, h)
}

/** Draws things that fell over: what is said in `along, up` lies on its side, its foot to the left or right. */
export const lying =
  (b, w, foot) =>
  (c, along, up, long = 1, tall = 1) =>
    b.d(c, foot === 'left' ? up : w - up - tall, along, tall, long)
