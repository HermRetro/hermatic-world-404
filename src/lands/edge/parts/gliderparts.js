import { load } from '../../kit/parts/loads/load.js'

const [ink, deep, wood, light, pale] = ['#2b2b48', '#7c5a68', '#a67a78', '#c9a08f', '#ead0b4']

function paint({ d, line }) {
  // Ribs and a wheel look out at the top.
  line(ink, 4, 2, 6, -7, 3)
  line(pale, 4, 2, 6, -6)
  line(ink, 8, 2, 11, -5, 3)
  line(light, 8, 2, 11, -4)
  d(ink, 0, 0, 16, 16)
  d(wood, 1, 1, 14, 14)
  for (const y of [5, 10]) d(deep, 1, y, 14, 1)
  for (const x of [1, 12]) {
    d(light, x, 1, 3, 14)
    d(deep, x + 2, 2, 1, 12)
  }
  d(pale, 1, 1, 14, 1)
  // Ori's orange, so that nobody takes them for firewood.
  d('#c57351', 6, 6, 4, 4)
  d('#ffcc87', 6, 6, 4, 1)
}

/** A crate with parts of a glider, as heavy as she is. */
export const gliderParts = (more) =>
  load({ name: 'crate', w: 16, h: 16, paint, floats: true, solid: true, ...more })
