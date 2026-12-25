import { fixture } from '../interiors/places.js'
import { nearest } from '../trails/atlas.js'
import { bellRope } from '../trails/bells.js'
import { siteAt } from '../trails/districts/play.js'
import { crates, hollow } from '../trails/regions/lantern-hollow.js'
import { pacing, shoving } from '../character/gait.js'
import { sunk } from '../character/limbs.js'
import { touching } from '../character/acts.js'
import { brace, underBar } from '../character/stances.js'

// What only the old trails ask of her: where her hand goes when something there answers, and how she goes through
// a door, up a stair, behind a crate and on the boats of the far shores. Everything else follows from her state
// alone (lands/kit/stance.js).

const low = 0.55
const quick = 0.26
// In a run she catches these with one hand and does not stop for them.
const caught = new Set(['coin', 'cart', 'relic'])

// So far through a door she sees her hand on it, and so many pixels her feet go.
const deep = 34

/** The place in the world her hand goes to, and for how long. */
function goalOf(g, h, event) {
  const ahead = (y, time = quick) => ({ spot: [h.x + 9 * h.dir, h.y - y], time })
  const at = (x, y, time = quick) => ({ spot: [x, h.y - y], time })
  const site = () => siteAt(g)?.x ?? h.x + 9 * h.dir
  switch (event) {
    case 'coin':
    case 'cart':
    case 'relic':
      return ahead(18)
    case 'camp':
      return ahead(10, low)
    case 'gather':
      return at(site(), 3, low)
    case 'repair':
      return at(site(), 12, low)
    case 'chime':
      return at(site(), 24)
    case 'turn':
    case 'unlock':
      return at(fixture(g)?.x ?? h.x + 9 * h.dir, 22)
    case 'operate':
      return ahead(20)
    case 'bell': {
      const { x, y } = bellRope(nearest(h.x, g.trail))
      return { spot: [x, y], time: 0.4 }
    }
  }
}

const slow = (h) => Math.abs(h.vx) < 6

// Under the bar of a glider or a swing she hangs, on a deck she stands with her knees apart.
function aboard(ride, h, t) {
  const wind = Math.min(3, Math.round(Math.hypot(h.vx, h.vy) / 90))
  if (ride === 'glider' || ride === 'rope')
    return { name: 'hang', pose: underBar(Math.max(-4, Math.min(4, (h.vx * h.dir) / 60)), wind) }
  return { name: 'brace', pose: brace(Math.sin(t * 2.7) < 0.3 ? 0 : 1, wind) }
}

// Up to a door, through it and out again. Into a cave she ducks her head.
function through({ pace, progress }) {
  if (pace === 'reach') return { name: 'touch', pose: touching([2, 22]) }
  const pose = pacing(progress * deep)
  if (pace === 'step') return { name: 'run', pose }
  const bent = sunk(pose, Math.min(5, Math.round(progress * 12)))
  return { name: 'run', pose: { ...bent, crownAt: [bent.crownAt[0] - 1, bent.crownAt[1] + 1] } }
}

function atCrate(g, h) {
  if (g.trail !== hollow || g.room || g.away || !h.ground) return null
  // It holds her up for a moment in every push.
  if (slow(h) && h.against !== h.dir) return null
  return crates.find(({ id, half }) => {
    const box = g.machines[id]
    return Math.abs(h.y - box.y) < 8 && Math.abs((box.x - h.x) * h.dir - half - 7) < 6
  })
}

/**
 * What `stances` has to know beside her state, or null: what she does instead of anything else, or where her hand
 * goes.
 * @returns {{ goal?: { spot: number[], time: number }, act?: { name: string, pose: any } } | null}
 */
export function onOldTrails(g, h, event, t, exit) {
  if (exit && (exit.departing || (h.ground && Math.abs(h.vx) < 2))) return { act: through(exit) }
  if (g.land) return null
  if (g.away?.ride) return { act: aboard(g.away.ride, h, t) }
  if (h.climbing && g.room?.slope) {
    // The stair rises by as much as it leads on.
    const grade = (Math.sign(h.climbing.y - h.y) * -1) / Math.abs(g.room.slope)
    return { act: { name: 'run', pose: pacing(h.x * h.dir, grade) } }
  }
  if (atCrate(g, h)) return { act: { name: 'shove', pose: shoving(pacing(h.x * h.dir)) } }
  const goal = (slow(h) || caught.has(event)) && goalOf(g, h, event)
  return goal ? { goal } : null
}
