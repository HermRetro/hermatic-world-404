import { branches, floorAt, left, nearest, right } from '../../trails/atlas.js'
import { ceiling, cutRock } from '../../trails/branches/rock.js'
import { crystalDepth, crystalEast, crystalRoof, crystalWest } from '../../trails/cave-mouths.js'
import { cap, high, roof } from '../../trails/hollow/stone.js'
import { basin, bridge, east, rock, west } from '../../trails/regions/lantern-hollow.js'

// What the old trails are made of, so she can do more there than walk along
// them. Every pixel column is a list of openings, each reaching from its roof
// down to its floor. Everything between the openings is rock or timber.
const S = Math.sin
const R = Math.round
const deck = 15
// So far in, the roof of the Crystal Caverns has closed over the arches at both ends.
const vault = { left: crystalWest + 180, right: crystalEast - 180 }

const trails = branches.map(({ name, route, left, right }) => ({
  name,
  route,
  left,
  right,
  floor: (x) => floorAt(x, name),
  below: route[0].y > floorAt(route[0].x),
}))

// Lays a deck or a rock across the opening it hangs in.
function divide(openings, top, bottom, ledge) {
  const i = openings.findIndex(({ from, to }) => from < top && bottom < to)
  if (i < 0) return
  const { from, to, ledge: under } = openings[i]
  openings.splice(i, 1, { from, to: top, ledge }, { from: bottom, to, ledge: under })
}

function cave(openings, trail, x) {
  const { name, floor, left, right } = trail
  const to = R(floor(x))
  let from = ceiling(trail, x)
  // The rock closes over both ends of the walkway.
  for (const [side, edge] of [
    [-1, left],
    [1, right],
  ]) {
    const deep = (edge - x) * side
    if (deep > 65) continue
    const y = floor(edge)
    let v = to
    while (v > from && cutRock(side, y, v - 1) < deep) v--
    from = Math.max(from, v)
  }
  if (from < to) openings.push({ from, to, ledge: nearest(x, name) })
}

// Two floors, joined by the lift shaft and below the rope bridge.
function chambers(openings, x) {
  if (x < west.left - 3 || x >= east.right + 9) return
  const floor = high(x)
  const bottom = R(basin.surface(Math.max(basin.left, Math.min(basin.right, x))))
  if (!floor || floor === bridge) openings.push({ from: roof(x), to: bottom, ledge: basin })
  else {
    const edge = Math.max(west.left, Math.min(east.right, x))
    openings.push({ from: roof(x), to: R(floor.surface(edge)), ledge: floor })
    if (x < basin.right) openings.push({ from: cap(x), to: bottom, ledge: basin })
  }
  if (x >= rock.left && x < rock.right) divide(openings, rock.top, rock.bottom, rock)
}

function survey(x) {
  const openings = []
  if (x < left || x >= right) return openings
  const road = R(floorAt(x))
  openings.push({ from: -Infinity, to: road, ledge: nearest(x) })
  if (x >= vault.left && x < vault.right) {
    const y = crystalRoof(x, road)
    divide(openings, y - R(96 + crystalDepth(x) * 184 + 12 * S(x * 0.06)), y, nearest(x))
  }
  chambers(openings, x)
  for (const trail of trails) {
    if (x < trail.left || x > trail.right) continue
    if (trail.below) cave(openings, trail, x)
    else {
      const y = R(trail.floor(x))
      divide(openings, y, y + deck, nearest(x, trail.name))
    }
  }
  return openings
}

export function outdoors() {
  const columns = new Map()
  const at = (px) => {
    const x = Math.floor(px)
    let column = columns.get(x)
    if (!column) columns.set(x, (column = survey(x)))
    return column
  }
  const swings = (x) => x >= bridge.left && x < bridge.right
  return {
    /** Is there anything solid in this pixel column between two heights? */
    filled(x, from, to) {
      for (const opening of at(x)) if (from >= opening.from && to <= opening.to) return false
      return true
    },
    /** Whether a place lies under the open sky and not in a cave. */
    sky(x, y) {
      const [first] = at(x)
      return !!first && y <= first.to
    },
    /** Only the rope bridge holds her from above alone. */
    boards: (x, y) => swings(x) && y === R(bridge.surface(x)),
    /** What the ground at her feet is called: the part of an old trail she stands on. */
    ledge(x, y) {
      if (swings(x) && Math.abs(y - bridge.surface(x)) < 3) return bridge
      let best = null
      let gap = 9
      for (const { to, ledge } of at(x)) {
        if (Math.abs(to - y) >= gap) continue
        gap = Math.abs(to - y)
        best = ledge
      }
      return best
    },
  }
}
