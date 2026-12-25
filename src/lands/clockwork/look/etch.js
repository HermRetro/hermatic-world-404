import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { tint } from '../../kit/paint/raster.js'

// Drawings that are made pixel by pixel, for what has to be turned: wheels and round rooms.

/** A picture of which every pixel is asked for once. `tone(x, y)` is a packed colour, 0 leaves it open. */
export function etched(w, h, tone) {
  const image = canvas(w, h)
  const ctx = image.getContext('2d')
  const data = ctx.createImageData(w, h)
  const out = new Uint32Array(data.data.buffer)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = tone(x, y)
  ctx.putImageData(data, 0, 0)
  return image
}

/** A square plate to draw on around its middle, which can then be looked at from any angle. */
export function platter(size) {
  const half = size >> 1
  const dots = new Uint32Array(size * size)
  const put = (color, x, y) => {
    const [u, v] = [x + half, y + half]
    if (u >= 0 && v >= 0 && u < size && v < size) dots[v * size + u] = color
  }
  return {
    half,
    put,
    d(color, x, y, w = 1, h = 1) {
      const c = tint(color)
      for (let v = Math.round(y); v < Math.round(y) + h; v++)
        for (let u = Math.round(x); u < Math.round(x) + w; u++) put(c, u, v)
    },
    /** Turned right by an angle. Quarters are exact, square for square. */
    turned(angle) {
      const [c, s] = [Math.cos(angle), Math.sin(angle)]
      return etched(size, size, (x, y) => {
        const [u, v] = [x - half + 0.5, y - half + 0.5]
        const i = Math.floor(u * c + v * s + half + 1e-6)
        const j = Math.floor(v * c - u * s + half + 1e-6)
        return i < 0 || j < 0 || i >= size || j >= size ? 0 : dots[j * size + i]
      })
    },
  }
}
