import { drift, speck, tint } from '../../kit/paint/raster.js'

// Whatever was built here was built for people on both sides of it: a tiled wall has its bright course at the
// foot and at the head, and the walls behind the baths are the same from below as from above.
const inks = (tones) => tones.map((one) => tint(one))

/** Small tiles in two colours, set like a chessboard, with a rim on whichever edge somebody walks on. */
export function tiled({ dark, light, glaze, joint, rim, deep, size = 8, fade = 40 }) {
  const [a, b, c, line, edge, inside] = inks([dark, light, glaze, joint, rim, deep])
  const [dim, dimmer, seam] = inks(['#34203f', '#2c1a37', '#1f1229'])
  const second = tint(glaze)
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      const near = Math.min(up, down)
      if (near < 2) return edge
      if (near < 4) return second
      if (near === 4) return line
      const [col, row] = [Math.floor(x / size), Math.floor((y - 4) / size)]
      const [u, v] = [x - col * size, y - 4 - row * size]
      const which = speck(col, row, 7)
      // Further in the light does not reach: the same tiles, hardly to be told apart.
      if (Math.min(near, across) > fade * (0.86 + 0.3 * which))
        return u === size - 1 || v === size - 1 ? seam : (col + row) % 2 ? dimmer : dim
      if (u === size - 1 || v === size - 1) return line
      if (which > 0.985) return inside
      const field = (col + row) % 2 ? a : b
      return u === 0 || v === 0 ? (field === b && which > 0.35 ? c : b) : field
    },
  }
}

/**
 * The wall behind a bath. `bands` are the rows of the shared grid, in pixels, at which a course of another
 * colour runs round; `every` is how large a tile is, `piers` how far one flat pier stands from the next.
 */
export function tileWall({ tones, joint, band, bands = [], every = 16, reach = 30, piers = 176 }) {
  const c = inks(tones)
  const [line, course] = inks([joint, band])
  return {
    tone(x, y, gap) {
      const col = Math.floor(x / every)
      const row = Math.floor((y - 4) / every)
      const [u, v] = [x - col * every, y - 4 - row * every]
      for (const at of bands) if (y >= at && y < at + 6) return (x + (y - at)) % 12 < 6 ? course : line
      const worn = drift(x * 0.02, y * 0.02, 31) * 0.8 + speck(col, row, 9) * 0.35
      const level = Math.min(1, gap / reach) * 0.75 + (worn - 0.5) * 0.7 + 0.12
      const n = Math.max(0, Math.min(c.length - 1, Math.floor(level * c.length)))
      // Flat piers that carry the ceiling, or the floor.
      const side = (((x - 56) % piers) + piers) % piers
      if (side < 18) {
        if (side === 0 || side === 17) return line
        if (side < 3) return c[Math.min(c.length - 1, n + 1)]
        return v === 0 ? line : c[Math.max(0, n - 1)]
      }
      if ((u === 0 || v === 0) && speck(col, row, 12) > 0.12) return n > 1 ? line : c[0]
      return c[n]
    },
  }
}
