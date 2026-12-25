import { block, corner } from '../lattice.js'
import { backing } from '../../kit/paint/matter.js'
import { backOf } from '../rooms/index.js'
import { speck, tint } from '../../kit/paint/raster.js'
import { wallDots } from './pictures.js'
import { mix } from './tones.js'

// The walls inside the hill in lamplight.

const mortar = tint('#17142c')
const glassy = ['#1d5570', '#2a6d86', '#24476d', '#2f7f97', '#1c4a6b', '#35607a']
const bottles = glassy.map((one) => [tint(mix(one, '#0f1d38', 0.5)), tint(mix(one, '#6fb6bd', 0.35))])
const [plank, lip, gloom] = [tint('#2e2a45'), tint('#4c4560'), tint('#0c1730')]

// Racks from the floor to the roof, and in every hole the bottom half of a bottle nobody has asked for yet.
function racks(x, y) {
  const [col, row] = [Math.floor(x / 12), Math.floor(y / 20)]
  const [u, v] = [x - col * 12, y - row * 20]
  if (v < 2) return v ? plank : lip
  if (speck(col, row, 71) < 0.16) return gloom
  const [dark, light] = bottles[Math.floor(speck(col, row, 72) * bottles.length)]
  const top = 2 + Math.floor(speck(col, row, 73) * 5)
  const neck = v < top + 6
  if (v < top || u < (neck ? 4 : 2) || u > (neck ? 7 : 9)) return gloom
  return u === (neck ? 5 : 3) && v < 17 ? light : dark
}

// Boards along the lower half of Luz's house, black from the kiln.
const boards = ['#3a2139', '#43273f', '#4c2c45'].map((one) => tint(one))
const [seam, rail, shade] = [tint('#281731'), tint('#7a4a52'), tint('#1f1329')]
function panels(x, y) {
  const v = y - (corner[1] + 52 * 16)
  if (v < 0 || v >= 64) return 0
  if (v < 3) return v ? seam : rail
  if (v < 6) return shade
  const u = ((x % 10) + 10) % 10
  return u ? boards[Math.floor(speck(Math.floor(x / 10), 0, 74) * 3)] : seam
}

// The tiles of a picture are smaller than its dots, and at its edges they reach into each other.
function tile(dotAt, x, y) {
  const [c, r] = [Math.floor(x / 5), Math.floor(y / 5)]
  const a = c * 5 + 2 + (speck(c, r, 75) - 0.5) * 18
  const b = r * 5 + 2 + (speck(c, r, 76) - 0.5) * 18
  const own = dotAt(Math.floor((a - corner[0]) / block), Math.floor((b - corner[1]) / block))
  // Some have fallen off.
  if (!own || speck(c, r, 77) > 0.93) return 0
  if (x - c * 5 === 4 || y - r * 5 === 4) return mortar
  const n = speck(c, r, 78)
  return tint(n < 0.3 ? mix(own, '#17142c', 0.3) : n > 0.75 ? mix(own, '#ffe2b0', 0.2) : own)
}

/** All walls in light as one, with everything that is on them. `walls` are their tones by name. */
export function tiled(walls) {
  const own = Object.fromEntries(
    Object.entries(walls).map(([name, tones]) => [
      name,
      { plain: backing({ tones }), dotAt: wallDots(name) },
    ]),
  )
  return {
    tone(x, y, gap) {
      const name = backOf(Math.floor((x - corner[0]) / block), Math.floor((y - corner[1]) / block))
      const { plain, dotAt } = own[name]
      if (name === 'cellar') return gap > 9 ? racks(x, y) : plain.tone(x, y, gap)
      const front = name === 'house' ? panels(x, y) : gap > 4 && tile(dotAt, x, y)
      return front || plain.tone(x, y, gap)
    },
  }
}
