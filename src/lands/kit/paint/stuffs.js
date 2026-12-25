import { drift } from './raster.js'

// What the numbers in a map look like, and where a pattern takes its place from.

/**
 * All materials of a land in one list, and which of them a square is painted with. A room may name its own for
 * the same signs, `room.materials` over `look.materials`: those get numbers of their own behind the others.
 */
export function stuffs({ look, def }) {
  const list = []
  for (const [n, one] of Object.entries(look.materials ?? {})) list[n] = one
  const own = new Map()
  const rooms = look.stuffs ?? (def?.rooms ?? []).map(({ materials }) => materials)
  for (const [n, materials] of rooms.entries()) {
    if (!materials) continue
    const numbers = Object.entries(materials).map(([stuff, one]) => {
      if (!list.includes(one)) list[Math.max(10, list.length)] = one
      return [stuff, list.indexOf(one)]
    })
    own.set(n, Object.fromEntries(numbers))
  }
  const numberOf = (room, stuff) => own.get(room)?.[stuff] ?? stuff
  return {
    list,
    /** The number of a square of kind `stuff` in a room, for `list`. */
    numberOf: own.size ? numberOf : (_, stuff) => stuff,
    /** The same as a material. One that is missing looks like 1. */
    of: (room, stuff) => list[numberOf(room, stuff)] ?? list[1],
  }
}

// So many pixels before the end of a period what lies before its beginning comes in, patch by patch, so that no
// pattern is cut off along an upright line.
const border = 112

/**
 * Rock, dust and mushrooms take their looks from where they are. `look.repeats: 1280` makes them the same again
 * every so many pixels, for a land where one place is meant to look like another: a whole number of rooms. This
 * is the x a pattern has to be asked with.
 */
export function placing({ look: { repeats }, left }) {
  if (!repeats) return (x, _y) => x
  return (x, y) => {
    const u = (((x - left) % repeats) + repeats) % repeats
    const p = (u - repeats + border) / border
    return left + (p > 0 && 0.9 * drift(u * 0.06, y * 0.06, 91) < p ? u - repeats : u)
  }
}
