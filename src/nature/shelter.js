import { floorAt, left, right } from '../trails/atlas.js'
import { sheltered } from '../trails/cave-mouths.js'
import { air, colOf, ledge, rowOf, size, solid, topOf, water } from '../lands/kit/tiles.js'

// Where rain and snow come down once lands lie over and beside the old road: in every column of pixels
// they fall as long as the squares show open air, down to the first ground, board or water.
const lasting = 1

const covers = (land, x) => land.sheet && x >= land.left && x < land.right

/** Whether any land has a part in this view. */
const inView = (w, { ox, oy, W, H }) => {
  for (const land of w.lands.values())
    if (land.sheet && land.left < ox + W && land.right > ox && land.top < oy + H && land.bottom > oy)
      return true
  return false
}

// The painted edge of a square of ground, which may lie a little above or below its corner.
function edge(w, x, top) {
  for (let y = top - 10; y < top + size; y++) if (w.plane.filled(x, y, y + 1)) return y
  return top
}

function land(w, x) {
  const road = Math.round(floorAt(Math.max(left, Math.min(right - 1, x))))
  const col = colOf(x)
  const above = [...w.lands.values()].filter((one) => covers(one, x) && one.top < road)
  // Beyond both ends of the road only the lands have ground.
  const end = x >= left && x < right ? road : -Infinity
  if (!above.length) return end === road && !sheltered(x) ? { y: road, wet: false } : null
  let open = false
  const first = Math.min(...above.map((one) => rowOf(one.top)))
  const last = Math.max(...above.map((one) => rowOf(one.bottom - 1)))
  for (let row = first; row <= last; row++) {
    const top = topOf(row)
    const inside = w.plane.landAt(x, top + size / 2)
    if (!inside) {
      if (end === road && top + size > road) return sheltered(x) ? null : { y: road, wet: false }
      open = true
      continue
    }
    const bits = w.plane.bitsAt(col, row)
    if (bits & solid) return open ? { y: edge(w, x, top), wet: false } : null
    if (bits & (ledge | water)) return open ? { y: top, wet: !!(bits & water) } : null
    if (bits & air) open = true
    // Under a roof or before a wall it stays dry, unless the sky is right above.
    else if (!open) return null
  }
  return end === road && !sheltered(x) ? { y: road, wet: false } : null
}

// A vessel fills squares the map shows as open air. What falls into it ends at its surface.
function onWater(w, x, place) {
  if (!place) return null
  let { y, wet } = place
  for (const pool of w.pools)
    if (!pool.ball && pool.era !== 'then' && x >= pool.left && x < pool.right && pool.top < y) {
      y = pool.top
      wet = true
    }
  return { y, wet }
}

/** Remembers for a moment what it found, column by column. */
export function skyline() {
  let known = new Map()
  let world = null
  return (w, view, t) => {
    if (!w || !inView(w, view)) return null
    if (world !== w || known.size > 9000) {
      known = new Map()
      world = w
    }
    /** @returns {{ y: number, wet: boolean } | null} */
    return (u) => {
      const x = Math.floor(u)
      const old = known.get(x)
      if (old && Math.abs(t - old.at) < lasting) return old.place
      const place = onWater(w, x, land(w, x))
      // Not all of them at once, or one frame in every second would do all the work.
      known.set(x, { place, at: t - (((x % 7) + 7) % 7) * 0.1 })
      return place
    }
  }
}
