import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, hand, release } from '../../kit/parts/loads/load.js'
import { toward } from '../../kit/numbers.js'

// The slot in the cliff: a brass flap at its mouth, and far behind it the wedge that has kept the post waiting.
const R = Math.round
const ink = '#2b2b48'
const [brass, bright, deep] = ['#c9a08f', '#ffcc87', '#7c5a68']

const flapKind = {
  touchedBy: { bobbin: true, key: true },
  layer: 1,
  reach: 10,
  start: (it) => (it.open = 0),
  prompt: () => 'Knock',
  wants: () => null,
  use(it, w) {
    it.open = 0.5
    w.call('clank', it.x, it.y - 30, it, 260)
    return 'operate'
  },
  step(it, w, dt) {
    const pushed = w.boxes.some(
      (b) =>
        b.thing && b.left < it.x + 6 && b.right > it.x - 14 && b.bottom > it.y - it.h && b.top < it.y,
    )
    const h = w.hero
    const hers = Math.abs(h.x - it.x) < 18 && h.y > it.y - it.h && h.y < it.y + 4
    const was = it.open
    it.open = toward(it.open, pushed || hers ? 1 : 0, dt * (pushed || hers ? 5 : 2.4))
    if (was > 0 && !it.open) w.call('clank', it.x, it.y - 30, it, 260)
  },
  paint(it, { d }) {
    const [x, top] = [R(it.x), R(it.y) - it.h]
    // Its frame, screwed to the rock, and the flap that swings inwards.
    d(ink, x - 6, top - 7, 14, 9)
    d(brass, x - 5, top - 6, 12, 6)
    d(bright, x - 5, top - 6, 12, 1)
    d(ink, x - 6, it.y - 1, 14, 6)
    d(brass, x - 5, it.y, 12, 3)
    d(bright, x - 5, it.y, 12, 1)
    const angle = (it.open * Math.PI) / 2.15
    const [u, v] = [Math.sin(angle), Math.cos(angle)]
    const long = it.h - 3
    for (let n = 0; n < long; n++) {
      const [a, c] = [R(x + n * u), R(top + 1 + n * v)]
      d(ink, a - 2, c, 5, 2)
      d(n % 19 < 2 ? deep : brass, a - 1, c, 3, 1)
      d(bright, a - 1, c)
    }
  },
}
/** The flap over a slot, `h` high, its square the lowest open one. It gives way to everything. */
export const flap = (more) => ({ kind: flapKind, w: 12, h: 64, ...more })

const letters = (b, list) => {
  for (const [x, y, wide, tone, seal] of list) {
    b.d(ink, x - 1, y - 1, wide + 2, 8)
    b.d(tone, x, y, wide, 6)
    b.d('#cfbcc2', x, y + 5, wide, 1)
    b.d(seal, x + wide - 4, y + 1, 2, 2)
  }
}
const jam = still(40, 46, (b) => {
  const { d, line } = b
  letters(b, [
    [18, 6, 13, '#fff3e2', '#c57351'],
    [22, 13, 14, '#ead0b4', '#7c5a68'],
    [17, 19, 15, '#fff3e2', '#94a6d0'],
    [23, 25, 13, '#e6b7a4', '#c57351'],
    [18, 31, 16, '#fff3e2', '#7c5a68'],
    [21, 38, 14, '#ead0b4', '#94a6d0'],
  ])
  // A wedge as long as her arm, driven in from this side.
  for (let n = 0; n < 24; n++) {
    d(ink, n, 26 + R(n * 0.15), 1, 14 - R(n * 0.42))
    d('#a67a78', n, 27 + R(n * 0.15), 1, 12 - R(n * 0.42))
    d('#ead0b4', n, 27 + R(n * 0.15))
  }
  line('#7c5a68', 3, 33, 17, 33)
  d('#7c5a68', 0, 27, 2, 12)
  d(ink, 16, 2, 3, 24)
})

const paper = ['#fff3e2', '#ead0b4', '#e6b7a4', '#ead9d3']
const seconds = 1.15

