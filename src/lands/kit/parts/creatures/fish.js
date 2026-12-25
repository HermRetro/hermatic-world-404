import { mood, since, beat, kin, luck, pleases } from './being.js'
import { animal } from './manners.js'
import { pose } from './art.js'
import { swim, wet } from '../../steer.js'

const rows = ['..KKKKK..', 'KKabbbbK.', 'KaKaabbeK', 'KKcccccK.', '..KKKKK..']
const flick = ['..KKKKK..', '.KabbbbK.', 'KKKaabbeK', '.KcccccK.', '..KKKKK..']
const coats = [
  { a: '#5fb7c6', b: '#99e3ca', c: '#30546a', e: '#fff3bb' },
  { a: '#e17c50', b: '#ffcc87', c: '#98544e', e: '#fff3bb' },
  { a: '#857d96', b: '#c5b6b1', c: '#555073', e: '#fff3bb' },
]
const fishes = coats.map((colors) => [rows, flick].map((one) => pose(one, { foot: 4, colors })))

// An arrow of fourteen: places along the way it points, and across it.
const arrow = [
  [22, 0],
  [15, -6],
  [15, 6],
  [8, -12],
  [8, 12],
  [12, 0],
  [3, 0],
  [-6, 0],
  [-15, 0],
  [1, -18],
  [1, 18],
  [-24, 0],
  [-31, 3],
  [-31, -3],
]

const kind = animal('fish', {
  holds: (it) => it.mood === 'roam',
  layer: 1,
  start(it) {
    it.each = new Float32Array(it.count * 2)
    for (let n = 0; n < it.count; n++) {
      const [u, v] = offset(it, n, 0)
      it.each[2 * n] = it.x + u
      it.each[2 * n + 1] = it.y + v
    }
    it.facing = new Int8Array(it.count).fill(it.dir)
    it.goalX = it.x
    it.goalY = it.y
    it.calm = 0
    mood(it, 'roam')
  },
  hear(it, w, { name, x, y }) {
    if (!pleases(it, name)) return
    it.goalX = x
    it.goalY = y
    mood(it, 'heed')
  },
  step(it, w, dt) {
    const h = w.hero
    // Hanging still in the water she is a friend, thrashing about she is weather.
    const still = h.swimming && Math.hypot(h.vx, h.vy) < 46
    it.calm = still ? it.calm + dt : 0
    if (beat(it, w)) think(it, w)
    if (swim(w, it, it.goalX, it.goalY, it.mood === 'roam' ? 26 : 74, dt) && it.mood === 'roam')
      wander(it, w)
    if (it.mood === 'roam' && since(it) > 7) wander(it, w)
    school(it, w, dt)
  },
  paint(it, b, w, t) {
    for (let n = 0; n < it.count; n++) {
      const coat = fishes[n % 5 === 0 ? 1 : n % 3 === 0 ? 2 : 0]
      const beat = w.reduced ? 0 : Math.floor(t * 6 + n * 0.7) % 2
      coat[beat](b, it.each[2 * n], it.each[2 * n + 1] + 2, it.facing[n], it.dye)
    }
  },
})

function wander(it, w) {
  it.moodAt = it.clock
  const x = it.homeX + (luck(it) - 0.5) * 2 * it.range
  const y = it.homeY + (luck(it) - 0.5) * it.range * 0.5
  if (!wet(w, x, y) || !wet(w, x, y - 14)) return
  it.goalX = x
  it.goalY = y
}

function think(it, w) {
  const h = w.hero
  const heron = kin(it, w, 'heron', 90)
  if (heron) {
    it.goalX = it.homeX + (heron.x < it.x ? 1 : -1) * it.range
    it.goalY = it.homeY
    return mood(it, 'heed')
  }
  if (it.points && it.calm > 1.2 && it.gap < it.keen) {
    it.goalX = h.x + Math.sign(it.homeX + it.points[0] - h.x || 1) * 46
    it.goalY = h.y - 14
    return mood(it, 'show')
  }
  if (it.mood === 'show' && it.calm === 0) {
    wander(it, w)
    mood(it, 'roam')
  }
  if (it.mood === 'heed' && since(it) > 6) mood(it, 'roam')
}

function offset(it, n, time) {
  const a = n * 2.4
  const r = 6 + (n % 5) * 5
  return [Math.cos(a + time * 0.5) * r * 1.5, Math.sin(a * 1.7 + time * 0.7) * r * 0.7]
}

// Everybody keeps to a place in the school, and makes room for whoever is larger.
function school(it, w, dt) {
  const h = w.hero
  const { each, facing } = it
  const show = it.mood === 'show'
  let ax = 1
  let ay = 0
  if (show) {
    ax = it.homeX + it.points[0] - it.x
    ay = it.homeY + it.points[1] - it.y
    const far = Math.hypot(ax, ay) || 1
    ax /= far
    ay /= far
  }
  const ease = Math.min(1, dt * (it.fear > 0.3 ? 5 : 2.6))
  for (let n = 0; n < it.count; n++) {
    let u, v
    if (show) {
      const [along, across] = arrow[n % arrow.length]
      u = along * ax - across * ay
      v = along * ay + across * ax
    } else [u, v] = offset(it, n, it.clock)
    const spread = 1 + it.fear
    let x = it.x + u * spread
    let y = it.y + v * spread
    const dx = x - h.x
    const dy = y - (h.y - 17)
    const far = Math.hypot(dx, dy) || 1
    if (far < 34 && !show) {
      x += (dx / far) * (34 - far)
      y += (dy / far) * (34 - far)
    }
    const fromX = each[2 * n]
    const nextX = fromX + (x - fromX) * ease
    const nextY = each[2 * n + 1] + (y - each[2 * n + 1]) * ease
    if (wet(w, nextX, nextY - 4) && wet(w, nextX, nextY + 3)) {
      each[2 * n] = nextX
      each[2 * n + 1] = nextY
    }
    if (show) facing[n] = ax < 0 ? -1 : 1
    else if (Math.abs(nextX - fromX) > 0.12) facing[n] = nextX < fromX ? -1 : 1
  }
}

/**
 * A school of fish. It parts round her and closes again behind her. When she hangs still in the water for a
 * moment within `keen` pixels, it comes over and forms an arrow towards `points: [dx, dy]`, seen from its
 * home: something hidden, or the way out. It comes to a tune as well, and keeps away from herons.
 */
export const fish = (options = {}) => ({
  kind,
  free: true,
  w: 30,
  h: 12,
  count: 14,
  range: 80,
  keen: 170,
  shy: 60,
  ...options,
})
