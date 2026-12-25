import { speck } from '../../kit/paint/raster.js'
import { measure, write } from '../../kit/text/write.js'
import { prints } from '../texts.js'
import { ink, paper, spines } from '../look/tones.js'
import { drawFish } from './shoal.js'
import { isWet } from './sides.js'

// A shoal of thin books of poems. In the sea they are fish and keep together. When the line passes over them they
// come down as a rain of booklets, lie about for a while with their titles up, and flutter back to their shelf;
// and when the sea comes back they are there already.
const R = Math.round
const S = Math.sin
const { max, min } = Math
const shy = 44

/** The ground below a place on the side that shows there. */
function floorBelow(w, x, y) {
  for (let v = 0; v < 640; v += 4)
    if (w.plane.filled(R(x), y + v, y + v + 4) || w.plane.boards(R(x), y + v)) {
      for (let k = 0; k < 4; k++)
        if (w.plane.filled(R(x), y + v + k, y + v + k + 1) || w.plane.boards(R(x), y + v + k))
          return y + v + k
    }
  return null
}

const ways = {
  swims(one, it, w, dt, n) {
    const t = w.time * 0.32 + it.turn
    const goal = {
      x: it.x + it.roam * S(t) + 15 * S(n * 2.4) + 5 * S(w.time * 0.9 + n),
      y: it.y - 12 + 10 * S(t * 1.7) + 9 * Math.cos(n * 2.4),
    }
    const h = w.hero
    const near = Math.hypot(h.x - one.x, h.y - 16 - one.y)
    if (near < shy) {
      goal.x = one.x + Math.sign(one.x - h.x || 1) * 60
      goal.y = one.y + (n % 2 ? -34 : 34)
    }
    const pace = near < shy ? 170 : 46
    const [x, y] = [goal.x - one.x, goal.y - one.y]
    const far = Math.hypot(x, y) || 1
    const go = min(pace * dt, far)
    const [X, Y] = [one.x + (x / far) * go, one.y + (y / far) * go]
    if (Math.abs(x) > 3) one.dir = Math.sign(x)
    // The end of the sea and the rock are the same to them.
    if (isWet(w, X, Y) && !w.plane.filled(R(X), R(Y) - 8, R(Y) + 2)) Object.assign(one, { x: X, y: Y })
  },
  falls(one, it, w, dt) {
    one.for += dt
    one.floor ??= floorBelow(w, one.x, one.y)
    if (one.floor === null) return void (one.is = 'gone')
    one.y = min(one.floor, one.y + min(150, 60 + 120 * one.for) * dt)
    one.x += 34 * Math.cos(one.for * 5 + one.n) * dt
    if (one.y < one.floor) return
    Object.assign(one, { is: 'lies', for: 0 })
    if (one.n < 2) w.noise('paper', one.x, one.y, { soft: true })
  },
  lies(one, it, w, dt) {
    one.for += dt
    if (one.for < 6 + one.n * 1.3) return
    // One is read while she sits beside it, so it stays.
    if (w.hero.sit > 0.5 && Math.abs(w.hero.x - one.x) < 30 && Math.abs(w.hero.y - one.y) < 20) return
    Object.assign(one, { is: 'flies', for: 0 })
    w.noise('flap', one.x, one.y, { soft: true })
  },
  flies(one, it, w, dt) {
    one.for += dt
    one.x += 40 * S(one.for * 3 + one.n) * dt + 30 * dt * (one.n % 2 ? 1 : -1)
    one.y -= 110 * dt
    if (one.for > 1.1) one.is = 'gone'
  },
  gone() {},
}

const kind = {
  layer: 6,
  start(it) {
    it.turn = speck(R(it.homeX), 5) * 6
    it.all = Array.from({ length: it.many }, (_, n) => ({
      n,
      x: it.homeX + 13 * S(n * 2.4),
      y: it.homeY - 12 + 9 * Math.cos(n * 2.4),
      dir: 1,
      for: 0,
      is: null,
    }))
  },
  step(it, w, dt) {
    for (const one of it.all) {
      const wet = isWet(w, one.x, one.y)
      if (one.is === null) one.is = wet ? 'swims' : 'gone'
      if (wet && one.is !== 'swims') {
        // Back in its element, or back from the shelf.
        if (one.is === 'gone')
          Object.assign(one, { x: it.homeX + 13 * S(one.n * 2.4), y: it.homeY - 12 })
        if (isWet(w, one.x, one.y)) one.is = 'swims'
      } else if (!wet && one.is === 'swims') {
        const seen = Math.abs(w.hero.x - one.x) < 420 && Math.abs(w.hero.y - one.y) < 260
        Object.assign(one, { is: seen ? 'falls' : 'gone', for: 0, floor: undefined })
      }
      ways[one.is](one, it, w, dt, one.n)
    }
  },
  paint(it, b, w, time) {
    const t = w.reduced ? 0 : time
    for (const one of it.all) {
      if (one.is === 'swims' || one.is === 'gone' || one.is === null) continue
      booklet(b, one, t)
    }
  },
  over(it, b, w) {
    for (const one of it.all) if (one.is === 'swims') drawFish(b.ctx, 'poem', one.x, one.y, one.dir)
    const near = it.all.find(
      (one) => one.is === 'lies' && Math.abs(one.x - w.hero.x) < 15 && Math.abs(one.y - w.hero.y) < 24,
    )
    if (near) title(b, near, prints.poems[(near.n + it.from) % prints.poems.length])
  },
}

function booklet({ d }, one, t) {
  const [x, y] = [R(one.x), R(one.y)]
  const tone = spines[one.n % spines.length]
  if (one.is === 'lies') {
    d(ink, x - 6, y - 4, 13, 4)
    d(paper.face, x - 5, y - 2, 11)
    d(tone, x - 5, y - 3, 11)
    return
  }
  const open = t ? Math.floor(t * 9 + one.n) % 3 : 1
  for (const way of [-1, 1])
    for (let u = 0; u < 7; u++) {
      const rise = R((open - 1) * u * 0.6)
      const at = way < 0 ? x - u - 1 : x + u
      d(ink, at, y - 9 - rise, 1, 6)
      d(paper.light, at, y - 8 - rise, 1, 3)
      d(tone, at, y - 5 - rise)
    }
}

function title(b, one, text) {
  const wide = measure(text, 'small') + 8
  const x = R(one.x - wide / 2)
  const y = R(one.y) + 4
  b.d(ink, x - 1, y, wide + 2, 11)
  b.d(spines[one.n % spines.length], x, y + 1, wide, 9)
  write(b, text, x + 4, y + 3, { font: 'small', color: '#f3dfae' })
}

/** `many` of them round their square, `from` which title on. */
export const poems = ({ many = 5, roam = 44, from = 0, ...options } = {}) => ({
  kind,
  w: 60,
  h: 40,
  many: max(1, many),
  roam,
  from,
  free: true,
  ...options,
})
