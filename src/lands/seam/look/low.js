import { drift, speck } from '../../kit/paint/raster.js'
import { left, top } from '../place.js'
import { shaded } from './walls.js'

// The walls below the floor of the library: iron shelves, and the inside of a book.

/** Iron shelves, for whatever is asked for once in ten years: boxes, volumes in rows, rolls. */
export const racks = () =>
  shaded(['#17142b', '#221b38', '#332743', '#46344c', '#5d4552', '#7a5a58'], 46, (x, y) => {
    const u = ((x % 96) + 96) % 96
    const v = (((y + 4) % 40) + 40) % 40
    if (u < 5) return u === 0 ? 4 : u === 4 ? 0 : v % 8 === 3 ? 0 : 3
    if (v > 34) return v === 35 ? 4 : v === 39 ? 0 : 3
    const [c, r] = [Math.floor(x / 96), Math.floor((y + 4) / 40)]
    const n = speck(c, r, 85)
    if (n > 0.72) return boxed(u - 10, v, speck(c, r, 95))
    if (n > 0.32) return bound(u - 9, v, c, r)
    if (n > 0.14) return rolled(u - 14, v)
    return drift(x * 0.05, y * 0.05, 86) > 0.62 ? 1 : 0
  })

// Cartons with a label each, some of them two high.
function boxed(u, v, n) {
  const w = ((u % 27) + 27) % 27
  const high = Math.floor(u / 27) === Math.floor(n * 3) ? 1 : 18
  if (u < 0 || u > 80 || v < high || w > 24) return 0
  const row = (v - high) % 17
  if (w === 0 || row === 0) return w === 0 && row ? 3 : 4
  if (w > 7 && w < 18 && row > 4 && row < 10) return row === 7 && w > 9 && w < 15 ? 1 : 5
  return 2
}

// Yearbooks, all of one size, with a gap where somebody is still reading.
function bound(u, v, c, r) {
  const cell = Math.floor(u / 8)
  const w = u - cell * 8
  const n = speck(cell + c * 12, r, 96)
  if (u < 0 || cell > 9 || n < 0.14) return 0
  if (v < (n > 0.9 ? 19 : 13) || w === 0) return 0
  if (v === 17 || v === 29) return 4
  return w === 1 ? 4 : n > 0.5 ? 3 : 2
}

// Maps and blinds, seen from their ends.
function rolled(u, v) {
  if (u < 0 || u > 64 || v < 9) return 0
  const far = Math.hypot((((u % 13) + 13) % 13) - 6, v < 22 ? v - 15 : v - 28)
  return far > 6 ? 0 : far > 4.6 ? 4 : far < 1.6 ? 0 : far < 3 ? 2 : 3
}

/**
 * The tunnel goes through a book. What she sees of it is a page as high as a house, with lines on it that are too
 * large to be read, and a picture somebody has cut in wood.
 */
export const leaf = () =>
  shaded(['#2a2038', '#3b2c44', '#4d3a4c', '#64504f', '#7f6a5a'], 34, (x, y) => {
    const [u, v] = [x - left - 122 * 16, y - top - 46 * 16]
    if (u > 196 && u < 390 && v < 128) return engraving(u - 293, v - 76)
    const row = Math.floor(v / 15)
    const w = v - row * 15
    const word = Math.floor(u / 9)
    const last = speck(row, 3, 98) > 0.75 && ((u % 320) + 320) % 320 > 190
    if (w > 4 && w < 10 && !last && speck(word, row, 97) > 0.2) return (u + w * 3) % 3 === 0 ? 1 : 0
    // The grain of the paper, and holes the worm has made on other days.
    const part = Math.floor(u / 210)
    const hole = Math.hypot(
      u - part * 210 - 60 - 90 * speck(part, 1, 99),
      (((v % 170) + 170) % 170) - 150,
    )
    if (hole < 13) return hole < 11 ? 0 : 4
    return drift(x * 0.04, y * 0.2, 100) > 0.6 ? 3 : 2
  })

// A whale in lines, by somebody who had only been told about whales: it has ears.
function engraving(u, v) {
  if (Math.abs(u) > 88 || v > 46 || v < -58) return Math.abs(u) < 91 && v < 49 && v > -61 ? 0 : 3
  const half = 24 * Math.sqrt(Math.max(0, 1 - ((u + 8) / 62) ** 2))
  const tail = u > 40 && u < 74 && Math.abs(v + (u - 40) * 0.7) < 3 + (u > 60 ? (u - 60) * 0.9 : 3)
  const ear = v < -14 && v > -36 + Math.abs(u + 44) * 3
  if (Math.abs(v) < half || tail || ear) {
    if (Math.hypot(u + 46, v + 4) < 3) return 0
    if (u < -30 && Math.abs(v - 8 - (u + 40) * 0.06) < 1) return 0
    if (v > 6) return v % 5 === 0 ? 1 : 4
    return (u + v * 2) % 5 === 0 ? 4 : 1
  }
  // The sea is rows of small arcs, the sky is ruled.
  if (v > 14) return Math.abs(((v + 60) % 9) - 3 * Math.abs(Math.sin(u * 0.16))) < 1 ? 1 : 3
  return v % 6 === 0 && u % 40 > 6 ? 2 : 3
}
