import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { ink } from '../../../art/brush.js'
import { frog } from '../../kit/parts/creatures/frog.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { brass } from '../pieces/metal.js'
import { named } from './house.js'

// Two tubs and one tap between them. It brings no water: it brings the water of the other tub. Whoever sits in
// the empty one is cross, and in the full one is as springy as a cushion.
const R = Math.round
const drawing = frog({ size: 2 }).kind
/** How high it sits in the dry tub, on an upturned bowl. */
const bowl = 18
/** Middles of the two tubs from the tap, half their width, how deep they are, how high the water gets. */
const [apart, half, deep, full] = [80, 44, 25, 15]
const pours = 2.6
const throws = Math.sqrt(2 * defaultMovement.gravity * 8.2 * size)

function tub(b, x, y, front) {
  const { d } = b
  if (!front) {
    d(ink, x - half, y - deep, 2 * half, deep - 4)
    d('#163a48', x - half + 2, y - deep + 2, 2 * half - 4, deep - 7)
    return
  }
  // White enamel gone green at the foot, a rim worn to the brass, four paws.
  for (let v = 0; v < deep - 6; v++) {
    const side = half - R((v / (deep - 6)) ** 3 * 9)
    d(ink, x - side - 1, y - deep + 4 + v, 2 * side + 2, 1)
    d(v < 3 ? '#cfeadb' : v < 14 ? '#9fc9bd' : '#5fa396', x - side, y - deep + 4 + v, 2 * side, 1)
    d('#e6f4ec', x - side + 5, y - deep + 4 + v, 3, 1)
    d('#3d7f7a', x + side - 9, y - deep + 4 + v, 9, 1)
  }
  d(ink, x - half - 4, y - deep, 2 * half + 8, 6)
  d(brass.light, x - half - 3, y - deep + 1, 2 * half + 6, 4)
  d('#ffcc87', x - half - 3, y - deep + 1, 2 * half + 6, 1)
  for (const u of [-half + 10, half - 16]) {
    d(ink, x + u - 1, y - 6, 9, 6)
    d(brass.body, x + u, y - 5, 7, 5)
    d(brass.rim, x + u, y - 5, 7, 1)
  }
}

function duck(b, x, y, dir) {
  b.disk(ink, x, y - 4, 7, 5)
  b.disk('#ffcc87', x, y - 4, 6, 4)
  b.d('#ed965b', x - 5, y - 2, 10, 2)
  b.disk(ink, x + dir * 4, y - 10, 5)
  b.disk('#ffcc87', x + dir * 4, y - 10, 4)
  b.d(ink, x + dir * 5, y - 11, 1, 2)
  b.d('#a45658', x + dir * 8 - (dir < 0 ? 2 : 0), y - 10, 3, 2)
}

