import { size } from '../../kit/tiles.js'
import { done } from '../../kit/parts/finds/done.js'
import { flies, stance, stands, stroke } from '../look/greatbird.js'
import { yOf } from '../squares.js'

// The Hill gets up. She is what all the others here are, only that a meadow has grown on her, and nobody has asked
// her for anything in all that time but the lark. While she is away (`land.kept.bird`) there is a nest where the
// Hill was; she comes back when somebody has been to see it and nobody looks.
const R = Math.round

/** Seconds after the lark has got to her. Between `rises` and `shakes` the meadow slides off. */
export const wakes = { peeps: 1, looks: 3.2, calls: 4.6, rises: 6.4, shakes: 8.6, turns: 10, sinks: 11, leaps: 11.5, gone: 14.2, ends: 18.6 } // prettier-ignore
// The second time she only looks who it is.
const glimpse = { tucks: 6.6, ends: 8.4 }
// How deep in the meadow she is: nothing to be seen, her head, all of her.
const [under, peeping] = [208, 104]
const heather = ['#8fae62', '#4d7a56', '#c98a9a', '#e4dc92', '#2c4a45']
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
const between = (t, from, to) => smooth((t - from) / (to - from))

const away = (land) => !!land.kept.bird
/** Whether she lies there and is a hill. */
export const lies = (land) => !away(land) && !(land.state.waking > wakes.rises)
/** How far the meadow has slid off her, from 0 to 1. With reduced motion it is gone at once. */
export const slid = (land, w) =>
  w.reduced ? 0 : between(land.state.waking ?? -1, wakes.rises, wakes.shakes)

function depthAt(it, w) {
  const { t } = it
  if (it.short && t > glimpse.tucks)
    return peeping + (under - peeping) * between(t, glimpse.tucks, glimpse.ends)
  if (w.reduced) return t < wakes.peeps ? under : t < wakes.rises ? peeping : 0
  if (t < wakes.rises) return under + (peeping - under) * between(t, wakes.peeps, wakes.looks - 0.4)
  return peeping * (1 - between(t, wakes.rises, wakes.shakes))
}

function stanceAt({ t, short }) {
  if (short && t > glimpse.tucks) return stance.asleep
  if (t < wakes.looks) return stance.asleep
  if (t < wakes.looks + 0.7) return stance.waking
  if (t > wakes.calls && t < wakes.calls + 1.1) return stance.calling
  if (t > wakes.rises && t < wakes.rises + 0.5) return stance.waking
  if (t > wakes.shakes && t < wakes.turns - 0.2) return stance.shaking
  if (t > wakes.sinks) return stance.crouched
  return stance.awake
}

// Leaves and heather, from somewhere on her back.
function shed(it, w, count, wild) {
  const x = it.x - 130 + ((w.ticks * 37) % 260)
  w.puff({ x, y: it.y - 60 - ((w.ticks * 13) % 90), vx: 30, vy: -40 - wild, spread: 90 + wild, count, life: 1.5, gravity: 210, size: 3, colors: heather }) // prettier-ignore
}
const gust = (it, w, count) =>
  w.puff({ x: it.x, y: it.y - 6, vx: -60, vy: -50, spread: 260, wide: 200, count, life: 1.4, gravity: 60, size: 2, colors: ['#d48a59', '#8fae62', '#fff3bb', '#c5a28c'] }) // prettier-ignore

/** Where she is in the air, so many seconds after she has let go of the ground. */
const rise = (u) => [60 * u + 165 * u * u, -96 - 60 * u - 52 * u * u]

