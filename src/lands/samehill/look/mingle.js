import { drift } from '../../kit/paint/raster.js'

// Turf, living rock and the wet silver are all natural, so none of them ends along a square: for two squares
// to either side of the line one reaches into the other in tongues.
const natural = new Set([1, 4, 5])
const reach = 2
const width = 30
const deep = 60
const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`

/** How far a pixel of a square lies under the open and over it, also through the squares between. */
function depths(s, { sheet, row0, col0 }, u, y) {
  const own = (s.row - row0) * sheet.cols + s.col - col0
  const [up, down] = [
    [-1, sheet.floors],
    [1, sheet.roofs],
  ].map(([way, lines]) => {
    for (let n = 0; n < 4; n++) {
      if (!s.open(0, way * (n + 1))) continue
      const edge = s.y + way * n * 16 + (way < 0 ? 0 : 16)
      const line = lines.get(own + way * n * sheet.cols)?.[u] ?? edge
      return Math.max(0, way < 0 ? y - line : line - 1 - y)
    }
    return deep
  })
  return [up, down]
}

export function mingle(b, s, k, { land }) {
  if (!(s.flags & k.solid) || !natural.has(s.stuff)) return
  const { sheet, look, row0, col0 } = land
  const stuffAt = (dc) => sheet.stuff[(s.row - row0) * sheet.cols + s.col + dc - col0]
  for (const way of [-1, 1])
    for (let n = 1; n <= reach; n++) {
      const other = stuffAt(way * n)
      if (!s.is(way * n, 0, k.solid) || !natural.has(other)) break
      if (other === s.stuff) continue
      const { tone } = look.materials[other]
      // Seen from either side the same noise decides, so the tongues of one fit between those of the other.
      const sign = other > s.stuff ? 1 : -1
      for (let u = 0; u < 16; u++) {
        const away = (way > 0 ? 16 - u : u + 1) + (n - 1) * 16
        if (away > width) continue
        for (let v = 0; v < 16; v++) {
          const [x, y] = [s.x - 8 + u, s.y + v]
          const noise = drift(x * 0.11, y * 0.17, 23) * 0.8 + drift(x * 0.4, y * 0.5, 24) * 0.2
          if (sign * (noise - 0.5) * 2 * width < away) continue
          const [up, down] = depths(s, land, u, y)
          if (up > 0 && down > 0) b.d(css(tone(x, y, up, down, deep)), x, y, 1, 1)
        }
      }
      break
    }
}
mingle.along = 3
mingle.across = reach
