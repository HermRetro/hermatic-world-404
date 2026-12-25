import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { sweep } from '../../kit/parts/movers/machinery.js'
import { prompts } from '../../words.js'
import { edgeOf } from '../parts/spot.js'

// A lily bud the size of a cart in the small water west of the trunk. Touched, it hums the first two notes of the
// tune it is waiting for. Whoever plays that tune is let in and carried up past the high boards, to a ledge on the
// bark that has no other way to it.
const R = Math.round
const [wide, opens, climbs, waits] = [58, 1.1, 74, 4]
/** Over the boards by the height of a low step, so that one gets in and nobody stumbles. */
const low = 7

const petals = ['#f3d9d0', '#d9a9ad', '#a9707f', '#694459']
const bud = still(66, 60, (b, w, h) => {
  const x = w / 2
  for (let v = 0; v < 50; v++) {
    const half = R(25 * Math.sin(Math.min(1, (v + 2) / 38) * 1.7) ** 0.9)
    b.d(ink, x - half - 1, h - 54 + v, 2 * half + 2, 1)
    for (let u = -half; u < half; u++) {
      const fold = Math.abs((((u / (half + 1)) * 3 + 9.5) % 2) - 1)
      b.d(petals[fold > 0.82 ? 3 : u < -half * 0.3 ? 0 : u < half * 0.4 ? 1 : 2], x + u, h - 54 + v)
    }
  }
  sepals(b, x, h, 25)
})
function sepals(b, x, h, half) {
  for (let u = -half; u <= half; u++) {
    const tall = 5 + R(8 * Math.abs(Math.sin(u * 0.21)))
    b.d(ink, x + u, h - 6 - tall, 1, tall + 6)
    b.d(u % 5 ? '#44634f' : '#6f8a5e', x + u, h - 5 - tall, 1, tall + 3)
  }
}
const behind = still(84, 44, (b, w, h) => {
  // The petals at the back stand up like the back of a chair.
  for (const [u, tall, lean] of [
    [-26, 26, -9],
    [26, 26, 9],
    [-12, 36, -4],
    [12, 36, 4],
    [0, 41, 0],
  ])
    petal(b, w / 2 + u, h, tall, lean, 9)
})
const front = still(84, 26, (b, w, h) => {
  for (const [u, tall, lean] of [
    [-31, 15, -10],
    [31, 15, 10],
    [-16, 11, -5],
    [16, 11, 5],
    [0, 9, 0],
  ])
    petal(b, w / 2 + u, h - 4, tall, lean, 11)
  sepals(b, w / 2, h + 3, 28)
})
function petal(b, x, y, tall, lean, half) {
  for (let v = 0; v < tall; v++) {
    const s = v / tall
    const wideHere = R(half * Math.sin(Math.PI * (0.22 + 0.76 * s)))
    const at = x + R(lean * s * s)
    b.d(ink, at - wideHere - 1, y - v - 2, 2 * wideHere + 2, 1)
    b.d(ink, at - wideHere - 1, y - v - 1, 2 * wideHere + 2, 1)
    b.d(petals[2], at - wideHere, y - v - 1, 2 * wideHere, 1)
    b.d(petals[s > 0.6 ? 0 : 1], at - wideHere, y - v - 1, R(wideHere * 1.4), 1)
  }
}

const kind = {
  layer: 4,
  reach: 34,
  keen: 220,
  start(it) {
    Object.assign(it, { open: 0, called: false, goes: 0, rests: 0, stood: 0, hums: null })
    it.foot = it.at = it.y
    it.top = edgeOf(it.land, it.to)
  },
  hear(it, w, { name }) {
    if (name !== 'tune:tide') return
    it.called = true
    it.rests = 0
  },
  prompt: (it, w) => (w.hero.ground === it ? null : it.open > 0.9 ? prompts.climbOn : prompts.touch),
  use(it, w, h) {
    if (it.open > 0.9) {
      if (Math.abs(h.y - it.y) > 40) return
      Object.assign(h, { x: it.x, y: it.y - low - 2, vx: 0, vy: 0 })
      w.noise('hop', it.x, it.y)
      return 'operate'
    }
    it.hums = { n: 0, at: w.time }
    return 'operate'
  },
  box: (it) =>
    it.open > 0.9 && {
      left: it.x - wide / 2,
      right: it.x + wide / 2,
      top: it.y - low,
      bottom: it.y,
      ledge: true,
    },
  step(it, w, dt) {
    if (it.hums && w.time >= it.hums.at) {
      w.play(it, it.hums.n, { name: 'lily', sound: 'glass-note', up: 50, range: 120 })
      it.hums = it.hums.n ? null : { n: 1, at: w.time + 0.42 }
    }
    const aboard = w.hero.ground === it
    const down = Math.abs(it.y - it.foot) < 0.5
    if (it.called) it.open = Math.min(1, it.open + dt / opens)
    else if (down) it.open = Math.max(0, it.open - dt / opens)
    // It waits for whoever got out up there, goes down, and shuts when nobody has come for a while.
    it.rests = aboard ? 0 : it.rests + dt
    if (it.rests > (down ? 12 : waits)) {
      if (down) it.called = false
      else it.goes = 1
    }
    // It lets her find her feet first.
    it.stood = aboard ? it.stood + dt : 0
    if (it.stood > 0.4 && it.open === 1) it.goes = -1
    if (!it.goes) return
    const goal = it.goes < 0 ? it.top + low : it.foot
    const left = Math.abs(goal - it.at)
    const step = Math.min(
      left,
      dt * Math.min(climbs, 14 + left * 2.4, 14 + Math.abs(it.at - it.foot) + 6),
    )
    it.at += Math.sign(goal - it.at) * step
    // Whoever stands on something stands at a whole pixel.
    if (R(it.at) !== it.y) sweep(w, it, it.x, R(it.at))
    if (w.ticks % 40 === 0) w.noise('creak', it.x, it.y, { soft: true })
    if (left < 0.5) it.goes = 0
  },
  light: (it) => (it.open > 0.5 ? { x: it.x, y: it.y - 16, radius: 40 } : null),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // Its stalk comes up out of the water, as long as it has to be.
    const foot = R(it.foot) + 40
    for (let v = y; v < foot; v += 2) {
      const u = R(3 * Math.sin((foot - v) * 0.035))
      b.d(ink, x + u - 4, v, 9, 2)
      b.d('#27443f', x + u - 3, v, 7, 2)
      b.d('#6f8a5e', x + u - 3, v, 2, 2)
    }
    if (it.open < 0.45) return void bud(b.ctx, x + breath(it, w, t), y + 3)
    behind(b.ctx, x, y - 2)
    b.d('#ffcc87', x - 10, y - 9, 20, 3)
    b.d('#fff3bb', x - 8, y - 10, 16, 1)
    emit(b.ctx, x, y - 14, 46, '#ffcc87', 0.7)
  },
  near(it, b) {
    if (it.open >= 0.45) front(b.ctx, R(it.x), R(it.y) + 4)
  },
}
const breath = (it, w, t) => (w.reduced || it.hums ? 0 : R(0.6 * Math.sin(t * 1.1)))

/** `to` is the row of the floor it carries her to. */
export const lily = (options) => ({ id: 'lily', kind, w: wide, h: 52, free: true, ...options })