const wedgeKind = {
  layer: 1,
  reach: 10,
  always: true,
  // What it has let through nobody takes out of the chute.
  fast: true,
  start(it) {
    it.has = null
    it.rolling = false
    it.ran = 0
    it.nudged = -9
  },
  prompt: (it, w) => (w.kept(it) ? null : 'Pull'),
  // With something in her hands she throws it.
  wants: () => null,
  use(it, w, h) {
    // Plant one pair under the handle, step back and brace with the other.
    const { print } = w.gear.tools.pocket
    if (h.ground && print && Math.abs(print.x - it.x) < 20 &&
        Math.abs(print.y - it.y) < 3 && h.x < print.x - 12 && h.y === it.y) {
      burst(it, w, null)
      return 'operate'
    }
    it.nudged = w.time
    w.call('creak', it.x, it.y - 12, it, 180)
    return 'locked'
  },
  seat(it) {
    // Down the chute it goes, in small hops.
    const u = Math.min(1, it.ran / seconds) ** 1.6
    const [x, y] = [it.x + 16, it.y - 6]
    const [to, down] = it.to
    return [R(x + (to - x) * u), R(y + (down - y) * u - 5 * Math.abs(Math.sin(u * 17)))]
  },
  step(it, w, dt) {
    if (it.rolling) return fall(it, w, dt)
    if (w.kept(it)) return
    for (const one of w.awake) {
      if (one.what === undefined || one === w.carried || one.land !== it.land) continue
      const near = Math.abs(one.x - it.x) < 22 && one.y > it.y - 44 && one.y < it.y + 4
      const speed = Math.hypot(one.vx ?? 0, one.vy ?? 0)
      if (!near || speed < 70 || w.time - it.nudged < 0.4) continue
      it.nudged = w.time
      // Something light only makes it groan.
      if ((one.weight ?? 1) < 2) w.call('creak', it.x, it.y - 12, it, 220)
      else return burst(it, w, one)
    }
  },
  paint(it, b, w) {
    if (w.kept(it)) return
    const age = w.time - it.nudged
    const shake = age < 0.3 && !w.reduced ? R(1.5 * Math.sin(age * 60)) : 0
    jam(b.ctx, it.x + 8 + shake, it.y)
    if (age < 3) {
      for (const x of [-22, -6]) {
        b.d(ink, it.x+x-4, it.y-3, 10, 3)
        b.d('#94a6d0', it.x+x-3, it.y-2, 7, 1)
      }
    }
  },
}

function burst(it, w, stone) {
  w.call('crack', it.x, it.y - 14, it, 320)
  w.puff({
    x: it.x,
    y: it.y - 14,
    count: 12,
    vy: -60,
    spread: 90,
    size: 2,
    gravity: 400,
    colors: [deep, brass],
  })
  w.puff({
    x: it.x + 14,
    y: it.y - 20,
    count: 20,
    vy: -90,
    spread: 110,
    size: 3,
    gravity: 170,
    life: 1.5,
    colors: paper,
  })
  done(w, it)
  it.rolling = true
  it.ran = 0
  if (stone) entrust(w, stone, it)
  w.glance(it.to[0], it.to[1] - 30, 2)
}

function fall(it, w, dt) {
  it.ran += dt
  const [x, y] = wedgeKind.seat(it)
  if (w.ticks % 14 === 0) w.noise('wood', x, y, { volume: 0.6 })
  if (it.ran < seconds) return
  const stone = it.has
  // A place that gives a load back takes its signal back as well, and this one is for good.
  it.rolling = false
  if (stone) release(w, stone)
  w.set(it.land, it.sets, true, true)
  if (stone) hand(w, stone, ...it.to)
  w.call('thud', x, y, it, 400)
  w.puff({
    x,
    y,
    wide: 14,
    count: 18,
    vy: -70,
    spread: 60,
    size: 2,
    gravity: 220,
    life: 1.2,
    colors: paper,
  })
}

/** It holds back the post in a chute until something heavy strikes it, which then goes down to `to` as well. */
export const wedge = (more) => ({ kind: wedgeKind, w: 22, h: 30, ...more })

const drift = still(60, 20, (b) =>
  letters(b, [
    [2, 13, 14, '#ead0b4', '#7c5a68'],
    [38, 13, 15, '#fff3e2', '#94a6d0'],
    [13, 11, 15, '#fff3e2', '#c57351'],
    [27, 10, 14, '#e6b7a4', '#7c5a68'],
    [20, 5, 14, '#ead9d3', '#c57351'],
  ]),
)
/** All the post that came down with it. */
export const heap = (more) => ({
  kind: {
    layer: -1,
    paint(it, b, w) {
      if (w.meets(it)) drift(b.ctx, it.x, it.y)
    },
  },
  w: 60,
  h: 20,
  ...more,
})
