import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { eighth } from '../../kit/tunes.js'
import { brass, dim, slab, wood } from '../furniture/piece.js'

// A booth between two houses, its shutter down since the street fell. Behind it stands a gramophone.

const R = Math.round
const S = Math.sin
const [wide, high] = [64, 47]
const front = { x: 9, y: 11, w: 46, h: 33 }

const booth = (tones, cloth) =>
  still(wide, high, (b) => {
    const { d } = b
    slab(b, 5, 6, wide - 10, high - 6, tones)
    for (const u of [5, wide - 9]) slab(b, u, 8, 4, high - 8, tones)
    // An awning of cloth in stripes, scalloped at its edge.
    d(ink, 0, 0, wide, 10)
    for (let u = 1; u < wide - 1; u++) {
      const stripe = Math.floor((u - 1) / 6.2)
      const long = 7 + ((u - 1) % 6.2 > 1 && (u - 1) % 6.2 < 5 ? 2 : 1)
      d(cloth[stripe % 2], u, 1, 1, long)
      d(cloth[2 + (stripe % 2)], u, 1, 1, 2)
    }
    d(ink, front.x - 1, front.y - 1, front.w + 2, front.h + 2)
    d('#2a1c38', front.x, front.y, front.w, front.h)
    d('#412a45', front.x, front.y + front.h - 12, front.w, 12)
    for (let u = 6; u < front.w; u += 8) d('#54364c', front.x + u, front.y + front.h - 12, 1, 12)
    d(ink, front.x, front.y + front.h - 13, front.w)
  })
const asleep = booth(dim, ['#4a3450', '#5c4a66', '#5a4260', '#6d5a78'])
const awake = booth(wood, ['#a9626a', '#cfc5d2', '#d08a80', '#f4e3d2'])

const player = still(34, 30, ({ d, disk }) => {
  d(ink, 3, 18, 22, 12)
  d('#6d3945', 4, 19, 20, 10)
  d('#9f514b', 4, 19, 20, 5)
  d(peach, 4, 19, 20)
  d(brass[3], 6, 25, 3, 2)
  d(ink, 6, 14, 15, 4)
  d('#403c58', 7, 15, 13, 2)
  for (let i = 0; i < 18; i++) {
    const half = 1.5 + (i / 18) ** 2 * 8
    const [x, y] = [9 + i, 13 - i * 0.35 - 2 * S((i / 18) * 3)]
    d(ink, x, y - half - 1, 2, 2 * half + 3)
    d('#8a5a3c', x, y - half, 1, 2 * half + 1)
    d('#e0a24f', x, y - half, 1, half)
    d(cream, x, y - half + 1)
  }
  disk(ink, 27, 8, 3, 9)
  disk('#5b2f4a', 27, 8, 2, 8)
})

// Four bars and a turn, on the voices of this land: a step of the scale for every eighth that has one.
/** @type {Record<number, number>} */
const melody = { 0: 2, 2: 1, 4: 2, 6: 3, 10: 1, 12: 2, 14: 3, 16: 5, 18: 4, 22: 3, 24: 2, 26: 3, 28: 2, 30: 1, 34: 0, 36: 1, 40: 2, 42: 0 } // prettier-ignore
const long = 48

