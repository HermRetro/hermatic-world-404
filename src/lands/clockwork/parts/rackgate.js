import { still } from '../../kit/paint/decor.js'
import { bar, casing, chain, cog, dust } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { drawArrow } from '../look/wheel.js'
import { wayOf } from './train.js'

// A gate on a toothed rack. The wheel beside it lifts it by one square with every beat it turns right, and a pawl
// holds it, so that whatever has been wound stays wound. On its other side is a crank, for whoever came round by
// the dial and stands behind it: once pushed it goes round by itself until the gate is up.
const R = Math.round
const ink = '#17101c'
const tall = 80
const notch = 16

const panel = still(34, tall, ({ d }) => {
  // The rack, towards the wheel.
  d(ink, 2, 0, 8, tall)
  d('#8a4d45', 4, 0, 5, tall)
  for (let y = 1; y < tall; y += 6) {
    d(ink, 0, y - 1, 5, 5)
    d('#d98a52', 1, y, 4, 3)
    d('#ffcc87', 1, y, 4, 1)
  }
  for (const x of [11, 18, 25]) {
    d(ink, x - 1, 0, 6, tall - 4)
    d('#605878', x, 0, 4, tall - 4)
    d('#a9a2c0', x, 0, 1, tall - 4)
    d(ink, x, tall - 4, 4, 2)
    d(ink, x + 1, tall - 2, 2, 2)
  }
  for (const y of [6, 38, 66]) {
    d(ink, 8, y - 1, 24, 8)
    d('#3a3656', 9, y, 22, 6)
    d('#8a84a6', 9, y, 22, 2)
    d('#efc49a', 9, y, 22, 1)
    for (const x of [12, 19, 26]) d(ink, x, y + 3, 2, 2)
  }
})

/** One notch up, and the pawl falls in. */
function wind(it, w) {
  if (it.notches * notch >= tall) return
  it.notches++
  it.jolt = 0.2
  w.noise('ratchet', it.x, it.y - 60, { pitch: 0.9 + it.notches * 0.06 })
  dust(w, it.x, it.y - it.lifted, 10, 4)
}

const crank = { x: 18, up: 32, long: 7 }

const kind = {
  layer: -1,
  reach: 16,
  sign: { x: crank.x, y: 26 },
  prompt: (it, w) => (!it.runs && it.notches * notch < tall && w.hero.x > it.x ? 'Wind' : null),
  // Before the cord of the lift, which hangs beside it and is there for later.
  first: () => 12,
  use(it, w) {
    it.runs = true
    return 'operate'
  },
  mark: (it) => (it.lifted < tall / 2 ? 'left' : null),
  start(it, w) {
    it.notches = w.kept(it) ? tall / notch : 0
    it.lifted = it.notches * notch
    it.jolt = 0
    it.turning = 0
    it.runs = false
  },
  box: (it) =>
    it.lifted >= tall
      ? null
      : { left: it.x - 8, right: it.x + 8, top: it.y - tall, bottom: it.y - it.lifted },
  step(it, w, dt) {
    it.wheels ??= it.land.things.find((one) => one.name === it.by)
    it.jolt = Math.max(0, it.jolt - dt)
    const second = Math.floor(w.time)
    if (second !== it.second) {
      it.second = second
      const way = wayOf(it.wheels, it.wheel)
      it.turning = way
      if (way > 0) wind(it, w)
    }
    if (it.runs && !it.jolt && w.ticks % 36 === 0) wind(it, w)
    const goal = it.notches * notch
    if (it.lifted < goal) {
      it.lifted = w.reduced ? goal : Math.min(goal, it.lifted + 90 * dt)
      if (it.lifted >= tall) {
        w.noise('clank', it.x, it.y - tall)
        done(w, it, { y: it.y - tall })
      }
    }
  },
  paint(it, b, w) {
    const [x, foot] = [R(it.x), R(it.y)]
    const head = foot - 2 * tall - 6
    // Two posts and a beam: here it goes up, and there is room for it.
    b.d('#1b141d', x - 8, head + 10, 17, foot - head - 10)
    for (const u of [-12, 9]) {
      b.d(ink, x + u - 1, head, 6, foot - head)
      b.d('#3a3656', x + u, head, 4, foot - head)
      b.d('#8a84a6', x + u, head, 1, foot - head)
      for (let y = head + 14; y < foot; y += 16) b.d(ink, x + u + 2, y, 1, 2)
    }
    const shake = it.jolt > 0 && !w.reduced ? 1 : 0
    const y = foot - R(it.lifted) + shake
    chain(b, x + 3, head + 6, y - tall + 4, it.lifted)
    panel(b.ctx, x - 1, y)
    casing(b, x - 17, head - 8, 35, 16, 'iron')
    cog(6, 'brass')(b, x + 3, head, it.lifted / 6)
    // The pawl lies on the rack, and lifts for every tooth.
    bar(b, ink, x - 24, foot - 74, x - 13, foot - 66 - 3 * shake, 5)
    bar(b, '#ffcc87', x - 24, foot - 74, x - 13, foot - 66 - 3 * shake, 2)
    // The crank goes round once for every notch.
    const a = 0.7 + (it.lifted / notch) * 2 * Math.PI
    const [hub, up] = [x + crank.x, foot - crank.up]
    const [gripX, gripY] = [R(hub + crank.long * Math.cos(a)), R(up + crank.long * Math.sin(a))]
    b.d(ink, x + 10, up - 4, 12, 8)
    b.d('#605878', x + 11, up - 3, 10, 6)
    b.d('#a9a2c0', x + 11, up - 3, 10, 1)
    bar(b, ink, hub, up, gripX, gripY, 5)
    bar(b, '#d98a52', hub, up, gripX, gripY, 3)
    b.d(ink, gripX - 3, gripY - 3, 7, 7)
    b.d('#ffcc87', gripX - 2, gripY - 2, 5, 5)
    b.d(ink, x - 14, foot - 2, 29, 3)
    b.d('#8a84a6', x - 13, foot - 2, 27, 1)
    drawArrow(b, x + 1, head - 18, it.turning, true)
  },
}

/** `by` is the name of a train and `wheel` the name of the one of its wheels that lifts it. */
export const rackGate = (more) => ({ kind, w: 32, h: tall, free: true, ...more })
