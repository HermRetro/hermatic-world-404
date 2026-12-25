// Silverfish live between the leaves of every old book, and on the floor behind this one. They run from her
// feet. But who stands still long enough is only another place to look under, and light that is lifted up high
// makes a warm round on the floor where all of them like to be.
import { luck } from '../../kit/parts/creatures/being.js'
import { at } from '../../kit/place.js'
import { groundAt } from '../../kit/steer.js'
import { across, down } from '../look/places.js'

/** The two level stretches of the floor behind, with the white water between them. */
const floors = [
  { from: across(39) + 8, to: across(50), y: down(56), many: 3 },
  { from: across(63), to: across(79), y: down(56), many: 4 },
]
const [wary, still] = [58, 3.5]
const [creeps, runs] = [16, 120]

const kind = {
  always: true,
  layer: 2,
  start(it, w) {
    it.seed = 1234
    it.all = floors.flatMap((floor) =>
      Array.from({ length: floor.many }, (_, n) => ({
        floor,
        n,
        x: floor.from + ((floor.to - floor.from) * (n + 0.5)) / floor.many,
        y:
          groundAt(w, floor.from + ((floor.to - floor.from) * (n + 0.5)) / floor.many, floor.y) ??
          floor.y,
        goal: null,
        dir: 1,
        rests: n,
        walked: 0,
      })),
    )
  },
  step(it, w, dt) {
    const h = w.hero
    if (h.x > across(85) || h.y < down(44)) return
    const { cloak, idle = 0 } = it.land.state
    const lit = cloak?.on && cloak.held > 0.5
    for (const one of it.all) {
      const { from, to } = one.floor
      const gap = one.x - h.x
      const quiet = lit || idle > still
      const flees = !quiet && Math.abs(gap) < wary && (Math.abs(h.vx) > 20 || Math.abs(gap) < 24)
      // Around her feet each has a place of its own.
      if (quiet && Math.abs(gap) < 260) one.goal = h.x + (one.n % 2 ? 1 : -1) * (13 + 9 * (one.n >> 1))
      else if (flees) one.goal = one.x + (Math.sign(gap) || 1) * 90
      else if (one.goal === null && (one.rests -= dt) < 0) {
        one.goal = one.x + (luck(it) - 0.5) * 90
        one.rests = 1.5 + 5 * luck(it)
      }
      if (one.goal === null) continue
      const goal = Math.max(from + 4, Math.min(to - 4, one.goal))
      const way = goal - one.x
      if (Math.abs(way) < 1) {
        one.goal = null
        continue
      }
      const most = (flees ? runs : quiet ? 44 : creeps) * dt
      one.dir = Math.sign(way)
      one.x += Math.sign(way) * Math.min(Math.abs(way), most)
      one.walked += Math.min(Math.abs(way), most)
      one.y = groundAt(w, one.x, one.y, 12) ?? one.y
    }
  },
  paint(it, b) {
    for (const { x: u, y, dir, walked } of it.all) {
      const x = Math.round(u)
      const bend = Math.floor(walked / 4) % 2
      // Broad in front, and three hairs behind.
      b.d('#8f8c94', x - 4, y - 2 - bend, 4, 2)
      b.d('#d3cdc2', x - 1, y - 3, 5, 3)
      b.d('#e9e4d4', x + dir * 3 - 1, y - 3, 2, 2)
      b.d('#5b5b66', x + dir * 6 - 1, y - 4, 2, 1)
      b.d('#5b5b66', x - dir * 7 - 1, y - 1 - bend, 3, 1)
    }
  },
}

export const silverfish = at(60, 55, { kind, id: 'silverfish', free: true, w: 700, h: 16 })
