import { fits, footingAt } from './body.js'
import { about } from './floors.js'

// She never dies. Thorns, deep dark and long falls wind her back along her own
// path to the last ground that held her, like a tape.
const spacing = 4
const length = 240

export function remember(w, h) {
  const trail = (h.trail ??= [])
  if (w.ticks % spacing) return
  // Things move and break, so only ground, boards and floors that promise to stay count.
  const stays = h.ground && (!h.ground.land || (h.ground.kind?.floor && about(h.ground, w).firm))
  const steady = stays && !h.old && !h.swimming && !h.ride
  trail.push({ x: h.x, y: h.y, dir: h.dir, steady: !!steady, turned: h.turned })
  // What held her on the old page is no ground to come back to.
  if (steady && trail.at(-4)?.steady) h.firm = trail.at(-4)
  if (trail.length > length) trail.shift()
}

export function rewind(w, h, why) {
  const trail = h.trail ?? []
  let last = trail.length - 1
  // Not on the brink itself, but a few steps before it, where she stood firmly.
  const firm = (p) => p.steady && Math.hypot(p.x - h.x, p.y - h.y) > 34
  while (last > 3 && !(firm(trail[last]) && trail[last - 3].steady)) last--
  if (last <= 3 && h.firm && !trail[0]?.steady) trail.unshift(h.firm)
  const target = trail[Math.max(0, last - 3)]
  if (!target) return
  const start = trail.length - 1
  const end = Math.max(0, last - 3)
  // Long ways back take a little longer, never more than a second.
  const time = w.reduced ? 0 : Math.min(0.95, 0.3 + (start - end) * 0.012)
  let spent = 0
  w.event = 'rewind'
  w.noise('rewind', h.x, h.y, { duration: time })
  w.gear.drop(h, why)
  h.ground = h.hold = null
  h.swimming = h.low = false
  h.vx = h.vy = h.buffer = h.sit = 0
  h.rewound = { at: w.time, why }
  w.rewinding = (dt) => {
    spent += dt
    const u = time ? Math.min(1, spent / time) : 1
    const i = Math.round(start + (end - start) * u * u * (3 - 2 * u))
    const p = trail[i]
    h.x = p.x
    h.y = p.y
    h.dir = p.dir
    if (u < 1) return
    trail.length = end + 1
    h.turned = target.turned
    h.lastFloor = h.y
    if (fits(w, h, Math.round(h.x), Math.round(h.y)))
      h.ground = footingAt(w, h, Math.round(h.x), Math.round(h.y))
    w.rewinding = null
  }
}