const kind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.open = w.meets(it) ? 1 : 0
    it.beat = -1
    it.began = null
  },
  step(it, w, dt) {
    if (w.meets(it) && it.open < 1) {
      if (!it.open) w.noise('ratchet', it.x, it.y - 30)
      it.open = Math.min(1, it.open + dt / 1.4)
      if (it.open === 1) w.noise('clank', it.x, it.y - 40)
    }
    const plays = w.on(it.land, it.plays)
    if (!plays) return void (it.began = null)
    it.began ??= w.time
    const beat = Math.floor((w.time - it.began) / eighth)
    if (beat === it.beat) return
    it.beat = beat
    const note = melody[beat % long]
    if (note !== undefined)
      w.play(it, note, { name: 'waltz', sound: 'bell', up: 34, aside: 8, range: 200 })
  },
  light: (it) => (it.open > 0.2 ? { x: it.x, y: it.y - 24, radius: 50 * it.open } : null),
  paint(it, b, w, t) {
    const { d, ctx } = b
    const [x, y] = [R(it.x - wide / 2), R(it.y - high)]
    asleep(ctx, it.x, it.y)
    if (it.open) {
      ctx.globalAlpha = it.open
      awake(ctx, it.x, it.y)
      ctx.globalAlpha = 1
      const plays = it.began !== null
      player(ctx, it.x - 3, it.y - 4)
      const turn = plays && !w.reduced ? Math.floor(t * 6) % 4 : 0
      d('#ffb0c4', x + 20, y + 28, 6)
      d(cream, x + 18 + turn * 3, y + 28, 2)
      d(ink, x + 13, y + 34, 3, 2)
      d(brass[4], x + 12, y + 34 + [0, 1, 0, -1][turn], 2, 3)
      emit(ctx, it.x, it.y - 26, 52 * it.open, 0xffb070, 0.7 * it.open)
    }
    // The shutter rolls up under the awning.
    const down = R(front.h * (1 - it.open))
    for (let v = 0; v < down; v++) {
      const slat = (front.h - down + v) % 5
      d(slat === 4 ? ink : slat ? dim[2] : dim[4], x + front.x, y + front.y + v, front.w)
    }
    if (down) d(brass[1], x + wide / 2 - 4, y + front.y + down - 3, 8, 2)
  },
}
/** The booth. `when` its shutter goes up, `plays` is the signal of the key in its side. */
export const kiosk = (options) => ({ kind, w: wide, h: high, free: true, ...options })

// ---- who dances

const pane = { w: 13, h: 18 }

function couple({ d }, x, y, t, reduced) {
  // They turn on the spot: seen from the front, from the side, from the front.
  const a = reduced ? 0.6 : t * 2.1
  const apart = 2.6 * Math.cos(a)
  const sway = reduced ? 0 : R(1.4 * S(a / 2))
  for (const dress of [false, true]) {
    const side = dress ? -1 : 1
    const u = R(x + sway + side * apart)
    const top = y - (dress ? 13 : 14)
    d('#4b2338', u - 1, top, 3, 3)
    d('#4b2338', u - 1, top + 3, 3, 6)
    d('#4b2338', u - (dress ? 2 : 1), top + 7, dress ? 5 : 3, y - top - 7)
  }
  d('#4b2338', R(x + sway - 2), y - 10, 5, 1)
}

const dancing = {
  layer: -3,
  start: (it) => (it.lit = 0),
  step(it, w, dt) {
    const goal = w.meets(it) ? it.panes.length : 0
    it.lit += Math.max(-dt * 2, Math.min(dt * 1.6, goal - it.lit))
  },
  paint(it, b, w, t) {
    const { d, ctx } = b
    for (const [n, [col, up]] of it.panes.entries()) {
      // One window after the other.
      const k = Math.max(0, Math.min(1, it.lit - n))
      if (!k) continue
      const [x, y] = [R(it.x + col), R(it.y - up)]
      ctx.globalAlpha = k
      d('#ed965b', x, y - pane.h, pane.w, pane.h)
      d('#ffcc87', x + 1, y - pane.h + 1, pane.w - 2, 9)
      couple(b, x + 6, y, t + n * 1.7, w.reduced)
      d(ink, x, y - 11, pane.w)
      ctx.globalAlpha = 1
      emit(ctx, x + 6, y - 9, 22 * k, 0xffb070, 0.5 * k)
    }
  },
}
/** Couples behind the windows of houses. `panes` are `[x, up]`, their lower left corners from the foot of this. */
export const dancers = (options) => ({ kind: dancing, w: 220, h: 110, free: true, ...options })
