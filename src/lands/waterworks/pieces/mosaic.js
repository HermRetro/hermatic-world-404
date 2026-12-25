import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// The mosaic along the floor of the Nave tells how the water goes: from the ring to the tub, from the tub to
// the arch, underneath back to the ring. Between the arch and the window somebody has mended it.
const stones = { ground: '#143a44', other: '#19464f', line: '#cfeadb', gold: '#d9a066', dim: '#5fb7a2' }
const [wide, high] = [736, 30]

const kind = decor({
  w: wide,
  h: high,
  layer: -5,
  paint({ d }) {
    // Everything in it is laid from stones of two pixels.
    const cell = (c, u, v) => d(c, u * 2, v * 2, 2, 2)
    const run = (c, u, v, U, V) => {
      const n = Math.max(Math.abs(U - u), Math.abs(V - v), 1)
      for (let i = 0; i <= n; i++)
        cell(c, Math.round(u + ((U - u) * i) / n), Math.round(v + ((V - v) * i) / n))
    }
    d(ink, 0, 2, wide, high - 2)
    const [cols, rows] = [wide / 2, high / 2]
    for (let v = 2; v < rows; v++)
      for (let u = 0; u < cols; u++) {
        const n = speck(u, v, 41)
        if (n > 0.02) cell(n > 0.6 ? stones.other : stones.ground, u, v)
      }
    run(stones.gold, 0, 2, cols - 1, 2)
    const arrow = (from, to, v) => {
      const way = Math.sign(to - from)
      run(stones.dim, from, v, to, v)
      for (const n of [1, 2]) for (const side of [-1, 1]) cell(stones.dim, to - way * n, v + side * n)
    }
    const c = stones.line
    const [ring, tub, arch, window] = [28, 116, 204, 316]
    // Ring.
    for (let a = 0; a < 40; a++)
      cell(c, Math.round(ring + 5 * Math.cos(a * 0.157)), Math.round(8 + 4 * Math.sin(a * 0.157)))
    // Tub, on two feet.
    run(c, tub - 7, 5, tub - 6, 9)
    run(c, tub + 7, 5, tub + 6, 9)
    run(c, tub - 6, 10, tub + 6, 10)
    for (const u of [-4, 4]) cell(c, tub + u, 11)
    run(stones.gold, tub - 5, 7, tub + 5, 7)
    // Arch.
    for (const u of [-6, 6]) run(c, arch + u, 7, arch + u, 11)
    for (const [u, v] of [[5, 6], [4, 5], [3, 4], [2, 4], [1, 4], [0, 4]]) for (const side of [-1, 1]) cell(c, arch + side * u, v) // prettier-ignore
    // Window.
    for (const v of [4, 8, 12]) run(c, window - 6, v, window + 6, v)
    for (const u of [-6, 0, 6]) run(c, window + u, 4, window + u, 12)
    arrow(ring + 14, tub - 16, 7)
    arrow(tub + 16, arch - 15, 7)
    run(stones.dim, arch, 13, ring, 13)
    arrow(ring + 6, ring, 13)
    // The mended place: newer stones, and an arrow's two ends still show on both sides of a long tail.
    const [from, to] = [arch + 20, window - 18]
    run(stones.dim, arch + 11, 8, from, 8)
    run(stones.dim, to, 8, window - 11, 8)
    for (let v = 3; v < rows - 1; v++) for (let u = from; u <= to; u++) cell('#2f6167', u, v)
    for (let u = 0; u <= to - from - 8; u++) {
      const v = 8 + 2.4 * Math.sin(u * 0.13)
      const thick = u < 9 ? 3 : u < 46 ? 2 : u < 56 ? 1 : 0
      for (let k = -thick; k <= thick; k++) cell('#0c1c33', from + 4 + u, Math.round(v + k))
      if (thick > 1 && u % 5 === 2) cell('#c57351', from + 4 + u, Math.round(v + thick))
    }
    cell('#ffcc87', from + 6, 8)
    for (const v of [4, 12]) cell('#c57351', from + 10, v)
  },
})
/** Lies in the face of the floor. Its square is the lowest left one. */
export const mosaic = (more = {}) => ({
  kind,
  w: wide,
  h: high,
  dx: wide / 2 - 8,
  free: true,
  ...more,
})
