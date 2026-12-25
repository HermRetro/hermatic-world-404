import { speck, drift, tint } from '../../kit/paint/raster.js'

// Ground here was water once and has not quite forgotten it: rings run through it from every edge inwards,
// fainter and further apart, until it is dark. What hangs is as much ground as what lies, so roofs are lit
// like floors, and in the hills even brighter.
const inks = (tones) => tones.map((one) => tint(one))
const S = Math.sin

/**
 * @param {{ floor: string[], roof: string[], side: string[], rings: string[], deep: string, stones?: string[],
 *   depths?: number[] }} tones
 */
export function rippled({ floor, roof, side, rings, deep, stones, depths = [2, 4, 8, 14, 21, 29] }) {
  const [top, under, wall, ring] = [floor, roof, side, rings].map(inks)
  const dark = tint(deep)
  const at = (tones, d) => {
    for (let n = 0; n < tones.length; n++) if (d < depths[n]) return tones[n]
    return 0
  }
  const wave = (x) => 1.3 * S(x * 0.21) + 1.1 * S(x * 0.47 + 2) + 1.6 * S(x * 0.079)
  return {
    soft: true,
    deep,
    stones,
    tone(x, y, up, down, across) {
      const rough = 4 * speck(x, 3)
      // Tufts of light reach a little into the rock, down from a floor and up from a roof.
      const lip = at(top, up < 2 ? up : up + wave(x) + (up > 5 ? rough : 0))
      if (lip) return lip
      const hem = at(under, down < 2 ? down : down + wave(x + 40) + (down > 5 ? rough : 0))
      if (hem) return hem
      const flank = at(wall, across + 1.6 * S(y * 0.17) + 1.2 * S(y * 0.41 + x * 0.02))
      if (flank) return flank
      // Farther in than this the ground is not measured.
      const far = Math.min(up, down, across)
      if (far > 46) return dark
      const run = far + 5 * (drift(x * 0.02, y * 0.02, 5) - 0.5) + 1.5 * S(x * 0.05 + y * 0.03)
      const n = Math.floor(run / 11)
      const within = run - n * 11
      if (within < 1.2 && n > 1 && n - 2 < ring.length && drift(x * 0.045, y * 0.045 + n * 7, 8) > 0.32)
        return ring[n - 2]
      return dark
    },
  }
}
