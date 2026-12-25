import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { spring as settle } from '../../kit/parts/movers/machinery.js'

const R = Math.round
const throwOf = (squares) => Math.sqrt(2 * defaultMovement.gravity * squares * size)

// Where the net hangs at x, before anybody lies in it. Between the two sides of its hole there is nothing.
function rest(it, x) {
  const u = x - (it.x - it.w / 2)
  if (u < 0 || u > it.w) return null
  if (it.hole && x > it.from && x < it.to) return null
  const t = u / it.w
  return it.y + it.rise * t + 4 * it.sag * t * (1 - t)
}

// A foot presses it down, the more the farther it is from where the net is tied.
function dent(it, x) {
  if (!it.deep) return 0
  const u = (x - (it.x - it.w / 2)) / it.w
  const near = Math.max(0, 1 - Math.abs(x - it.at) / 46)
  return it.deep * near * near * (3 - 2 * near) * Math.min(1, 6 * Math.min(u, 1 - u))
}

// The mesh hangs under a thick rope and gets darker downwards. `left` is where it begins, `down` what is added to
// its height.
function mesh(it, b, left, down) {
  const home = R(it.x - it.w / 2)
  for (let u = 0; u < it.w; u++) {
    const at = netKind.floor(it, home + u)
    if (at === null) continue
    const [x, y] = [left + u, R(at) + down]
    const n = u % 14
    b.d('#8a5a4c', x, y + (n < 7 ? 3 + n : 17 - n), 1, 2)
    b.d('#6d4a4c', x, y + (n < 7 ? 17 - n : 3 + n), 1, 2)
    if (n % 7 === 0) b.d('#452b3e', x, y + 9, 2, 3)
    b.d(ink, x, y - 1, 1, 5)
    b.d(u % 6 < 4 ? '#d48a59' : '#8a5a4c', x, y, 1, 3)
    if (u % 6 < 3) b.d('#ffcc87', x, y, 1, 1)
    b.d('#452b3e', x, y + 17, 1, 2)
  }
}
// Room above its left end, for a net that rises to the right.
const high = 40
function still(it) {
  const image = canvas(it.w + 2, high + R(it.sag) + Math.max(0, R(it.rise)) + 24)
  const { deep } = it
  it.deep = 0
  mesh(it, brush(image.getContext('2d'), 5), 0, high - R(it.y))
  it.deep = deep
  return image
}

const netKind = {
  layer: -1,
  grip: 1,
  start(it) {
    it.deep = it.deepV = it.due = 0
    it.at = it.x
    const left = it.x - it.w / 2
    if (it.hole) [it.from, it.to] = it.hole.map((col) => left + col * size)
  },
  floor: (it, x) => {
    const y = rest(it, x)
    return y === null ? null : y + dent(it, x)
  },
  floorAt: { kind: 'boards' },
  // It throws whoever falls into it, once: what comes down from that is too slow to be thrown again.
  landed(it, w, h, speed) {
    it.at = h.x
    it.deepV += speed * 0.4
    const back = throwOf(it.power)
    w.call('ropes', h.x, h.y, it, 160)
    if (speed < back * 1.25 || h.low) return
    // Only once she has come to rest in it: until then the ground takes her swing away.
    it.due = back
  },
  step(it, w, dt) {
    const h = w.hero
    const on = h.ground === it
    if (it.due && on) Object.assign(h, { vy: -it.due, ground: null, flung: true })
    it.due = 0
    if (on) it.at += Math.max(-300 * dt, Math.min(300 * dt, h.x - it.at))
    settle(it, 'deep', on ? 5 : 0, dt, 260, 9)
    it.deep = Math.max(-6, Math.min(14, it.deep))
  },
  paint(it, b) {
    const left = R(it.x - it.w / 2)
    const right = left + it.w
    // As long as nobody lies in it, it is always the same picture.
    if (Math.abs(it.deep) > 0.4) mesh(it, b, left, 0)
    else {
      it.still ??= still(it)
      b.ctx.drawImage(it.still, left, R(it.y) - high)
    }
    if (it.hole)
      for (const [x, way] of [
        [it.from, -1],
        [it.to, 1],
      ])
        for (let n = 0; n < 5; n++) {
          const y = R(rest(it, x + way))
          const long = 4 + ((n * 5) % 7)
          b.line('#8a5a4c', x + way * 2, y + 1 + n * 4, x - way * (long * 0.6), y + 3 + n * 4 + long, 1)
          b.d('#ffcc87', x - way * (long * 0.6), y + 3 + n * 4 + long, 1, 1)
        }
    // Every end is tied to something: to the rock beside it, or to ropes from above.
    for (const [x, way, up] of [
      [left, 1, it.held?.[0]],
      [right - 1, -1, it.held?.[1]],
    ]) {
      const y = R(rest(it, x + way) ?? it.y)
      b.d(ink, x - 3, y - 4, 7, 9)
      b.d('#6b7ba6', x - 2, y - 3, 5, 7)
      b.d('#dfe3da', x - 2, y - 3, 3, 2)
      if (!up) continue
      b.line('#452b3e', x, y - 3, x, y - up * size, 3)
      b.line('#d48a59', x, y - 3, x, y - up * size, 1)
    }
  },
}

/**
 * A net to fall into: it bends, holds whoever lies in it and throws her up once. She can walk on it, and drop
 * through it like through boards. Its square is the one over its left end.
 *
 * - `long` squares, `rise` squares its right end lies lower, `sag` squares it hangs through
 * - `power` squares it throws her
 * - `hole` from and to which of its squares there is nothing
 * - `held` how many squares above each end its rope is tied; 0 is a ring in the rock beside it
 */
export const net = ({ long, rise = 0, sag = 2, power = 2, ...more }) => ({
  kind: netKind,
  power,
  w: long * size,
  h: 4,
  dx: ((long - 1) * size) / 2,
  free: true,
  ...more,
  rise: rise * size,
  sag: sag * size,
})