const tubs = {
  touchedBy:{ bobbin:true,key:true },
  always: true,
  layer: -1,
  reach: 14,
  start(it, w) {
    // `right` is how much of the water stands on the toad's side.
    it.right = it.goal = w.kept(it) ? 1 : 0
    it.at = -9
  },
  prompt: () => 'Turn',
  use(it, w) {
    it.goal = 1 - it.goal
    it.at = w.time
    w.noise('ratchet', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    const rest = it.goal - it.right
    if (!rest) return
    it.right += Math.sign(rest) * Math.min(Math.abs(rest), dt / pours)
    w.hold('water', { id: it.id, gain: 0.5, x: it.x + (it.goal ? apart : -apart), y: it.y })
    if (it.right === it.goal) w.noise('gurgle', it.x + (it.goal ? -apart : apart), it.y)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { d } = b
    for (const side of [-1, 1]) {
      const u = x + side * apart
      tub(b, u, y, false)
      const part = side > 0 ? it.right : 1 - it.right
      const high = R(full * part)
      if (high < 1) continue
      const wave = w.reduced ? 0 : R(Math.sin(w.time * 2 + side))
      d('#2f7f97', u - half + 2, y - 6 - high, 2 * half - 4, high + 2)
      d('#a5f3ee', u - half + 2, y - 6 - high, 2 * half - 4, 1)
      d('#5fb7c6', u - 20 + wave * 3, y - 4 - high, 26, 1)
    }
    // The pipe from tub to tub, with the tap on its middle.
    d(ink, x - apart + half, y - 12, 2 * (apart - half), 9)
    d(brass.body, x - apart + half, y - 11, 2 * (apart - half), 7)
    d(brass.rim, x - apart + half, y - 11, 2 * (apart - half), 1)
    d(ink, x - 5, y - 30, 11, 22)
    d(brass.body, x - 4, y - 29, 9, 21)
    d(brass.rim, x - 4, y - 29, 1, 21)
    if (it.right !== it.goal)
      for (let n = 0; n < 4; n++) {
        const s = w.reduced ? n / 4 : (w.time * 2 + n / 4) % 1
        d('#a5f3ee', x + (it.goal ? 1 : -1) * R((s - 0.5) * 60), y - 8, 4, 2)
      }
    const a = Math.min(1, (w.time - it.at) * 1.6) * Math.PI
    const [u, v] = [Math.cos(a) * 11, Math.sin(a) * 4]
    b.line(ink, x - u, y - 33 - v, x + u, y - 33 + v, 5)
    b.line('#c4545c', x - u, y - 33 - v, x + u, y - 33 + v, 3)
    b.disk(ink, x, y - 33, 4)
    b.disk('#ffcc87', x, y - 33, 2)
    // The duck goes in on one side and comes out on the other.
    if (w.kept(it)) return
    const left = it.right < 0.5
    const swim = w.reduced ? 0 : 14 * Math.sin(w.time * 0.4)
    const sinks = left ? 1 - it.right * 2 : it.right * 2 - 1
    duck(
      b,
      R(x + (left ? -apart : apart - 26) + swim * sinks),
      y - 5 - R(full * sinks) - leap(it,w),
      swim > 0 ? 1 : -1,
    )
  },
  over(it, b) {
    for (const side of [-1, 1]) tub(b, R(it.x) + side * apart, R(it.y), true)
  },
}

// A little passenger shows what the soft side does before she steps onto it.
function leap(it,w) {
  if (it.right < 0.9) return 0
  if (w.reduced) return 16
  const flight = Math.min(1,((w.time-it.at)%3)/0.92)
  return R(4*flight*(1-flight)*60)
}

const cross = {
  always: true,
  layer: 0,
  start(it) {
    Object.assign(it, {
      mood: 'sit',
      dir: -1,
      squash: 0,
      puffed: 0,
      clock: 0,
      moodAt: 0,
      seed: 3,
      size: 2,
    })
    it.held = 0
    it.tongue = null
    it.rise = null
    it.y = it.homeY
  },
  box: (it) => ({ left: it.x - 15, right: it.x + 15, top: R(it.y) - 14, bottom: R(it.y), ledge: true }),
  step(it, w, dt) {
    const bath = named(it.land, 'tubs')
    const h = w.hero
    it.clock += dt
    const wants = bath.right > 0.1 ? 9 * bath.right : 0
    it.rise ??= wants
    const on = h.ground === it
    const soft = bath.right > 0.9
    it.squash = on ? Math.min(6, it.squash + dt * 60) : Math.max(0, it.squash - dt * 30)
    const bob = soft && !w.reduced ? Math.sin(w.time * 1.8) : 0
    w.glide(it, it.x, it.homeY - bowl - wants + bob)
    if (bath.goal !== it.was) {
      // It has something to say about that.
      if (it.was !== undefined) w.noise(bath.goal ? 'croak' : 'sigh', it.x, it.y - 8)
      it.was = bath.goal
      it.puffed = 1
    }
    it.puffed = Math.max(0, it.puffed - dt * 0.8)
    if (!on || h.low) {
      it.held = 0
      return
    }
    it.held += dt
    if (it.held < 0.08) return
    it.held = 0
    if (!soft) {
      if (!it.sulks || w.time - it.sulks > 1.5) w.noise('croak', it.x, it.y - 8, { soft: true })
      it.sulks = w.time
      return
    }
    Object.assign(h, { vy: -throws, ground: null, flung: true, coyote: 0, buffer: 0 })
    w.noise('spring', it.x, it.y)
    w.noise('croak', it.x, it.y - 8)
    w.puff({ x: it.x, y: it.y - 4, count: 14, wide: 30, vy: -120, spread: 60, life: 0.6, colors: ['#d8f4ff', '#a5f3ee'] }) // prettier-ignore
    it.puffed = 1
    done(w, bath, { x: it.x, y: it.y - 20 })
  },
  paint(it, b, w, t) {
    drawing.paint({ ...it, under: true }, b, w, t)
    const bath = named(it.land, 'tubs')
    // It has got used to the duck.
    if (w.kept(bath)) duck(b, R(it.x) + 5, R(it.y) - 13 + (it.squash > 2 ? 3 : 0), -1)
    else if (bath.right < 0.1) {
      b.d(ink, R(it.x) - 12, R(it.y) - 16, 6, 1)
      b.d(ink, R(it.x) - 13, R(it.y) - 17, 2, 1)
    }
  },
}

/** Both tubs with the tap in their middle, and the toad in the right one. */
export const toadBath = () => [
  { kind: tubs, id: 'tubs', w: 26, h: 38 },
  { kind: cross, id: 'toad', dx: apart, w: 26, h: 14, free: true },
]
