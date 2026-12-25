import land from '../../src/lands/thumbnail/index.js'
import { life } from '../../src/lands/thumbnail/life.js'
import { corner } from '../../src/lands/thumbnail/lattice.js'
import { lit, mapUnder } from '../../src/lands/thumbnail/parts/focus.js'
import { wayDown } from '../../src/lands/thumbnail/parts/stubborn-block.js'
import { fine } from '../../src/lands/thumbnail/rooms/index.js'
import { lists } from '../../src/lands/lists.js'
import { createWorld } from '../../src/lands/kit/world.js'
import { outdoors } from '../../src/lands/road/ground.js'

// The hill as it is under certain lights, standing still, so that explore.mjs can walk about in it. What
// light does while it comes and goes is tried with real keys instead.

const spot = (col, row, up = 0) => ({ x: corner[0] + col * 16 + 8, y: corner[1] + row * 16 - up })

/** All lights of the land as somebody finds them who has never been here. */
function found() {
  const w = Object.assign(createWorld(outdoors()), lists())
  w.restore([])
  const raised = w.raise(land)
  return raised.things.flatMap((it) => {
    const light = it.kind.light && !it.cover && it.kind.light(it, w)
    return light ? [{ name: it.name.split('/').at(-1), ...light }] : []
  })
}

/**
 * - `out` names of lamps that are off or have been carried away
 * - `lamps` names and radii of more lamps, `[col, floor, radius]`
 * - `lanterns` where lanterns stand, `[col, floor]`
 * - `held` squares that stay open, or solid, because something is in their place: `[col, row, sign]`
 *
 * @param {{ out?: string[], lamps?: number[][], lanterns?: number[][], held?: any[][], shift?: number }} options
 */
export function hill({ out = [], lamps = [], lanterns = [], held = [], shift = 0 } = {}) {
  const lights = [
    ...found().filter(({ name }) => !out.includes(name)),
    ...lamps.map(([col, floor, radius]) => ({ ...spot(col, floor, 50), radius })),
    ...lanterns.map(([col, floor]) => ({ ...spot(col, floor, 6), radius: 92 })),
  ]
  const map = mapUnder(lights, shift).map((line) => [...line])
  // Whoever can get into the smallest room at all has the rope out of it.
  for (const [col, row] of wayDown)
    for (const c of [2 * col, 2 * col + 1])
      for (const r of [2 * row, 2 * row + 1]) map[r][c] = fine[r][c]
  for (const [col, row, sign] of held) map[row][col] = sign
  const { page, behind, step, start, look, rooms, things, ...rest } = land
  const { pages, screen, life: moods, ...seen } = look
  const animals = new Set(life.flat(Infinity))
  return {
    ...rest,
    // The snail takes the little door with it wherever it goes, and nothing stands still while it is there.
    // Whoever only lives here is not in anybody's way.
    things: things.flat(Infinity).filter((it) => it.id !== 'snail' && !animals.has(it)),
    look: seen,
    grip: (x, y, w) => {
      const [col, row] = [Math.floor((x - corner[0]) / 16), Math.floor((y - corner[1]) / 16)]
      return map[row]?.[col] === '=' && lit(lights, col >> 1, row >> 1) ? { grip: 0, slide: 250 } : null
    },
    rooms: rooms.map(({ pages, ...room }) => ({
      ...room,
      map: map
        .slice(room.at[1] * 20, room.at[1] * 20 + 20)
        .map((line) => line.slice(room.at[0] * 40, room.at[0] * 40 + 40).join('')),
    })),
  }
}
