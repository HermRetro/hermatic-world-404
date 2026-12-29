import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { trunk } from './trunk.js'

// The gangway before Baggage is packed with cases, up to the roof and over it. One of them has a rope round it
// and holds up all the others; from the side of the crawl she can get at it.
const size = 16
const gap = { at: [278, 20], map: Array(8).fill('::::').join('\n') }
const lasts = 2.6
const gone = 1.1
// What stood in the gangway, from the floor up: the middle from the left edge, the foot, width, height, colour.
const pile = [
  [8, 0, 26, 15, 2],
  [28, 0, 16, 18, 1],
  [16, 17, 34, 16, 4],
  [7, 34, 18, 14, 3],
  [25, 34, 18, 17, 0],
  [17, 51, 32, 13, 2],
]
// Where they lie afterwards, along the wall of the Sleeping Car.
const lying = [
  [-30, 0],
  [-54, 0],
  [-42, 16],
  [-73, 0],
  [-86, 0],
  [-26, 15],
]
// The three that have the bad luck to come down on leather.
const flung = [
  [-22, 1, 5],
  [-8, 2, 40],
  [10, 0, 62],
]
const G = 560
const R = Math.round

/** Opens the gap over the gangway. Asked by the land in every step, and once more after loading. */
export function clearGap(land, w) {
  if (land.state.gap || !w.on(land, 'gangway')) return
  const { jam } = land.state
  if (jam && w.time - jam < gone) return
  land.state.gap = w.plane.put(land, { ...gap, if: 'lift' })
}

/** The left edge of the gangway's end, two squares wide. */
const leftOf = (it) => it.x - 48

const kind = {
  layer: 1,
  reach: 42,
  first: () => 20,
  touchedBy: {bobbin: true},
  toolPoint: (it)=>({x:it.x+11, y:it.y-13}),
  acceptsTool: (it,w)=>w.hero.x>it.x,
  start(it, w) {
    it.open = w.kept(it)
    it.since = it.open ? 99 : null
    it.tug = it.clap = it.next = 0
    it.count = 0
  },
  box(it) {
    if (it.since !== null) return null
    const [left, right] = [leftOf(it), it.x + 15]
    return [
      { left, right: left + 2 * size, top: it.y - 4 * size, bottom: it.y },
      { left, right, top: it.y - 20, bottom: it.y },
    ]
  },
  // The rope hangs out on the other side.
  prompt: (it) => (it.open ? null : 'Pull'),
  use(it, w, h) {
    if (h.x < it.x) {
      it.tug = 1
      w.call('knock', it.x - 20, it.y - 30, it, 120)
      return 'locked'
    }
    it.since = 0
    it.open = true
    it.land.state.jam = w.time
    done(w, it, { y: it.y - 10 })
    w.call('creak', it.x, it.y - 20, it, 300)
    return 'operate'
  },
  step(it, w, dt) {
    it.tug = Math.max(0, it.tug - dt * 3)
    if (it.since === null) return
    const before = it.since
    it.since += dt
    if (before < lasts) settle(it, w, before)
    applaud(it, w, dt)
  },
  paint(it, b, w) {
    const t = it.since
    const left = leftOf(it)
    const shiver = it.tug && !w.reduced ? R(Math.sin(it.tug * 30) * 1.4) : 0
    for (const [n, [dx, up, wide, high, tone]] of pile.entries()) {
      let [x, y] = [left + dx + shiver, it.y - up]
      if (t !== null) {
        // They slide out to the left, the lowest first.
        const k = Math.max(0, Math.min(1, (t - 0.25 - n * 0.09) / 0.7))
        const [u, v] = lying[n]
        x += (left + u - x) * k
        y = R(y + (it.y - v - y) * k * k - Math.sin(k * Math.PI) * 9)
      }
      trunk(b, R(x), y, wide, high, tone, { open: n === 3 && t > 1 ? 0.8 : 0 })
    }
    if (t === null) {
      trunk(b, it.x, it.y, 30, 20, 0, { rope: true })
      return
    }
    // The one with the rope has turned over and is pleased to be rid of it.
    trunk(b, it.x + 22, it.y, 30, 14, 0)
    b.line(ink, it.x - 4, it.y - 2, it.x + 8, it.y - 6, 4)
    b.line('#e8c99a', it.x - 4, it.y - 2, it.x + 8, it.y - 6, 2)
    thrown(it, b, t)
  },
}

// Down through the gap, on to the leather, and up on top of the heap.
function thrown(it, b, t) {
  const top = it.land.top
  for (const [n, [dx, tone, to]] of flung.entries()) {
    const u = t - gone - n * 0.28
    const x0 = it.x - 48 + dx
    if (u < 0) continue
    const [from, leather, heap] = [top + 20 * size, top + 28 * size, top + (n ? 16 : 15) * size]
    const falls = Math.sqrt((2 * (leather - from)) / G)
    const wide = 24 + n * 4
    if (u < falls) {
      trunk(b, R(x0), R(from + (G * u * u) / 2), wide, 16, tone)
      continue
    }
    const v = Math.sqrt(2 * G * (leather - heap + 26))
    const flight = (v + Math.sqrt(v * v - 2 * G * (leather - heap))) / G
    const k = Math.min(1, (u - falls) / flight)
    const s = k * flight
    const x = x0 + (it.land.left + 283 * size + to - x0) * k
    const lid = n === 1 ? Math.max(0, Math.sin(it.clap * Math.PI)) : 0
    trunk(b, R(x), R(k < 1 ? leather - v * s + (G * s * s) / 2 : heap), wide, 16, tone, { open: lid })
  }
}

function settle(it, w, before) {
  const [t, x, y] = [it.since, it.x - 50, it.y - 60]
  w.shake = Math.max(w.shake ?? 0, 0.22)
  const beat = Math.floor(t / 0.24)
  if (beat !== Math.floor(before / 0.24)) {
    w.noise(beat % 3 ? 'rubble' : 'thud', x + (beat % 2) * 40, y, { volume: 1 - t / 4 })
    for (const v of [0, 90, 170])
      w.puff({
        x: x + ((beat * 37) % 60) - 20,
        y: it.y - v,
        spread: 50,
        vy: -18,
        count: 4,
        life: 0.9,
        colors: ['#a08090', '#77708c', '#c9a0a8'],
      })
  }
  for (const [n] of flung.entries()) {
    const at = gone + n * 0.28 + 0.68
    if (before < at && t >= at) {
      w.play(it, n, { name: 'bellows', sound: 'puff', up: 120, aside: -48 })
      ring(w, it.land, it.x - 48, it.y - 88, { to: 24, lasts: 0.5 })
    }
  }
}

// One lid cannot stop clapping. It rests for a while and then remembers.
function applaud(it, w, dt) {
  if (it.since < 4) return
  it.clap = Math.max(0, it.clap - dt * (w.reduced ? 1.2 : 4.5))
  it.next -= dt
  if (it.clap || it.next > 0) return
  it.count = (it.count + 1) % 7
  it.clap = 1
  it.next = it.count ? 0.24 : 5.5
  const h = w.hero
  const [x, y] = [it.land.left + 285 * size, it.land.top + 16 * size]
  if (Math.abs(h.x - x) < 300 && Math.abs(h.y - y) < 260) w.noise('clap', x, y, { soft: true })
}

/** Its square is the one of the roped case, just inside the crawl. */
export const jam = (more = {}) => ({
  kind,
  id: 'gangway',
  sets: 'gangway',
  era: 'now',
  free: true,
  w: 34,
  h: 26,
  dx: 8,
  ...more,
})
