import { speck, tint } from './raster.js'

// Solid ground is a third of most pictures. It may lie in layers, and things may lie in it. Both stay only a
// little lighter than the dark around them, so that nobody takes them for a way.

/**
 * A stone in layers, wherever the light of its edges does not reach.
 * @param {any} stone one of matter.js, or any other with a `deep`
 * @param {object} [options]
 * @param {string} [options.seam] the thin line between two layers
 * @param {string} [options.bed] every third layer, in part
 * @param {number} [options.thick] how thick a layer is, in pixels
 */
export function layered(stone, { seam = '#1b2449', bed = '#161e40', thick = 37 } = {}) {
  const [dark, line, band] = [stone.deep, seam, bed].map((one) => tint(one))
  return {
    ...stone,
    tone(x, y, up, down, side) {
      const tone = stone.tone(x, y, up, down, side)
      if (tone !== dark) return tone
      const v = y + 8 * Math.sin(x * 0.0113) + 4 * Math.sin(x * 0.037 + 1) + 40 * Math.sin(x * 0.0021)
      const layer = Math.floor(v / thick)
      const at = v - layer * thick
      if (at < 1) return speck(x >> 3, layer, 41) < 0.72 ? line : dark
      return layer % 3 === 0 && at < thick * (0.54 + 0.24 * Math.sin(x * 0.02 + layer)) ? band : dark
    },
  }
}

// One place in so many squares each way, every second column of places half a step lower.
const apart = 5
// It looks so many squares each way for rock. A thing takes up to this much and half a square.
const widest = 3
// How far a thing lies beside the middle of its square.
const beside = 7

/** How many squares of rock there are around a square in every direction. */
function around(s) {
  const whole = (n) => {
    for (let d = -n; d <= n; d++)
      if (s.open(d, -n) || s.open(d, n) || s.open(-n, d) || s.open(n, d)) return false
    return true
  }
  let n = 0
  while (n < widest && whole(n + 1)) n++
  return n
}

/**
 * A pass that lays things into solid ground, as large as the rock around them allows: never at an edge and never
 * two over each other.
 * @param {object} options
 * @param {((b: any, place: { x: number, y: number, size: number, turn: number, tones: string[] }) => void)[]}
 *   options.things draw themselves around a middle, no farther than half of `size` to each side; `turn` is 0 to 1
 *   and always the same for one of them
 * @param {number} [options.often] how many of the places have something in them, 0 to 1
 * @param {string[]} [options.tones] what they are drawn with
 * @param {number[]} [options.stuff] the materials they lie in, by their numbers
 */
export function buried({ things, often = 0.7, tones = ['#1b2449', '#161d3e', '#2a3666'], stuff = [1] }) {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || !stuff.includes(s.stuff)) return
    const lower = s.col % (2 * apart) ? apart >> 1 : 0
    if (s.col % apart || (s.row + lower) % apart) return
    // Asked in the same order every time, so that one of them does not change with another.
    const [there, which, large, turn, u, v] = Array.from({ length: 6 }, () => s.chance())
    if (there >= often) return
    const room = around(s)
    if (room < 2) return
    const most = 2 * (room * 16 + 8 - beside)
    things[Math.floor(which * things.length)](b, {
      x: Math.round(s.x + (u - 0.5) * 2 * beside),
      y: Math.round(s.y + 8 + (v - 0.5) * 2 * beside),
      size: Math.round(Math.min(most, 64) * (0.55 + 0.45 * large)),
      turn,
      tones,
    })
  }
  pass.across = apart
  pass.along = apart
  return pass
}
