import { ink } from '../../../art/brush.js'

// Everybody in the marsh builds out of the same few things: grey boards, reeds, and what the fair has left.
export const boards = {
  deep: '#2d2c3d',
  dark: '#4a4450',
  body: '#6d6262',
  face: '#978677',
  light: '#c9b48c',
}
export const reed = ['#16262f', '#27443f', '#44634f', '#6f8a5e', '#a9b27a', '#e2d79a']
export const faded = ['#41234b', '#694459', '#9f514b', '#c57351', '#ffcc87', '#fff3bb']
export const iron = ['#1b2436', '#3a3656', '#555073', '#978677']

/** @typedef {{ dark?: string, body?: string, face?: string, light?: string, deep?: string }} Tones */

/**
 * A board that lies: light along its upper edge, a knot or two in it.
 * @param {any} b
 * @param {number} x
 * @param {number} y
 * @param {number} wide
 * @param {number} [thick]
 * @param {Tones} [tones]
 */
export function lying({ d }, x, y, wide, thick = 4, { body, face, light, dark } = boards) {
  d(ink, x - 1, y - 1, wide + 2, thick + 2)
  d(body, x, y, wide, thick)
  d(face, x, y, wide * 0.6, Math.max(1, thick - 2))
  d(light, x, y, wide, 1)
  if (thick > 3) d(dark, x + wide * 0.3, y + thick - 1, wide * 0.5, 1)
}

/**
 * One that stands: light along its left edge.
 * @param {any} b
 * @param {number} x
 * @param {number} y
 * @param {number} tall
 * @param {number} [thick]
 * @param {Tones} [tones]
 */
export function standing({ d }, x, y, tall, thick = 4, { body, face, dark } = boards) {
  d(ink, x - 1, y, thick + 2, tall)
  d(dark, x, y, thick, tall)
  d(body, x, y, Math.ceil(thick * 0.6), tall)
  d(face, x, y, 1, tall)
}

/** A round lying thing seen from the side, such as a bowl: `rows` are half widths from the top down. */
export function turned({ d }, x, y, rows, [dark, body, light]) {
  for (const [v, half] of rows.entries()) {
    d(ink, x - half - 1, y + v, 2 * half + 2, 1)
    d(dark, x - half, y + v, 2 * half, 1)
    d(body, x - half, y + v, half * 1.3, 1)
    if (v < rows.length - 1) d(light, x - half, y + v, 1, 1)
  }
  d(light, x - rows[0], y, rows[0] * 1.4, 1)
}
