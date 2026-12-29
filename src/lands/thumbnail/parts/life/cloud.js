import { cream, ink } from '../../../../art/brush.js'
import { corner } from '../../lattice.js'

// A cloud lies so low over the jetty that it is only a few large squares. Carry a lamp under it and it turns out to
// have a face, which was asleep. It has nothing against light. It comes along for a while, if one goes slowly.
const R = Math.round
const size = 16
const speed = 13
const wakes = 0.9

const tones = ['#e9c9b0', '#d9a28f', '#b87f86']
const puffs = [
  [-26, -8, 13],
  [-9, -14, 16],
  [12, -12, 14],
  [28, -7, 11],
  [2, -5, 17],
]

const kind = {
  always: true,
  layer: 4,
  start(it) {
    it.lit = it.eyes = 0
    it.drops = 0
    it.wet = false
    it.dir = 1
    it.hum = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const clear = w.plane.pageAt(it.x, it.y - 4) === 'now' || w.plane.pageAt(it.x, it.y + 8) === 'now'
    it.lit = clear ? Math.min(2, it.lit + dt) : Math.max(0, it.lit - dt * 1.5)
    const awake = it.lit > wakes
    it.eyes += ((awake ? 1 : 0) - it.eyes) * Math.min(1, dt * 5)
    // Awake it goes where the light goes. Otherwise it drifts, from one end of the jetty to the other.
    const lamp = awake && nearest(it, w)
    const [from, to] = it.over.map((col) => corner[0] + col * size)
    const goal = lamp ? lamp.x : it.dir > 0 ? to : from
    if (!lamp && Math.abs(goal - it.x) < 4) it.dir = -it.dir
    const pace = lamp ? speed * 2.6 : speed * 0.4
    if (Math.abs(goal - it.x) > 10) it.x += Math.sign(goal - it.x) * pace * dt
    it.x = Math.max(from, Math.min(to, it.x))
    // Whoever jumps into it tickles it.
    const inIt = Math.abs(h.x - it.x) < 34 && h.y - 34 < it.y && h.y > it.y - 26
    if (inIt && !it.wet) {
      it.drops = 1.6
      w.noise('hiccup', it.x, it.y - 10)
    }
    it.wet = inIt
    if (it.drops <= 0) return
    it.drops -= dt
    if (w.ticks % 7 === 0)
      w.puff({
        x: it.x,
        y: it.y,
        wide: 26,
        count: 1,
        vy: 60,
        gravity: 300,
        life: 0.7,
        colors: ['#8fb3d8'],
      })
    if (w.ticks % 60 === 0) w.noise('drip', it.x, it.y + 20)
  },
  paint(it, b, w) {
    const sway = w.reduced ? 0 : R(1.4 * Math.sin(w.time * 0.7))
    const [x, y] = [R(it.x), R(it.y) + sway]
    if (it.lit < 0.12 && !w.inHandheld) return blocks(b, x, y)
    for (const [u, v, r] of puffs) b.disk(tones[2], x + u, y + v + 3, r)
    for (const [u, v, r] of puffs) b.disk(tones[1], x + u, y + v, r)
    for (const [u, v, r] of puffs) b.disk(tones[0], x + u - 1, y + v - 3, r - 3)
    face(it, b, x, y - 8, w)
  },
}
const nearest = (it, w) =>
  w.lights
    .filter((one) => !one.beam && Math.hypot(one.x - it.x, one.y - it.y) < 200)
    .sort((p, q) => Math.abs(p.x - it.x) - Math.abs(q.x - it.x))[0]

function blocks({ d }, x, y) {
  // A sleeping face in a scalloped edge, even before a lamp wakes it.
  const left = R(x / 4) * 4 - 36
  for (const [n, h] of [2, 4, 4, 5, 6, 5, 4, 4, 3].entries()) {
    const u = left + n * 8
    const foot = y - (n === 0 || n === 8 ? 4 : 0)
    d(tones[2], u, foot - 4 * h, 8, 4 * h)
    d(tones[1], u, foot - 4 * h, 8, 4 * h - 4)
    d(tones[0], u, foot - 4 * h - 4, 8, 4 * h - 8)
    if (n > 1 && n < 6) d(cream, u, foot - 4 * h - 4, 8, 2)
  }
  for (const u of [left + 23, left + 41]) {
    d('#74546a', u, y - 13, 6, 2)
    d('#74546a', u + 1, y - 11, 4, 1)
  }
}

function face(it, { d }, x, y, w) {
  const open = it.eyes > 0.5
  const look = Math.max(-2, Math.min(2, R((w.hero.x - it.x) / 24)))
  const blink = !w.reduced && w.time % 4.3 < 0.16
  for (const u of [-9, 7]) {
    if (!open || blink) {
      d(ink, x + u - 2, y, 6, 1)
      d(ink, x + u - 1, y + 1, 4, 1)
      continue
    }
    d(cream, x + u - 2, y - 4, 7, 7)
    d(ink, x + u + look, y - 2, 3, 4)
  }
  d('#d9655a', x - 14, y + 4, 4, 2)
  d('#d9655a', x + 12, y + 4, 4, 2)
  if (it.drops > 0) d(ink, x - 1, y + 4, 4, 4)
  else if (open) {
    d(ink, x - 3, y + 5, 1, 1)
    d(ink, x - 2, y + 6, 6, 1)
    d(ink, x + 4, y + 5, 1, 1)
  } else d(ink, x, y + 5, 3, 1)
}
/** `over` the columns it stays between; it stands at its lower edge. */
export const cloud = (options) => ({ id: 'cloud', kind, w: 80, h: 32, free: true, ...options })
