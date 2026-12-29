import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { speck } from '../../kit/paint/raster.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { lampLit } from '../fold.js'
import { answered, touched } from '../puzzles/answer.js'
import { righted } from '../puzzles/as-it-was.js'

// The one lamp. When it is out it takes fire from a stick, or from fireflies: they come from everywhere to
// whoever sits still beside it in the dark, and settle in its pane.
const R = Math.round
const S = Math.sin
const own = lamp({ look: 'street', radius: 150, when: lampLit })
const base = own.kind
const pane = -56
const [many, near, needed] = [16, 60, 3]
const [flown, back] = [1.4, 5]

const beside = (it, h) => h.sit > 0.3 && Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 40

function lightUp(it, w, by) {
  const { land } = it
  it.by = by
  land.state.swell = 1
  w.puff({
    x: it.x,
    y: it.y + pane,
    vy: -40,
    spread: 34,
    count: 12,
    glow: true,
    colors: by === 'flies' ? ['#eeff78', '#fff3bb'] : ['#ffdd87', '#ff8051', '#ffe78e'],
  })
  if (land.kept.hill === 8) return righted(land, w, 'lamp', it)
  // From now on it is hers, and burns in every hill.
  w.set(land, 'lamp', true, true)
  answered(land, w, it)
}

function gather(it, w, dt) {
  const { rounds = 0 } = it.land.state
  const lit = lampLit(w)
  // Who has gone by twice without an idea sees the first of them already there.
  const early = it.land.kept.hill === 2 && rounds > 1 ? 0.34 : 0
  // A cold light attracts the insects just as it does the moths.
  // Only a cluster close enough to the glass will stay.
  const pool =
    !lit &&
    w.gear.tools.pocket.lights().find((point) => Math.hypot(point.x - it.x, point.y - it.y - pane) < 48)
  const calls = !lit && (beside(it, w.hero) || !!pool)
  it.lure = pool || null
  const goal = lit ? 0 : calls ? 1 : early
  // They stay in the pane until the flame is as bright as they are.
  const pace = lit ? 1 : goal > it.swarm ? (pool && !beside(it, w.hero) ? 0.62 : 1) / needed : 0.5
  it.swarm += Math.max(-pace * dt, Math.min(pace * dt, goal - it.swarm))
  if (calls && Math.floor(it.swarm * 5) > it.heard) {
    it.heard = Math.floor(it.swarm * 5)
    w.play(it, Math.min(4, it.heard), { name: 'glint', sound: 'glass-note', up: 66, range: 120 })
  }
  if (!calls) it.heard = 0
  if (!lit && it.swarm >= 1) lightUp(it, w, 'flies')
}

const kind = {
  ...base,
  always: true,
  reach: 4,
  start(it, w) {
    base.start(it, w)
    Object.assign(it, { swarm: 0, heard: 0, opened: -9, by: null })
  },
  step(it, w, dt) {
    const { state } = it.land
    base.step(it, w, dt)
    // Its light goes down with the light on the small house.
    if (w.time - Math.max(state.fright ?? -9, state.nod ?? -9) < 1) it.level = Math.min(it.level, 0.4)
    if (w.here(it)) state.swell = Math.max(0, (state.swell ?? 0) - dt / 1.8)
    gather(it, w, dt)
  },
  cold: (_, w) => !lampLit(w),
  kindle(it, w) {
    if (lampLit(w)) return false
    lightUp(it, w, 'fire')
    return true
  },
  prompt: () => 'Open',
  use(it, w) {
    it.opened = w.time
    w.call('creak', it.x, it.y + pane, it, 120)
    touched(it.land, w, it)
    return 'operate'
  },
  paint(it, b, w, t) {
    const side = it.name === 'lamp-turned' ? -1 : 1
    const tip = it.x + side * 32
    const under = it.y - 53
    b.line('#11172f', it.x, it.y - 36, tip, under, 3)
    b.line('#76484c', it.x, it.y - 36, tip, under)
    b.line('#11172f', it.x, under, tip + side * 7, under, 3)
    b.line('#ad7061', it.x, under, tip + side * 6, under)
    b.d('#ffcc87', tip - 1, under, 3)
    base.paint(it, b, w, t)
    const [x, y] = [R(it.x), R(it.y) + pane]
    const { swell = 0 } = it.land.state
    if (swell && it.level > 0.5) {
      const more = w.reduced ? (swell > 0.4 ? 0.7 : 0) : S(Math.PI * swell)
      emit(b.ctx, x, y, 150 + 110 * more, undefined, 0.9 * more)
    }
    flies(it, b, x, y, w)
    moth(it, b, x, y, w)
  },
}

function flies(it, b, x, y, w) {
  if (it.swarm <= 0) return
  const shown = Math.ceil(many * Math.min(1, it.swarm * 1.6))
  // Without motion they are nearer every time one looks.
  const part = w.reduced ? Math.floor(it.swarm * 5) / 5 : it.swarm
  const now = w.reduced ? 0 : w.time
  const spread = it.level > 0.05 ? 0 : (1 - part) ** 1.3
  for (let n = 0; n < shown; n++) {
    const far = (30 + 130 * speck(n, 3)) * spread + 3 * speck(n, 5)
    const a = speck(n, 1) * 6.28 + now * (0.5 + speck(n, 2)) * (n % 2 ? 1 : -1)
    const u = x + (it.lure ? (it.lure.x - x) * spread : 0) + far * Math.cos(a) + 4 * S(now * 2 + n)
    const v = y + (it.lure ? (it.lure.y - y) * spread : 0) + far * 0.55 * S(a) + 3 * S(now * 1.7 + 2 * n)
    if (S(now * 3 + n * 2) < -0.55) continue
    b.d('#eeff78', u, v, 2, 2)
    b.d('#fff3bb', u, v)
    if (n % 3 === 0) emit(b.ctx, u, v, 22, 0xeeff78, 0.8)
  }
  if (it.swarm > 0.5) emit(b.ctx, x, y, 90 * it.swarm, 0xeeff78, it.swarm)
}

/** A moth that had slept behind the pane. By lamplight it comes back, in the dark it is offended. */
function moth(it, b, x, y, w) {
  const u = w.time - it.opened
  if (u > back || w.reduced) return
  const away = Math.min(1, u / flown)
  if (u < 0.5) {
    b.d('#11172f', x + 6, y - 5, 7, 12)
    b.d('#62769a', x + 7, y - 4, 5, 10)
  }
  const home = it.level > 0.5 ? Math.max(0, (u - flown) / (back - flown)) : 0
  if (!home && away === 1) return
  const far = home ? 1 - home : away
  const a = u * 3.4
  const wing = Math.floor(u * 9) % 2 ? 3 : 1
  const [p, q] = [x + 60 * far * Math.cos(a * 0.7), y - 30 * far + 14 * S(a)]
  b.d('#bccbd6', p - wing, q - 1, wing, 2)
  b.d('#bccbd6', p + 1, q - 1, wing, 2)
  b.d('#62769a', p, q - 1, 1, 3)
}

export const hillLamp = [
  at(146, 19, { ...own, kind, id: 'lamp', page: ['now', 'tall'] }),
  at(134, 19, { ...own, kind, id: 'lamp-turned', page: 'turned' }),
]
