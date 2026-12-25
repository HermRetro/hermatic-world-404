import { speck, tint } from '../../kit/paint/raster.js'
import { names, thing } from './things.js'

// The rock of this land is what came down before anybody looked: it lies in layers, and in the layers lie
// things. Both are only a little lighter than the dark they are in, so that nobody takes them for a way.
const tones = ['#1b2449', '#161d3e', '#2a3666']
const across = 5
const along = 5
const letters = [...'aeghnuBDEF']
const things = [...names.filter((name) => !['house', 'tower'].includes(name)), ...letters]

/** Rock with the layers it has settled in, wherever its edges do not reach. */
export function settled(stone) {
  const dark = tint(stone.deep)
  const [seam, bed] = [tint('#1b2449'), tint('#161e40')]
  return {
    ...stone,
    tone(x, y, up, down, side) {
      const tone = stone.tone(x, y, up, down, side)
      if (tone !== dark) return tone
      const v = y + 8 * Math.sin(x * 0.0113) + 4 * Math.sin(x * 0.037 + 1) + 40 * Math.sin(x * 0.0021)
      const layer = Math.floor(v / 37)
      const at = v - layer * 37
      if (at < 1) return speck(x >> 3, layer, 41) < 0.72 ? seam : dark
      return layer % 3 === 0 && at < 20 + 9 * Math.sin(x * 0.02 + layer) ? bed : dark
    },
  }
}

/** The things that lie in it: one in every few squares, never two over each other and never at an edge. */
export function buried() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || (s.stuff !== 1 && s.stuff !== 4)) return
    if (s.col % 5 || (s.row + (s.col % 10 ? 2 : 0)) % 5) return
    const [often, which, large, turned] = [s.chance(), s.chance(), s.chance(), s.chance()]
    if (often < 0.3) return
    // As large as the rock around it allows.
    let room = 1
    const free = (n) => {
      for (let d = -n; d <= n; d++)
        if (s.open(d, -n) || s.open(d, n) || s.open(-n, d) || s.open(n, d)) return false
      return true
    }
    if (s.open(0, 0) || !free(1)) return
    while (room < 3 && free(room + 1)) room++
    if (room < 2) return
    const size = room === 2 ? 22 + large * 12 : 30 + large * 34
    const name = things[Math.floor(which * things.length)]
    thing(b, name, {
      x: s.x + s.chance() * 14 - 7,
      y: s.y + 8 + s.chance() * 10 - 5,
      size,
      turn: turned,
      tones,
    })
  }
  pass.across = across
  pass.along = along
  return pass
}
