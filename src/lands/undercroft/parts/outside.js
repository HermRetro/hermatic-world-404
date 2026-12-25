import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'
import { colOf, ledge, rowOf, solid, topOf } from '../../kit/tiles.js'
import { houses, panes } from '../look/windows.js'

// Behind the windows of the houses lies earth, by rights. But it is still the evening they fell in, and whatever
// comes down out there comes down to the floor of the house: in Number 11 it rains upwards.
const R = Math.round
const mod = (a, n) => ((a % n) + n) % n
const [sky, low, far, bar] = ['#2b2c5a', '#3d3a6e', '#1d1c3e', '#4b2e47']

/**
 * A brush for one pane: `d(tone, along, up, long, high)` with `up` from the sill, however the house lies. What would
 * stick out of the pane is cut off.
 */
function turned({ d }, { x, y, w, h, until }, floor) {
  const flat = floor === 'up' || floor === 'down'
  const [wide, tall] = flat ? [w, h] : [h, w]
  const paint = (tone, u, v, long, high) => {
    const end = Math.min(v + high, until)
    if (end > v) d(tone, u, v, long, end - v)
  }
  return (tone, a, v, long = 1, high = 1) => {
    const [a0, a1] = [Math.max(0, R(a)), Math.min(wide, R(a) + long)]
    const [v0, v1] = [Math.max(0, R(v)), Math.min(tall, R(v) + high)]
    if (a1 <= a0 || v1 <= v0) return
    if (floor === 'down') paint(tone, x + a0, y + tall - v1, a1 - a0, v1 - v0)
    else if (floor === 'up') paint(tone, x + a0, y + v0, a1 - a0, v1 - v0)
    else if (floor === 'left') paint(tone, x + v0, y + a0, v1 - v0, a1 - a0)
    else paint(tone, x + tall - v1, y + a0, v1 - v0, a1 - a0)
  }
}

function dusk(p, wide, n) {
  p(sky, 0, 0, wide, 34)
  p(low, 0, 6, wide, 9)
  // Roofs across the street, and one window in one of them.
  for (let a = 0; a < wide; a++) {
    const roof = 5 + R(5 * speck(Math.floor((a + n * 7) / 9), n, 71)) + (mod(a, 9) < 3 ? 2 : 0)
    p(far, a, 0, 1, roof)
  }
  p('#ed965b', 5 + mod(n * 11, wide - 12), 3, 3, 3)
}

const falling =
  (tone, long, high, pace, many, drift = 0) =>
  (p, wide, n, t) => {
    for (let i = 0; i < many; i++) {
      const u = mod(t * pace * (0.8 + 0.4 * speck(i, n, 72)) + speck(i, n, 73) * 40, 40)
      p(tone, speck(i, n, 74) * wide + drift * Math.sin(t * 1.4 + i * 2), 36 - u, long, high)
    }
  }

const weathers = {
  rain: falling('#7f8fc0', 1, 5, 46, 8),
  snow: falling('#cfc5e2', 2, 2, 9, 9, 3),
  leaves: falling('#c57351', 3, 2, 13, 5, 6),
  // The moon goes by, a little too fast.
  moon(p, wide, n, t) {
    const a = mod(t * 1.3 + n * 40, 90) - 20
    for (let v = -5; v <= 5; v++) {
      const half = R(Math.sqrt(27 - v * v))
      p('#ffe9cf', a - half, 24 + v, 2 * half)
    }
    p('#d9b9b0', a - 2, 25, 2, 2)
    p('#d9b9b0', a + 1, 21, 2, 1)
  },
  // Lamps that somebody carries home.
  lamps(p, wide, n, t) {
    for (let i = 0; i < 4; i++) {
      const a = mod((i % 2 ? 1 : -1) * t * (3 + i) + i * 37 + n * 13, 80) - 18
      p('#13122c', a - 1, 4, 4, 8)
      p('#ffcc87', a + 3, 6, 2, 3)
    }
  },
}

const view = {
  layer: -6,
  start(it, w) {
    // Rock hides the whole of a pane, a board only what is below it.
    it.panes = panes(it.house).flatMap((one) => {
      let until = one.y + one.h
      for (let row = rowOf(one.y); row <= rowOf(one.y + one.h - 1); row++)
        for (let col = colOf(one.x); col <= colOf(one.x + one.w - 1); col++) {
          const bits = w.plane.bitsAt(col, row)
          if (bits & solid) return []
          if (bits & ledge) until = Math.min(until, topOf(row) - 1)
        }
      return [{ ...one, until }]
    })
    it.along = 0
  },
  step(it, w, dt) {
    if (it.shows !== 'guest' || !it.panes.length) return
    // Somebody out there goes from window to window. Stand before one, and there they stand as well.
    const { hero } = w
    const own = it.panes.find((one) => Math.abs(one.x + one.w / 2 - hero.x) < 34)
    const goal = own && hero.ground ? own.x + own.w / 2 : null
    const all = it.w + 160
    const at = it.x - it.w / 2 - 80 + mod(it.along, all)
    if (goal !== null && Math.abs(goal - at) < 200) {
      const gap = goal - at
      it.along += Math.max(-34 * dt, Math.min(34 * dt, gap))
      it.stands = Math.abs(gap) < 2 ? Math.min(1, (it.stands ?? 0) + dt * 2) : 0
    } else {
      it.along += 17 * dt
      it.stands = 0
    }
  },
  paint(it, b, w, t) {
    const { floor, wide } = it.house
    for (const [n, one] of it.panes.entries()) {
      const p = turned(b, one, floor)
      dusk(p, wide, n)
      if (it.shows === 'guest') guest(it, p, one, w, b)
      else weathers[it.shows](p, wide, n, t)
      p(bar, wide >> 1, 0, 1, 34)
      p(bar, 0, 17, wide, 1)
    }
  },
}

function guest(it, p, one, w, b) {
  const at = it.x - it.w / 2 - 80 + mod(it.along, it.w + 160) - one.x
  if (at < -24 || at > one.w + 24) return
  const step = w.reduced || it.stands ? 0 : R(Math.abs(Math.sin(it.along * 0.16)) * 2)
  // A hat, a high collar, and a candle held up to the glass.
  p('#120f26', at - 9, 0, 18, 13 + step)
  p('#120f26', at - 5, 13 + step, 10, 9)
  p('#120f26', at - 9, 21 + step, 18, 2)
  p('#120f26', at - 5, 23 + step, 10, 5)
  const up = 9 + step + R(5 * (it.stands ?? 0))
  p('#e3b98f', at + 10, up - 4, 3, 5)
  p('#fff3bb', at + 11, up + 1, 1, 4)
  if (it.stands) for (const u of [-3, 1]) p('#ffcc87', at + u, 17, 2, 1)
  emit(b.ctx, one.x + at + 11, one.y + one.h - up - 3, 34 + 14 * (it.stands ?? 0), gold, 0.7)
}

/** What is to be seen through the windows of a house: `rain snow leaves moon lamps` or `guest`. */
export function outside(name, shows) {
  const house = houses[name]
  const all = panes(house)
  const left = Math.min(...all.map((one) => one.x))
  const right = Math.max(...all.map((one) => one.x + one.w))
  const top = Math.min(...all.map((one) => one.y))
  const bottom = Math.max(...all.map((one) => one.y + one.h))
  return { kind: view, house, shows, x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top, free: true, era: 'now' } // prettier-ignore
}
