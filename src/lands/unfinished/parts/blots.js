import { cream, ink } from '../../../art/brush.js'
import { groundAt } from '../../kit/steer.js'

// What drips out of the pots and is not wiped up opens its eyes one day. A blot is as shy as it is curious: it runs like
// ink runs, flat over the floor, and draws itself up when it wants to see something.
const R = Math.round
const [deep, blue, shine] = ['#0e1530', '#1b3566', '#5b92c4']

const kind = {
  layer: 1,
  reach: 10,
  returns: true,
  start(it) {
    it.high = 0
    it.vx = 0
    it.eyes = 1
    it.fed = -99
    it.dir = 1
  },
  prompt: (it) => (it.high > 0.5 ? 'Touch' : null),
  wants: () => null,
  use(it, w) {
    it.fed = w.time
    w.noise('ink-bubble', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 12, vy: -40, spread: 34, count: 6, life: 0.7, colors: [blue, shine] })
    return 'operate'
  },
  hear(it, w, { name }) {
    if (name === 'thud' || name === 'clack') it.scared = w.time + 1.5
  },
  step(it, w, dt) {
    const h = w.hero
    const gap = h.x - it.x
    const level = Math.abs(h.y - it.y) < 40
    const pot = w.carried?.what === 'pot'
    const hasty = level && Math.abs(gap) < 60 && Math.abs(h.vx) > 120
    if (hasty) it.scared = w.time + 0.9
    const scared = it.scared > w.time
    // It runs from haste, and after the smell of ink.
    let goal = 0
    if (scared) goal = -Math.sign(gap || 1) * 120
    else if (level && (pot || w.quiet > 0.8) && Math.abs(gap) > 26 && Math.abs(gap) < 190)
      goal = Math.sign(gap) * 34
    else if (Math.abs(it.x - it.homeX) > 6 && !level) goal = Math.sign(it.homeX - it.x) * 30
    it.vx += (goal - it.vx) * Math.min(1, dt * 7)
    const x = it.x + it.vx * dt
    const y = groundAt(w, x, it.y, 20)
    if (Math.abs(it.vx) > 2 && y !== null && Math.abs(x - it.homeX) < it.range) {
      it.x = x
      it.y = y
    } else it.vx = 0
    const up = !scared && level && Math.abs(gap) < 120 ? 1 : 0
    it.high += Math.max(-dt * 6, Math.min(dt * 2.4, up - it.high))
    if (Math.abs(gap) > 4) it.dir = Math.sign(gap)
  },
  paint(it, { d }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const happy = w.time - it.fed < 1.2
    const wave = w.reduced ? 0 : Math.sin(t * 3 + it.homeX)
    const run = Math.abs(it.vx) > 20
    const high = R((3 + 11 * it.high + (happy ? 3 : 0)) * (run ? 0.6 : 1) + wave * it.high)
    const wide = R(12 - 4 * it.high + (run ? 3 : 0))
    for (let v = 0; v < high; v++) {
      const u = v / high
      const half = R(wide * Math.sqrt(1 - (1 - u) ** 2) + (v === high - 1 ? 2 : 0))
      const lean = R((1 - u) * (run ? -it.dir * 4 : 0))
      d(deep, x - half - 1 + lean, y - high + v, 2 * half + 3, 1)
      if (v) d(blue, x - half + lean, y - high + v, 2 * half + 1, 1)
      if (v === 1 || v === 2) d(shine, x - half + 1 + lean, y - high + v, Math.max(1, half - 1), 1)
    }
    if (it.high < 0.35) return
    const shut = (t + it.homeX * 0.01) % 4.1 < 0.14 && !w.reduced
    for (const u of [-3, 2]) {
      const [a, v] = [x + u + it.dir, y - high + 4]
      d(cream, a, v + (shut || happy ? 1 : 0), 2, shut || happy ? 1 : 3)
      if (!shut && !happy) d(ink, a + (it.dir > 0 ? 1 : 0), v + 1, 1, 2)
    }
  },
}

/** `range` how far from its place it goes, in pixels. */
export const blot = (more = {}) => ({ kind, w: 18, h: 14, range: 90, ...more })
