import { climbing, clinging, pull, sliding } from '../../../character/climbing.js'
import { ground } from '../../../character/figure.js'
import { sense } from '../sense.js'

// Up and down on ropes, ladders and poles. Her hands stay where they have hold of it, so everything follows from
// how high she is and not from the clock.

// At this height her upper hand is on a rung of a ladder that is drawn into the map.
const rung = 27
// So long after her last pull she takes hold with both hands, and so long down a rope she lets it run.
const settles = 0.05
const slips = 0.14
const reach = 26

export function hangs() {
  let clock = 0
  let y = 0
  let went = -1
  let down = 0

  /** Where the rope ends above her, as a row of her picture. Over an edge her hands are on the edge. */
  function endOf(w, h) {
    const s = sense(h)
    const { thing, top, spot } = h.hold ?? {}
    if (spot) return ground - (h.y - spot.y) * s
    if (thing) return ground - (h.y - top) * s
    if (!w || h.hold?.kind !== 'rope') return -reach
    let up = 0
    while (up < reach && w.plane.rope(h.x, h.y - s * (up + 2), h.old)) up += 2
    return up >= reach ? -reach : ground - up
  }

  // Rungs carry her boots: down a ladder she steps.
  const runged = (w, h) => {
    if (h.hold?.kind !== 'rope') return !h.ride
    return !h.hold.thing && !!w?.plane.boards(h.x, Math.floor((h.y - 4) / 16) * 16 + 4, h.old)
  }

  function at(u, still, ends, face) {
    const turns = still ? 4 : 24
    return { name: 'climb', pose: climbing(Math.floor((u - Math.floor(u)) * turns) / turns, ends, face) }
  }

  return {
    /** On something of which only her height on it is known. */
    climb: (y, still) => at((rung - y) / pull, still),
    follow(h, dt) {
      clock += dt
      const by = (h.y - y) * sense(h)
      y = h.y
      if (Math.abs(by) < 0.5) return
      went = clock
      down = by > 0 ? down + dt : 0
    },
    pose(w, h, still) {
      const s = sense(h)
      const high = h.hold?.thing ? h.y - h.hold.top : h.y
      const u = (-s * (high - rung)) / pull
      const ends = [endOf(w, h), 99]
      if (clock - went > settles) {
        down = 0
        return { name: 'cling', pose: clinging(u, ends, !still && Math.sin(clock * 2.7) > 0.3 ? 1 : 0) }
      }
      if (down > slips && !runged(w, h))
        return { name: 'slip', pose: sliding(still || Math.floor(clock * 9) % 2 ? 0 : 1) }
      return at(u, still, ends, down ? 'down' : 'up')
    },
  }
}
