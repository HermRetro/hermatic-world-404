import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { doors, spot } from './dial.js'
import { niches } from './niches.js'

// Twelve round doors, one at each hour. The one the hour hand points at stands open, and somebody or something is at
// home there. Whoever stands at the end of the hand is near enough to be impolite.
const R = Math.round
const ink = '#17101c'
const inner = 14
const swings = 0.5

const hourOf = (w) => Math.floor(w.sky.clock()) % 12
/** The middle of a door. */
export const doorAt = (it, n) => {
  const [u, v] = spot(n / 12, doors)
  return [it.dial.x + u, it.dial.y + v]
}

const hollow = still(32, 32, ({ disk, d }) => {
  disk(ink, 16, 16, inner)
  disk('#2b1c27', 16, 16, inner - 1)
  disk('#4a2f36', 16, 15, inner - 3)
  for (let v = 6; v < 24; v += 5) d('#3a2230', 6, v, 20, 1)
})

const kind = {
  always: true,
  layer: -6,
  reach: 56,
  first: () => -14,
  start(it, w) {
    it.dial = it.land.things.find((one) => one.name === 'dial')
    it.hour = hourOf(w)
    it.open = 1
    it.at = -99
    it.times = 0
    move(it)
  },
  prompt: (it) => (it.open === 1 ? (niches[it.hour].word ?? null) : null),
  use(it, w) {
    const { sound, does } = niches[it.hour]
    it.at = w.time
    it.times++
    if (sound) w.noise(sound, it.x, it.y - 14)
    does?.(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    const now = hourOf(w)
    if (now !== it.hour) {
      it.open = Math.max(0, it.open - dt / swings)
      if (it.open) return
      it.hour = now
      it.at = -99
      move(it)
      w.noise('door', it.x, it.y, { volume: 0.4, range: 260 })
    } else it.open = Math.min(1, it.open + dt / swings)
    niches[it.hour].lives?.(it, w, dt)
  },
  light: (it) => ({ x: it.x, y: it.y - 14, radius: 60 * it.open }),
  paint(it, b, w, t) {
    if (!it.open) return
    const [x, y] = [R(it.x), R(it.y) - 14]
    hollow(b.ctx, x, y + 16)
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    for (let v = 1 - inner; v < inner; v++) {
      const half = R(Math.sqrt((inner - 0.5) ** 2 - v * v))
      ctx.rect(x - half, y + v, 2 * half, 1)
    }
    ctx.clip()
    niches[it.hour].draw(b, x, y + 11, w.reduced ? 99 : w.time - it.at, it, w, w.reduced ? 0 : t)
    ctx.restore()
    // The lid swings aside, and is a thin half moon at last.
    const u = R(2 * inner * (1 - it.open)) + 3
    for (let v = -inner; v <= inner; v++) {
      const half = Math.sqrt(1 - (v / (inner + 1)) ** 2)
      const long = Math.max(1, R(u * half))
      const left = x - R(inner * half)
      b.d('#4e2d4c', left, y + v, long, 1)
      b.d('#ffcc87', left + long - 1, y + v, 1, 1)
    }
    emit(ctx, x, y, 60, niches[it.hour].glow ?? 0xffb35c, 0.8 * it.open)
  },
}

function move(it) {
  const [x, y] = doorAt(it, it.hour)
  it.x = x
  it.y = y + 14
}

/** It finds the dial by its name. */
export const dialDoors = (options) => ({ kind, w: 28, h: 28, free: true, x: 0, y: 0, ...options })

// ---- the second hand, the lamps, and the face it makes

const smiles = 60
const [tenPast, about] = [10 + 1 / 6, 0.035]
const goesOut = 0.22
const bulbs = Array.from({ length: 12 }, (_, n) => spot((n + 0.5) / 12, 150))

const face = {
  always: true,
  layer: -3,
  start(it) {
    it.dial = it.land.things.find((one) => one.name === 'dial')
    it.until = 0
    it.wound = -99
  },
  step(it, w) {
    const age = w.time - it.wound
    const { dial } = it
    dial.lit =
      age > 24 * goesOut + 1 ? 1 : 0.15 + 0.85 * (bulbs.filter((_, n) => burns(n, age)).length / 12)
    // Ten past ten, and somebody stands where a face can be seen as one.
    const h = w.hero
    const seen = Math.hypot(h.x - dial.x, h.y - dial.y) < 520 && Math.abs(h.y - dial.y - 180) < 260
    if (Math.abs((w.sky.clock() % 12) - tenPast) > about || !seen || w.time < it.until) return
    it.until = w.time + smiles
    w.noise('chime', dial.x, dial.y, { range: 700 })
    done(w, it, { x: dial.x, y: dial.y, sets: 'smile' })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.dial.x), R(it.dial.y)]
    const age = w.time - it.wound
    for (const [n, [u, v]] of bulbs.entries()) {
      const on = burns(n, age)
      b.disk(ink, x + u, y + v, 3)
      b.disk(on ? '#fff3bb' : '#4a2836', x + u, y + v, 2)
      if (on) emit(b.ctx, x + u, y + v, 22, 0xffd9a0, 0.6)
    }
    if (w.found.has('home:still-2')) seconds(b, x, y, w)
    if (w.time < it.until) looks(it, b, x, y, w, t)
  },
}
const burns = (n, age) => age < n * goesOut || age > (12 + n) * goesOut + 1

function seconds(b, x, y, w) {
  const part = (Math.floor(w.time) % 60) / 60
  const [u, v] = spot(part, 166)
  const [p, q] = spot(part, -34)
  b.line(ink, x + p, y + q, x + u, y + v, 3)
  b.line('#c4552f', x + p, y + q, x + u, y + v, 1)
  b.disk(ink, x + p, y + q, 5)
  b.disk('#c4552f', x + p, y + q, 3)
}

// Two of its panes light up over the hands, which are as good a smile as any.
function looks(it, b, x, y, w, t) {
  const { x: hx, y: hy } = w.hero
  const far = Math.hypot(hx - x, hy - y) || 1
  const [u, v] = [R((9 * (hx - x)) / far), R((9 * (hy - y)) / far)]
  const shut = t && t % 5.2 < 0.18
  for (const side of [-1, 1]) {
    const [p, q] = [x + side * 72, y - 34]
    b.disk(ink, p, q, 25)
    b.disk('#ffe3a0', p, q, 23)
    b.disk('#fff6dc', p - 3, q - 3, 17)
    if (shut) b.d(ink, p - 14, q, 28, 3)
    else {
      b.disk(ink, p + u, q + v, 8)
      b.d('#fff6dc', p + u - 4, q + v - 4, 3, 3)
    }
    b.disk('#ed965b', p + side * 22, q + 34, 9, 4)
    emit(b.ctx, p, q, 110, 0xffe3a0, 0.9)
  }
}

export const dialFace = (options) => ({ kind: face, w: 10, h: 10, free: true, ...options })
