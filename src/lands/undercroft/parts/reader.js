import { emit } from '../../../lighting/lights.js'
import { brass, ink } from '../furniture/piece.js'

// An armchair and its lamp, at the bottom of everything. Whoever sits down hears the whole land above her.
// Somebody else likes to read here as well: he puts the lamp on again, and gets up when she comes near.

const R = Math.round
const cover = ['#3b3a62', '#4a4a78', '#5d6090', '#7f86b0']
const paper = ['#cfc5d2', '#8d82a6']

// What is heard, how often and how far apart, and what must have happened before.
const above = [
  { name: 'behind:rope', beats: [0, 0.5] },
  { name: 'behind:kettle', beats: [0] },
  { name: 'behind:steps', beats: [0, 0.6, 1.2, 1.8, 2.4] },
  { name: 'behind:drip', beats: [0, 0.9] },
  { name: 'behind:applause', beats: [0], when: 'stage' },
  { name: 'behind:chalk', beats: [0, 0.4, 0.7], when: 'lesson' },
  { name: 'behind:clank', beats: [0, 0.8, 1.6], when: 'tin' },
  { name: 'behind:great-bell', beats: [0], when: 'supper' },
]
const between = 2.6

function listen(it, w, dt) {
  it.heard += dt
  const now = it.heard - 1.8
  if (now < 0) return
  const { beats, name } = it.now
  while (it.beat < beats.length && beats[it.beat] <= now) {
    // It comes through the ceiling, each from its own place, and some of the ceiling comes with it.
    const x = it.x - 50 + ((it.turn * 61) % 130) + it.beat * 14
    w.noise(name, x, it.y - 130)
    w.puff({ x, y: it.y - 124, count: 3, wide: 8, spread: 6, vy: 10, life: 1.6, colors: ['#8d82a6', '#675d85'] }) // prettier-ignore
    it.beat++
  }
  if (now > beats.at(-1) + between) next(it, w)
}

function next(it, w) {
  const all = above.filter((one) => !one.when || w.on(it.land, one.when))
  it.now = all[it.turn++ % all.length]
  it.beat = 0
  it.heard = 1.8
}

const chairKind = {
  layer: -2,
  reach: 14,
  start(it) {
    it.turn = 0
    it.deep = 0
    it.leaf = 4
  },
  prompt: (it, w) => (w.hero.hold ? null : 'Sit'),
  use(it, w) {
    const h = w.hero
    next(it, w)
    it.heard = 0
    let spent = 0
    h.x = it.x + 2
    h.y = it.y - 15
    h.vx = h.vy = 0
    h.dir = 1
    h.hold = {
      kind: 'armchair',
      stance: 'sit',
      step(her, input, dt) {
        spent += dt
        listen(it, w, dt)
        if (spent < 0.4 || !(input.left || input.right || input.jump || input.use)) return
        her.hold = null
        her.vy = input.jump ? -260 : -60
        her.vx = input.left ? -60 : 60
      },
    }
    w.noise('cloth', it.x, it.y - 10)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const lamp = it.land.things.find((one) => one.name === it.beside)
    if (!lamp) return
    const hers = h.hold?.kind === 'armchair'
    const far = Math.hypot(h.x - it.x, h.y - it.y) > 56
    const reads = !hers && far && lamp.on && lamp.patience > 0
    if (it.reads && !reads) {
      // Up he gets.
      w.noise('cloth', it.x, it.y - 10, { soft: true })
      w.puff({ x: it.x + 2, y: it.y - 19, count: 4, wide: 12, spread: 8, vy: -14, life: 0.8, colors: paper }) // prettier-ignore
    }
    it.reads = reads
    it.deep += ((hers ? 3 : reads ? 2 : 0) - it.deep) * Math.min(1, 7 * dt)
    if (!reads || (it.leaf -= dt) > 0) return
    it.leaf = 6
    w.noise('leaf', it.x, it.y - 24, { range: 260 })
  },
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x) - 16, R(it.y) - 32]
    const deep = R(it.deep)
    d(ink, x + 3, y + 1, 13, 27)
    d(cover[1], x + 4, y + 2, 11, 24)
    d(cover[3], x + 5, y + 2, 8, 1)
    d(cover[2], x + 4, y + 3, 3, 22)
    d(ink, x + 8, y + 17, 21, 11)
    d(cover[2], x + 9, y + 18, 19, 4)
    d(cover[3], x + 9, y + 18, 19, 1)
    d(cover[1], x + 9, y + 22, 19, 5)
    // The cushion, with a hollow in it as deep as whoever sits there.
    d(ink, x + 8, y + 12, 20, 5)
    d(cover[2], x + 9, y + 13, 18, 3)
    if (deep) {
      d(ink, x + 12, y + 12, 12, deep)
      d(cover[0], x + 12, y + 12 + deep, 12, 1)
    }
    for (const u of [5, 25]) d(ink, x + u, y + 28, 3, 4)
  },
}

/** `beside` is the id of the lamp beside it. */
export const armchair = (options) => ({ kind: chairKind, w: 32, h: 32, free: true, ...options })

const lampKind = {
  layer: -2,
  reach: 12,
  start(it) {
    it.on = true
    // How often he puts it on again before he leaves her to it.
    it.patience = 3
    it.dark = it.pull = 0
  },
  prompt: (it) => (it.on ? 'Turn off' : 'Turn on'),
  use(it, w) {
    it.on = !it.on
    it.dark = 0
    it.pull = 1
    w.noise('switch', it.x, it.y - 34)
    if (!it.on && --it.patience === 0) it.sighs = 1.4
    return 'operate'
  },
  step(it, w, dt) {
    it.pull = Math.max(0, it.pull - 5 * dt)
    if (it.sighs > 0 && (it.sighs -= dt) <= 0) {
      w.noise('sigh', it.x - 30, it.y - 30)
      w.noise('steps', it.x - 60, it.y, { soft: true })
    }
    if (it.on || it.patience <= 0 || (it.dark += dt) < 1.7) return
    it.on = true
    it.pull = 1
    w.noise('switch', it.x, it.y - 34)
  },
  light: (it) => (it.on ? { x: it.x, y: it.y - 40, radius: 92, hot: false } : null),
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) - 52]
    d(ink, x - 1, y + 12, 3, 40)
    d(brass[2], x, y + 12, 1, 39)
    d(ink, x - 6, y + 49, 13, 3)
    d(brass[1], x - 5, y + 50, 11, 1)
    for (let v = 0; v < 13; v++) {
      const half = 4 + (v >> 1)
      d(ink, x - half - 1, y + v, 2 * half + 3)
      if (!v) continue
      d(it.on ? (v > 10 ? '#fff3bb' : '#ed965b') : v > 10 ? '#3a1f2e' : '#8a5236', x - half, y + v, 2 * half + 1) // prettier-ignore
      d(it.on ? '#ffcc87' : '#b9743f', x - half + 2, y + v, half)
    }
    // Its chain, with a bead at the end.
    const long = 9 + R(3 * it.pull)
    d(brass[3], x + 6, y + 13, 1, long)
    d(brass[4], x + 5, y + 12 + long, 3, 3)
    if (it.on) emit(b.ctx, x, y + 12, 92, 0xffb070)
  },
}

/** Its chain is within reach. */
export const readingLamp = (options) => ({ kind: lampKind, w: 26, h: 52, free: true, ...options })