// What is heard and thrown about when the time gets to it.
const far = { range: 4000 }
/** @type {[number, (it: any, w: any) => void][]} */
const happens = [
  [0.1, (it, w) => w.noise('great-breath', it.x, it.y, far)],
  [wakes.peeps, (it, w) => shed(it, w, 10, 0)],
  [wakes.calls, (it, w) => w.noise('lark', it.x, it.y - 150, { ...far, size: 2.6, volume: 1.2 })],
  [wakes.calls + 0.5, (it, w) => w.noise('great-bell', it.x, it.y - 150, { ...far, volume: 0.5 })],
]
/** @type {[number, (it: any, w: any) => void][]} */
const goes = [
  [wakes.rises, (it, w) => w.noise('great-breath', it.x, it.y, { ...far, volume: 1.2 })],
  [wakes.rises + 0.3, (it, w) => ((w.shake = 0.3), w.noise('bough', it.x, it.y, far))],
  [wakes.shakes, (it, w) => (w.noise('wings', it.x, it.y, far), shed(it, w, 26, 60))],
  [wakes.shakes + 0.5, (it, w) => (w.noise('rustle', it.x, it.y, far), shed(it, w, 26, 60))],
  [wakes.turns, (it, w) => w.noise('land', it.x, it.y, far)],
  [wakes.leaps, leap],
  ...[0.5, 0.95, 1.4, 1.85, 2.3].map(
    (u) =>
      /** @type {[number, (it: any, w: any) => void]} */ ([
        wakes.leaps + u,
        (it, w) => (w.noise('wings', it.x, it.y, { ...far, size: 1.8 }), gust(it, w, 14)),
      ]),
  ),
  [wakes.gone + 0.9, (it, w) => w.noise('knock', it.nest, it.y, far)],
  [wakes.gone + 1.2, (it, w) => w.noise('knock', it.nest, it.y, far)],
  [wakes.gone + 2.6, (it, w) => w.noise('knock', it.nest, it.y, far)],
]

function leap(it, w) {
  it.land.kept.bird = 'away'
  w.shake = 0.35
  gust(it, w, 40)
  w.noise('wings', it.x, it.y, { ...far, size: 1.8, volume: 1.2 })
  done(w, it)
}

const kind = {
  // Behind the meadow, so that she comes out of it.
  layer: -2,
  always: true,
  start(it) {
    it.t = -1
    it.nest = it.x + 200
    it.land.state.waking = -1
  },
  /** The lark has got to her. */
  asks(it, w) {
    if (it.t >= 0 || away(it.land)) return
    it.t = 0
    it.short = w.on(it.land, 'flown')
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.t < 0) {
      // Somebody has been at her nest, and is far enough off by now.
      const off = Math.hypot(h.x - it.nest, h.y - it.y)
      if (it.land.kept.bird === 'away' && off < 300) {
        it.land.kept.bird = 'seen'
        w.save()
      }
      if (it.land.kept.bird === 'seen' && off > 1000 && !w.gaze) {
        it.land.kept.bird = ''
        w.save()
        it.landed?.(it, w)
      }
      return
    }
    const before = it.t
    it.t += dt
    it.land.state.waking = it.short ? -1 : it.t
    for (const [at, what] of it.short ? happens : [...happens, ...goes])
      if (before < at && it.t >= at) what(it, w)
    if (it.t > wakes.shakes && it.t < wakes.turns && !it.short && w.ticks % 24 === 0) shed(it, w, 6, 30)
    if (it.short ? it.t < glimpse.ends - 0.4 : it.t < wakes.gone) w.glance(it.x, it.y - 6 * size, 0.3)
    else if (!it.short && it.t < wakes.ends) w.glance(it.nest, it.y - size, 0.3)
    if (it.t < (it.short ? glimpse.ends : wakes.ends)) return
    it.t = -1
    it.land.state.waking = -1
  },
  paint(it, { ctx }, w) {
    const { t } = it
    if (t < wakes.peeps || (!it.short && t > wakes.gone)) return
    const u = t - wakes.leaps
    if (u >= 0 && !it.short) {
      // Up and into the east, a stroke and a half in a second.
      const [dx, dy] = rise(w.reduced ? (u < 1.1 ? 0.7 : 1.5) : u)
      const now = [stroke.down, stroke.middle, stroke.up, stroke.middle][Math.floor(u * 8.8) % 4]
      return void flies(ctx, it.x + dx, it.y + dy, w.reduced ? stroke.glide : now)
    }
    const turned = t > wakes.turns
    const hop = turned && !w.reduced ? Math.max(0, 1 - ((t - wakes.turns - 0.16) / 0.16) ** 2) * 9 : 0
    const now = stanceAt(it)
    const shiver = now === stance.shaking && !w.reduced ? [0, 2, 0, -2][Math.floor(t * 18) % 4] : 0
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 300, yOf(-8), 600, it.y + 2 - yOf(-8))
    ctx.clip()
    stands(ctx, it.x + shiver, R(it.y + depthAt(it, w) - hop), now, !turned)
    ctx.restore()
  },
}

/** `landed(it, w)` is called when she has come home and there is a hill again. */
export const greatBird = (more = {}) => ({ kind, free: true, era: 'now', w: 1100, h: 480, ...more })
