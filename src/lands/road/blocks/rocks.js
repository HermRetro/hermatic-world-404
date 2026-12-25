import { floorAt } from '../../../trails/atlas.js'
import { block, ground, open } from './block.js'
import { boulder } from './boulders.js'
import { places } from './places.js'

// The rockfall in the stream below the waterfall. The uppermost stone holds all the others. Leaned on from
// above for a second it lets go, and eleven stones lie down one after another and are steps.
const { left, right } = places.rocks
const R = Math.round
// Every stone: where it lies in the heap, how far over the road, how large it is.
const heap = [
  [1541, 13, 40, 40],
  [1552, 49, 30, 30],
  [1531, 77, 44, 42],
  [1505, 14, 36, 34],
  [1513, 46, 46, 42],
  [1497, 85, 34, 30],
  [1469, 13, 48, 46],
  [1480, 57, 40, 34],
  [1462, 84, 38, 30],
  [1436, 13, 32, 32],
  [1444, 43, 44, 44],
]
const small = [1432, 1459, 1491, 1525, 1557]
const [pebble, tiny] = [boulder(13, 17, 31), boulder(9, 17, 32)]
const step = (right - left) / heap.length
const turn = 0.16
const falls = 0.5
const lasts = turn * heap.length + falls
// Climbing the hill climbs the scale, twice round.
const tune = [0, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4]

const heapOf = heap.map(([x, up, w, h], n) => {
  const at = R(right - step * (n + 0.5))
  return { x, top: R(floorAt(x)) - up - h, at, rests: ground(at) - 4, h, draw: boulder(w, h, n + 1), n }
})

/** The eleven steps from the lowest to the highest, for whoever knows a knot under one of them. */
export const steps = heapOf.map(({ at, rests }) => ({ x: at, y: rests })).reverse()

// Where a stone is at `u` of the whole fall, and how much of it is over the ground.
function stoneAt({ x, top, at, rests, h, n }, u) {
  const own = Math.max(0, Math.min(1, (u * lasts - n * turn) / falls))
  const down = own * own
  const y = top + (rests - top) * down
  const over = x + (at - x) * own
  return { x: over, y, shown: Math.min(h, ground(over) + (own < 1 ? 2 : 4) - y), own }
}

// The stream finds its way through the heap and comes out wherever two stones meet.
const leaks = [
  [1524, 52, 34],
  [1487, 46, 30],
  [1455, 40, 24],
  [1427, 26, 22],
]
function seep(d, w, t, much) {
  for (const [n, [x, up, long]] of leaks.entries()) {
    const top = ground(x) - up
    const tall = R(long * much)
    d('#2d6f8a', x - 1, top, 4, tall)
    d('#409aaf', x, top, 2, tall)
    for (let k = 0; k < 3; k++) {
      const at = w.reduced ? k / 3 : (t * 1.3 + k / 3 + n * 0.17) % 1
      d(k ? '#8de8e4' : '#c4fff3', x + (k % 2), top + R(at * tall), 1, 4)
    }
  }
}

function lean(it, w, h, input, dt) {
  const near = h.x > right && h.x - right < 15 && h.ground && Math.abs(h.y - floorAt(h.x)) < 6
  if (it.since !== null) return
  if (!near || !input.left) {
    it.lean = Math.max(0, it.lean - 2 * dt)
    return
  }
  if (!it.lean) w.noise('creak', right, h.y - 20)
  const before = it.lean
  it.lean += dt
  if (Math.floor(before * 3) !== Math.floor(it.lean * 3)) {
    w.noise('scrape', right, h.y - 20, { soft: true })
    w.puff({ x: right - 4, y: h.y - 16, count: 3, vy: -8, colors: ['#4e596b', '#828084'] })
  }
  if (it.lean >= 1) open(w, 'rocks')
}

function tread(it, w) {
  const h = w.hero
  const n = h.ground && h.x > left && h.x < right ? Math.floor((h.x - left) / step) : -1
  if (n === it.under) return
  it.under = n
  if (n < 0 || Math.abs(h.y - floorAt(h.x)) > 6 || h.ride) return
  it.rung = { n, at: w.time }
  w.play(it, tune[n], {
    name: 'step-stone',
    sound: 'pluck',
    aside: steps[n].x - it.x,
    up: 26,
    range: 120,
  })
}

export const rocks = block({
  id: 'rocks',
  tall: 112,
  lasts,
  start(it) {
    it.lean = 0
    it.under = -1
    it.rung = null
  },
  push: lean,
  step(it, w) {
    if (it.since === Infinity) tread(it, w)
    // The one that holds the others is not quite at rest.
    else if (it.since === null && w.ticks % 420 === 0) w.noise('clack', right - 18, ground(right) - 40)
  },
  opens(it, w) {
    const down = Math.floor((it.since - falls * 0.92) / turn)
    if (down === it.down || down < 0 || down >= heap.length) return
    it.down = down
    const { at, rests } = heapOf[down]
    w.noise(down % 3 ? 'stone' : 'thud', at, rests)
    w.noise('splash', at, rests, { soft: true })
    w.shake = 0.12
    w.puff({
      x: at,
      y: rests,
      wide: 9,
      count: 9,
      vy: -70,
      spread: 50,
      colors: ['#8de8e4', '#c4fff3', '#409aaf'],
    })
  },
  paint(it, { ctx, d }, w, t, u) {
    if (!u) for (const [n, x] of small.entries()) (n % 2 ? tiny : pebble)(ctx, x, ground(x) - 15)
    for (const stone of [...heapOf].reverse()) {
      const { x, y, shown, own } = stoneAt(stone, u)
      const first = stone.n === 0 && !u
      // It rocks when nobody touches it, and gives way a little while she leans on it.
      const idle = first && !it.lean && !w.reduced && t % 3.5 < 0.16 ? -1 : 0
      const given = first ? -R(it.lean * 3) + (w.reduced || !it.lean ? 0 : R(Math.sin(t * 40) * 0.7)) : 0
      const sung = own === 1 && it.rung && steps.length - 1 - stone.n === it.rung.n
      const sinks = sung && w.time - it.rung.at < 0.16 ? 1 : 0
      stone.draw(ctx, x + idle + given, y + sinks, shown - sinks)
      if (sung && w.time - it.rung.at < 0.5) d('#c4fff3', stone.at - 5, y + sinks, 10)
    }
    if (u < 1) seep(d, w, t, 1 - u)
  },
})
