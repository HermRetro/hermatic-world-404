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

// Where the sky ends in a column by the squares, and the height from which on it is open.
function land(w, x) {
  const road = Math.round(floorAt(Math.max(left, Math.min(right - 1, x))))
  const col = colOf(x)
  const above = [...w.lands.values()].filter((one) => covers(one, x) && one.top < road)
  // Beyond both ends of the road only the lands have ground.
  const end = x >= left && x < right ? road : -Infinity
  let from = null
  const place = (y, wet = false) => (from === null ? null : { y, wet, from })
  const onRoad = () =>
    end === road && !sheltered(x) ? { y: road, wet: false, from: from ?? -Infinity } : null
  if (!above.length) return onRoad()
  const first = Math.min(...above.map((one) => rowOf(one.top)))
  const last = Math.max(...above.map((one) => rowOf(one.bottom - 1)))
  for (let row = first; row <= last; row++) {
    const top = topOf(row)
    const inside = w.plane.landAt(x, top + size / 2)
    if (!inside) {
      if (end === road && top + size > road) return onRoad()
      from ??= top
      continue
    }
    const bits = w.plane.bitsAt(col, row)
    if (bits & solid) return place(edge(w, x, top))
    if (bits & (ledge | water)) return place(top, !!(bits & water))
    if (bits & air) from ??= top
    // Under a roof or before a wall it stays dry, unless the sky is right above.
    else if (from === null) return null
  }
  return onRoad()
}

/** The same with the water of basins and vessels, as high as it stands now. */
function down(w, x) {
  const place = land(w, x)
  if (!place) return null
  const skin = w.skinBetween(x, place.from, place.y)
  return skin === null ? { y: place.y, wet: place.wet } : { y: skin, wet: true }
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
      const place = down(w, x)
      // Not all of them at once, or one frame in every second would do all the work.
      known.set(x, { place, at: t - (((x % 7) + 7) % 7) * 0.1 })
      return place
    }
  }
}
