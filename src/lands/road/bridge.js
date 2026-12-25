import { floorAt } from '../../trails/atlas.js'
import { ink, rose, peach, cream } from '../../art/brush.js'

// The rope bridge over the lake. Every plank has a note of its own, and whoever jumps on it is answered from below.
const first = 173
const gap = 22
const R = Math.round
const water = 288
/** The eight planks that sound, from the west: the middle of each. Their notes are 0 to 7. */
export const planks = Array.from({ length: 8 }, (_, n) => first + n * gap)
const [left, right] = [first - gap / 2, planks[7] + gap / 2]

/** Which plank lies under a place on the bridge, or -1. */
export const plankAt = (x) => (x >= left && x < right ? Math.floor((x - left) / gap) : -1)

/**
 * Lets the plank under somebody sound. The call is `plank` with its `note`, for whoever listens there.
 * @param {any} w
 * @param {number} x
 * @param {{ loud?: number, by?: any }} [how]
 */
export function sounds(w, x, { loud = 1, by } = {}) {
  const n = plankAt(x)
  const bridge = w.lands.get('road').things.find(({ kind }) => kind === spans)
  if (n < 0 || !bridge) return
  bridge.rung[n] = w.time
  const at = planks[n]
  w.play(bridge, n, {
    name: 'plank',
    sound: 'pluck',
    aside: at - bridge.x,
    up: bridge.y - floorAt(at) + 46,
    range: 220 * loud,
    ...(by && { by }),
  })
}

// ---- the fish

// One answers the first jump, two the second. The third time one comes up that has been waiting for years for
// somebody to do this properly.
const answers = [
  { rises: 38, wide: 24, size: 1 },
  { rises: 62, wide: 32, size: 1 },
  { rises: 112, wide: 46, size: 2 },
]
function answer(it, w, h) {
  if (w.time - it.asked > 5) it.jumps = 0
  it.asked = w.time
  const n = Math.min(it.jumps, 2)
  it.jumps = n === 2 ? 0 : n + 1
  const many = n === 1 ? 2 : 1
  for (let i = 0; i < many; i++) {
    const way = h.dir * (i % 2 ? -1 : 1)
    const x = Math.max(196, Math.min(312, h.x + way * (18 + i * 14)))
    it.fish.push({ ...answers[n], x, way, at: w.time + 0.3 + i * 0.22, from: false, down: false })
  }
}

const flight = ({ rises }) => 0.42 + rises / 170
function placeOf(one, w) {
  const u = (w.time - one.at) / flight(one)
  const x = one.x + one.way * one.wide * (u - 0.5)
  return { u, x, y: water - one.rises * 4 * u * (1 - u) }
}

function plunge(w, { x, y }, size) {
  w.noise('splash', x, y, { size, volume: 0.35 + size * 0.2 })
  w.puff({
    x,
    y: water,
    vy: -46 * size,
    spread: 26 * size,
    wide: 4 * size,
    count: 5 + 6 * size,
    gravity: 260,
    life: 0.6,
    floor: water + 3,
    colors: ['#a5f3ee', '#5fb7c6', cream],
  })
}

function swim(it, w) {
  for (const one of it.fish) {
    const { u, x } = placeOf(one, w)
    if (u >= 0 && !one.from) {
      one.from = true
      plunge(w, { x, y: water }, one.size)
    }
    if (u < 1 || one.down) continue
    one.down = true
    plunge(w, { x, y: water }, one.size)
    it.circles.push({ x, at: w.time, size: one.size })
  }
  if (it.fish.length) it.fish = it.fish.filter((one) => !one.down)
  if (it.circles.length) it.circles = it.circles.filter(({ at }) => w.time - at < 1.6)
}

// Nose, body and tail along its way through the air.
function leaping({ d, disk }, one, { u, x, y }) {
  const { size, way } = one
  const slope = (2 * u - 1) * 1.3
  const at = (n) => [R(x + way * n), R(y + n * slope)]
  const [body, back, belly] = size > 1 ? ['#5d7f8c', '#30546a', peach] : ['#c86d5d', '#98544e', peach]
  const long = 5 * size
  for (let n = -long; n <= long; n++) {
    const [u, v] = at(n)
    const half = R((size * 2 + 1) * Math.sqrt(1 - (n / (long + 1)) ** 2) * 0.8)
    d(ink, u, v - half - 1, 1, 2 * half + 3)
  }
  for (let n = -long; n <= long; n++) {
    const [u, v] = at(n)
    const half = R((size * 2 + 1) * Math.sqrt(1 - (n / (long + 1)) ** 2) * 0.8)
    d(body, u, v - half, 1, 2 * half + 1)
    d(back, u, v - half, 1, size)
    d(belly, u, v + half, 1, 1)
  }
  const [a, b] = at(long - size - 1)
  d(cream, a, b - 1, size, size)
  d(ink, a, b - 1)
  const [p, q] = at(-long - 2)
  disk(ink, p, q, 2 * size + 1)
  d(body, p - size, q - 2 * size, 2 * size, size)
  d(body, p - size, q + size, 2 * size, size)
}

// ---- both

const spans = {
  start(it) {
    Object.assign(it, { on: -1, stood: false, jumps: 0, asked: -9, fish: [], circles: [], rung: [] })
  },
  step(it, w) {
    const h = w.hero
    const near = Math.abs(h.y - floorAt(h.x)) < 6 && !h.ride
    const stands = near && !!h.ground
    const on = stands ? plankAt(h.x) : -1
    if (on >= 0 && (on !== it.on || !it.stood)) sounds(w, h.x, { loud: it.stood ? 1 : 1.4 })
    if (it.stood && !h.ground && h.vy < -120 && plankAt(h.x) >= 0) answer(it, w, h)
    it.stood = stands
    it.on = on
    // Nell crosses the planks slowly, stopping at each knot.
    it.nell ??= it.land.things.find((one) => one.name === 'nell')
    const nell = it.nell
    const board = nell && !nell.away && Math.abs(nell.y - floorAt(nell.x)) < 8 ? plankAt(nell.x) : -1
    if (board >= 0 && nell.walking && board !== it.board && board !== on)
      sounds(w, nell.x, { loud: 0.6, by: nell })
    it.board = board
    swim(it, w)
  },
  paint(it, { d }, w) {
    for (const { x, at, size } of it.circles) {
      const wide = R((w.time - at) * 22 * size) + 3
      d('#a5f3ee', x - wide, water, R(wide * 0.6), 1)
      d('#a5f3ee', x + R(wide * 0.4), water, R(wide * 0.6), 1)
      d('#5fb7c6', x - R(wide * 0.6), water + 2, R(wide * 1.2), 1)
    }
  },
  // Her foot is on it: the light along its edge shivers for as long as it sounds.
  atop(it, b, w) {
    for (const [n, at] of it.rung.entries()) {
      const age = w.time - (at ?? -9)
      if (age > 0.5) continue
      b.ctx.globalAlpha = 1 - age / 0.5
      for (let x = planks[n] - 9; x <= planks[n] + 9; x++) b.d(cream, x, R(floorAt(x)), 1, 1)
      b.d(rose, planks[n] - 9, R(floorAt(planks[n])) + 6, 19, 1)
      b.ctx.globalAlpha = 1
    }
    for (const one of it.fish) {
      const place = placeOf(one, w)
      if (place.u > 0 && place.u < 1) leaping(b, one, place)
    }
  },
}

export const bridge = { kind: spans, id: 'bridge', x: 250, y: 239, w: 180, h: 40 }
