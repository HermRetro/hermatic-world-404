import { across, block, corner, down } from '../lattice.js'
import { leftOf, topOf } from '../../kit/tiles.js'

const cream = '#fff3bb'

/**
 * How one sees where the light ends without telling colours apart: small corners as on a mounted photograph
 * wherever the border of the sharp blocks turns. And round a place that somebody holds open, a dotted line.
 */
export function marks(ctx, { land, ox, oy, W, H, w }) {
  const { sharp } = land.state
  ctx.fillStyle = cream
  const at = (c, r) => c >= 0 && r >= 0 && c < across && r < down && sharp[r * across + c]
  const c0 = Math.floor((ox - corner[0]) / block) - 1
  const r0 = Math.floor((oy - corner[1]) / block) - 1
  for (let r = r0; r <= r0 + H / block + 3; r++)
    for (let c = c0; c <= c0 + W / block + 3; c++) {
      if (!at(c, r)) continue
      const x = corner[0] + c * block
      const y = corner[1] + r * block
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        if (at(c + u, r) || at(c, r + v)) continue
        const [a, b] = [u < 0 ? x : x + block - 1, v < 0 ? y : y + block - 1]
        ctx.fillRect(u < 0 ? a : a - 5, b, 6, 1)
        ctx.fillRect(a, v < 0 ? b : b - 5, 1, 6)
      }
    }
  for (const squares of land.places) held(ctx, land, squares, w)
}

function held(ctx, land, squares, w) {
  const { cols } = land.sheet
  const off = w.reduced ? 0 : Math.floor(w.time * 2.5) % 2
  for (const i of squares.keys()) {
    const [x, y] = [leftOf(land.col0 + (i % cols)), topOf(land.row0 + Math.floor(i / cols))]
    if (!squares.has(i - cols)) for (let u = off; u < 16; u += 4) ctx.fillRect(x + u, y, 2, 1)
    if (!squares.has(i + cols)) for (let u = off; u < 16; u += 4) ctx.fillRect(x + u, y + 15, 2, 1)
    if (!squares.has(i - 1)) for (let v = off; v < 16; v += 4) ctx.fillRect(x, y + v, 1, 2)
    if (!squares.has(i + 1)) for (let v = off; v < 16; v += 4) ctx.fillRect(x + 15, y + v, 1, 2)
  }
}

// From dots of thirty-two through sixteen, eight and four to nothing, and back again a little slower.
const coming = [0.08, 0.16, 0.24, 0.3]
const going = [0.14, 0.27, 0.4, 0.5]

/** How coarse a block is drawn while its light has just come or gone: 1 is as it is painted. */
export function grainOf(land, x, y, time) {
  const [c, r] = [Math.floor((x - corner[0]) / block), Math.floor((y - corner[1]) / block)]
  const i = r * across + c
  const since = time - (land.state.focus.turned.get(i) ?? -9)
  const n = (land.state.sharp[i] ? coming : going).findIndex((end) => since < end)
  if (n < 0) return 1
  return land.state.sharp[i] ? 16 >> n : [4, 8, 16, 16][n]
}
export const turning = going.at(-1)
