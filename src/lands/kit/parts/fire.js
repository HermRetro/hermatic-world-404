import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { speck } from '../paint/raster.js'
import { still } from '../paint/decor.js'
import { brush, ink, plum, violet, rose, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'

// Whatever burns, and whatever can be set alight. Fire goes from one thing to
// the next by the hook `kindle(it, w, x, y)`: it is asked when a flame comes
// near, and says whether the thing caught. `cold(it, w)` says beforehand whether
// it would, and `bounds(it)` how far it reaches where that is not simply its
// width and height.
const R = Math.round
const embers = ['#ffdd87', '#ff8051', '#ffe78e']
const ash = ['#555073', '#3a3656', '#8993ae']

const boundsOf = (it) =>
  it.kind.bounds?.(it) ?? {
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y - it.h,
    bottom: it.y,
  }

const awayFrom = (it, x, y) => {
  const { left, right, top, bottom } = boundsOf(it)
  return Math.hypot(Math.max(0, left - x, x - right), Math.max(0, top - y, y - bottom))
}

/** Holds a flame to everything within `reach` pixels of a place. True if anything caught. */
export function spread(w, x, y, reach = 8, by = null) {
  let caught = false
  for (const it of w.awake) {
    if (!it.kind.kindle || it === by || it.gone || !w.here(it)) continue
    if (awayFrom(it, x, y) > reach || !it.kind.kindle(it, w, x, y)) continue
    caught = true
    w.event ??= 'light'
    w.noise('kindle', x, y)
  }
  return caught
}

/** Whether a flame held there would light anything. */
export const tinder = (w, x, y, reach = 8) =>
  w.awake.some((it) => it.kind.cold?.(it, w) && !it.gone && w.here(it) && awayFrom(it, x, y) <= reach)

/** The flame of the old campfires, standing at (x, y). `size` 1 is a campfire, a candle is 0.2. */
export function flame(b, x, y, size, t, flare = 0) {
  const wide = Math.max(1, R(6 * size))
  for (let j = -wide; j <= wide; j++) {
    const h =
      ((wide + 1 - Math.abs(j)) * (2 + 1.25 * flare) + 2 * Math.sin(t * 11 + j)) * (size < 0.5 ? 1.3 : 1)
    b.d('#ff8051', x + j, y - h, 1, Math.max(1, h))
    const core = h * (0.61 + 0.25 * flare)
    b.d('#ffe78e', x + j, y - core, 1, Math.max(1, core))
    if (flare) b.d('#fff8bc', x + j, y - core * flare * 0.64, 1, core * flare * 0.64)
  }
}

// Five sparks that rise and drift, as over the old fires.
function sparks(b, x, y, t, size = 1) {
  for (let j = 0; j < 5; j++)
    b.d('#ffdd87', x + Math.sin(t + j) * 6 * size, y - 2 - ((t * 15 + j * 5) % (26 * size)))
}

// How far the ground lies below a foot, so stones and legs reach it on a slope.
function drop(w, it, dx) {
  for (let n = -5; n <= 9; n++) {
    const y = it.y + n
    if (w.plane.filled(R(it.x) + dx, y, y + 1)) return n
  }
  return 0
}

const tick = still(16, 12, (b) => {
  b.line('#332039', 1, 5, 5, 9, 4)
  b.line('#332039', 5, 9, 12, 1, 4)
  b.line('#ed903c', 2, 7, 5, 10, 2)
  b.line('#ed903c', 6, 9, 12, 3, 2)
  b.line('#ffda56', 2, 6, 5, 9, 2)
  b.line('#ffda56', 6, 8, 12, 2, 2)
  b.line('#fff9bf', 7, 6, 12, 1)
})

/**
 * A campfire where she rests: the first time she comes near it lights, and from then on the game
 * goes on from here. Sitting down beside it does the same again. E takes a burning stick from it.
 * It needs an `id`. With `cold: true` it stays unlit until somebody brings a flame.
 */
export function campfire({ id, cold = false, ...more }) {
  const rest = (it, w) => {
    w.rest = { land: it.land.id, x: it.x, y: it.y }
    it.at = w.time
    w.event = 'camp'
  }
  const light = (it, w) => {
    it.lit = true
    w.keep(it)
    w.call('pop', it.x, it.y - 8, it, 120)
    w.puff({ x: it.x, y: it.y - 10, vy: -60, spread: 30, count: 12, glow: true, colors: embers })
    rest(it, w)
  }
  return {
    ...more,
    id,
    w: 24,
    h: 24,
    margin: 10,
    kind: {
      layer: 1,
      reach: 16,
      always: true,
      start(it, w) {
        it.lit = w.kept(it)
        it.at = -9
        it.feet = null
      },
      step(it, w) {
        if (!it.feet) it.feet = [-8, -4, 0, 4, 8].map((dx) => drop(w, it, dx))
        if (!it.lit) return
        if (w.ticks % 20 === 0) spread(w, it.x, it.y - 10, 5, it)
      },
      touch(it, w, h) {
        if (!it.lit) {
          if (!cold && h.ground) light(it, w)
          return
        }
        const here = w.rest?.x === it.x && w.rest.y === it.y && w.rest.land === it.land.id
        if ((!here && h.ground) || (h.sit > 0.5 && w.time - it.at > 6)) rest(it, w)
      },
      cold: (it) => !it.lit,
      kindle(it, w) {
        if (it.lit) return false
        light(it, w)
        return true
      },
      prompt: (it, w) => (it.lit && w.gear.tools.stick.left < 9 ? 'Take fire' : null),
      wants: (it, w, load) => (it.lit && load.kind.kindle && !load.lit ? 'Light' : null),
      use(it, w) {
        if (w.carried) w.carried.kind.kindle(w.carried, w, it.x, it.y)
        else w.gear.tools.stick.take()
        return 'light'
      },
      light: (it) => (it.lit ? { x: it.x, y: it.y - 11, radius: 84, hot: true } : null),
      paint(it, b, w, t) {
        const x = R(it.x)
        const y = R(it.y)
        const age = w.time - it.at
        const flare = !w.reduced && age < 0.65 ? Math.sin(Math.PI * Math.sqrt(age / 0.65)) : 0
        for (let j = 0; j < 5; j++) {
          b.d('#2f2137', x - 10 + j * 4, y - 4, 5, Math.max(4, (it.feet?.[j] ?? 0) + 5))
          b.d('#ac6550', x - 9 + j * 4, y - 3, 4, 2)
        }
        if (!it.lit) {
          for (const side of [-1, 1])
            for (let i = 0; i < 6; i++) {
              const u = x + side * (2 * i - 5)
              b.d('#392338', u - 1, y - 6 - i, 4, 3)
              b.d('#ce835b', u, y - 6 - i, 2)
            }
          return
        }
        flame(b, x, y - 4, 1, w.reduced ? 0 : t, flare)
        emit(b.ctx, x, y - 11, 84 + flare * 27, undefined, 1.26 + flare * 0.45)
        if (!w.reduced) sparks(b, x, y - 4, t)
      },
      near(it, b, w) {
        const age = w.time - it.at
        if (age > 1.2) return
        tick(b.ctx, it.x, it.y - 60 - R(12 * Math.min(1, w.reduced ? 1 : age * 2)))
      },
    },
  }
}

// Three ways to hold a fire. Each is drawn once; the flame comes on top.
const holders = {
  basket: {
    w: 22,
    h: 26,
    size: 0.86,
    paint({ d, line }, w, h) {
      const x = w / 2
      line(ink, x - 4, h - 12, x - 8, h - 2, 3)
      line(ink, x + 3, h - 12, x + 7, h - 2, 3)
      line('#8a7f9e', x - 3, h - 12, x - 7, h - 2)
      line('#625f80', x + 4, h - 12, x + 8, h - 2)
      d(ink, x - 1, h - 12, 3, 9)
      d(violet, x, h - 12, 1, 8)
      d(ink, x - 9, h - 23, 19, 9)
      d('#2f2137', x - 8, h - 22, 17, 6)
      for (const u of [-9, -4, 1, 6]) {
        d(ink, x + u, h - 23, 4, 11)
        d('#8a7f9e', x + u + 1, h - 23, 1, 9)
      }
      d(ink, x - 10, h - 25, 21, 4)
      d('#8a7f9e', x - 9, h - 24, 19, 2)
      d(peach, x - 9, h - 24, 12)
      d(ink, x - 6, h - 14, 13, 4)
      d(violet, x - 5, h - 13, 11, 2)
    },
  },
  bowl: {
    w: 28,
    h: 22,
    size: 1,
    paint({ d }, w, h) {
      const x = w / 2
      d(ink, x - 9, h - 5, 19, 5)
      d('#4d4a68', x - 8, h - 4, 17, 4)
      d('#8a86a6', x - 8, h - 4, 17)
      d(ink, x - 5, h - 11, 11, 7)
      d('#4d4a68', x - 4, h - 11, 9, 7)
      d('#625f80', x - 4, h - 11, 3, 7)
      for (let v = 0; v < 9; v++) {
        const half = R(13 * Math.sqrt(1 - (v / 10) ** 2))
        d(ink, x - half - 1, h - 20 + v, 2 * half + 3)
        d(v < 3 ? '#625f80' : '#4d4a68', x - half, h - 20 + v, 2 * half + 1)
        d('#34314f', x + half - 4, h - 20 + v, 4)
      }
      d(ink, x - 14, h - 22, 29, 4)
      d('#6f6b8c', x - 13, h - 21, 27, 2)
      d(peach, x - 13, h - 21, 27)
      d('#2f2137', x - 9, h - 21, 19, 2)
      d(ink, x + 6, h - 17, 1, 4)
    },
  },
  torch: {
    w: 14,
    h: 26,
    size: 0.6,
    paint({ d }, w, h) {
      const x = w / 2
      d(ink, x - 4, h - 12, 9, 11)
      d(violet, x - 3, h - 11, 7, 9)
      d(peach, x - 3, h - 11, 7)
      d(ink, x - 2, h - 9, 1, 1)
      d(ink, x + 2, h - 4, 1, 1)
      d(ink, x - 2, h - 21, 5, 19)
      d('#6d3746', x - 1, h - 20, 3, 17)
      d(rose, x - 1, h - 20, 1, 17)
      d(ink, x - 4, h - 23, 9, 6)
      d('#8a7f9e', x - 3, h - 22, 7, 3)
      d(peach, x - 3, h - 22, 4)
      d('#2f2137', x - 2, h - 23, 5)
    },
  },
}

/**
 * Something that holds a fire: `look` is 'basket' (iron, on legs), 'bowl' (stone) or 'torch' (on a wall).
 * A burning stick, a fire next to it or the end of a wick lights it, and it hands out sticks itself.
 *
 * - `sets` a signal that is on while it burns
 * - `lit` it burns from the start
 * - `seconds` how long it burns; its flame sinks with the time. For ever if left out
 * - `keep` stays lit for good, also in the save
 *
 * @param {Record<string, any>} [options]
 */
export function brazier({
  sets,
  lit = false,
  seconds = 0,
  keep = false,
  look = 'basket',
  ...more
} = {}) {
  const holder = holders[look]
  const draw = still(holder.w, holder.h, holder.paint)
  const top = (it) => it.y - holder.h + 3
  function turn(it, w, on) {
    it.lit = on
    it.left = on ? seconds : 0
    if (sets) w.set(it.land, sets, on, keep)
    if (on && keep) w.keep(it)
  }
  const height = (it) => (seconds ? 0.4 + 0.6 * Math.min(1, it.left / (seconds * 0.8)) : 1)
  return {
    ...more,
    w: holder.w,
    h: holder.h,
    free: more.free ?? look === 'torch',
    kind: {
      layer: look === 'torch' ? -1 : 0,
      reach: 14,
      returns: !keep && !lit,
      start: (it, w) => turn(it, w, lit || w.kept(it)),
      step(it, w, dt) {
        if (!it.lit) return
        if (w.levelAt(it.x, top(it)) !== null) return smother(it, w)
        if (seconds && (it.left -= dt) <= 0) return smother(it, w)
        if (w.ticks % 20 === 0) spread(w, it.x, top(it) - 6, 7, it)
      },
      cold: (it, w) => !it.lit && w.levelAt(it.x, top(it)) === null,
      kindle(it, w) {
        if (it.lit) {
          it.left = seconds
          return false
        }
        if (w.levelAt(it.x, top(it)) !== null) return false
        turn(it, w, true)
        w.puff({ x: it.x, y: top(it) - 4, vy: -50, count: 9, glow: true, colors: embers })
        return true
      },
      bounds: (it) => ({ left: it.x - 8, right: it.x + 8, top: top(it) - 12, bottom: it.y }),
      prompt: (it, w) => (it.lit && w.gear.tools.stick.left < 9 ? 'Take fire' : null),
      wants: (it, w, load) => (it.lit && load.kind.kindle && !load.lit ? 'Light' : null),
      use(it, w) {
        if (w.carried) w.carried.kind.kindle(w.carried, w, it.x, it.y)
        else w.gear.tools.stick.take()
        return 'light'
      },
      light: (it) =>
        it.lit ? { x: it.x, y: top(it) - 8, radius: 96 * (0.6 + 0.4 * height(it)), hot: true } : null,
      paint(it, b, w, t) {
        const x = R(it.x)
        if (it.lit) flame(b, x, R(top(it)), holder.size * height(it), w.reduced ? 0 : t + it.homeX)
        draw(b.ctx, x, it.y)
        if (!it.lit) return
        emit(b.ctx, x, top(it) - 8, 96 * (0.6 + 0.4 * height(it)), undefined, 1.25)
        if (!w.reduced) sparks(b, x, top(it), t + it.homeX, holder.size)
      },
    },
  }

  function smother(it, w) {
    turn(it, w, false)
    w.noise('hiss', it.x, it.y)
    w.puff({ x: it.x, y: top(it), vy: -30, spread: 10, count: 8, gravity: -26, life: 0.9, colors: ash })
  }
}

/**
 * A fuse. `path` lists its corners in squares, counted from its own square: `[[0, 0], [6, 0], [6, -4]]`.
 * A flame held anywhere to it runs both ways, `speed` pixels a second. When it comes to the last corner the
 * signal `sets` turns on and whatever stands there catches fire. `keep` leaves it burnt for good.
 */
export function wick({ path, sets, speed = 110, keep = false, ...more }) {
  const at = [0]
  const points = path.map(([c, r]) => [c * 16, r * 16])
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]]
    at.push(at[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  const length = at.at(-1)
  const spot = (u) => {
    let i = 1
    while (i < at.length - 1 && u > at[i]) i++
    const part = Math.max(0, Math.min(1, (u - at[i - 1]) / (at[i] - at[i - 1])))
    const [a, b] = [points[i - 1], points[i]]
    return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]
  }
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  // It is a cord, laid by hand: it sags and wanders a pixel or two.
  const waver = (u, seed) => R(1.3 * Math.sin(u * 0.13 + seed) + 0.7 * Math.sin(u * 0.41))
  const lifted = 2
  const flames = (it) => [it.from, it.to].filter((u, n) => (n ? u < length : u > 0))
  return {
    ...more,
    kind: {
      layer: -1,
      always: true,
      returns: !keep,
      bounds: (it) => ({
        left: it.x + Math.min(...xs) - 3,
        right: it.x + Math.max(...xs) + 3,
        top: it.y + Math.min(...ys) - 5,
        bottom: it.y + Math.max(...ys) + 3,
      }),
      start(it, w) {
        it.from = it.to = null
        it.done = w.kept(it)
        if (it.done) [it.from, it.to] = [0, length]
      },
      cold: (it) => it.from === null,
      kindle(it, w, x, y) {
        if (it.from !== null) return false
        let best = 15
        for (let u = 0; u <= length; u += 4) {
          const [dx, dy] = spot(u)
          const away = Math.hypot(it.x + dx - x, it.y + dy - lifted - y)
          if (away >= best) continue
          best = away
          it.from = it.to = u
        }
        return it.from !== null
      },
      step(it, w, dt) {
        if (it.from === null || it.done) return
        it.from = Math.max(0, it.from - speed * dt)
        it.to = Math.min(length, it.to + speed * dt)
        if (w.ticks % 12 === 0)
          for (const u of flames(it)) {
            const [dx, dy] = spot(u)
            w.puff({ x: it.x + dx, y: it.y + dy - 3, vy: -26, count: 2, glow: true, colors: embers })
            w.noise('fuse', it.x + dx, it.y + dy)
          }
        if (it.to < length || it.done) return
        if (!it.rang) {
          it.rang = true
          const [dx, dy] = spot(length)
          if (sets) w.set(it.land, sets, true, keep)
          spread(w, it.x + dx, it.y + dy - 6, 14, it)
          w.call('pop', it.x + dx, it.y + dy, it, 160)
        }
        if (it.from > 0) return
        it.done = true
        if (keep) w.keep(it)
      },
      light: (it) =>
        it.from === null || it.done
          ? null
          : flames(it).map((u) => {
              const [dx, dy] = spot(u)
              return { x: it.x + dx, y: it.y + dy - 4, radius: 44, hot: true }
            }),
      paint(it, b, w, t) {
        const { d } = b
        const gone = (u) => it.from !== null && u >= it.from && u <= it.to
        for (let u = 0; u <= length; u += 2) {
          const [dx, dy] = spot(u)
          const flat = Math.abs(spot(Math.min(length, u + 1))[1] - spot(Math.max(0, u - 1))[1]) < 1
          const n = waver(u, it.homeX)
          const x = R(it.x + dx) + (flat ? 0 : n)
          const y = R(it.y + dy) - lifted + (flat ? Math.min(0, n) : 0)
          if (gone(u)) {
            if (u % 6) d('#2f2137', x, y + 1, 2)
            continue
          }
          d(ink, x - 1, y - 1, 4, 4)
          d(u % 6 ? '#c08a6a' : '#ffe39e', x, y, 2, 2)
        }
        // A loose knot where it wants to be lit.
        if (it.from === null) {
          const [dx, dy] = spot(0)
          const x = R(it.x + dx)
          const y = R(it.y + dy) - lifted
          b.line('#c08a6a', x, y, x - 3, y - 6)
          d(ink, x - 5, y - 9, 5, 4)
          d(cream, x - 4, y - 8, 3, 2)
        }
        if (it.from === null || it.done) return
        for (const u of flames(it)) {
          const [dx, dy] = spot(u)
          flame(b, R(it.x + dx), R(it.y + dy), 0.4, w.reduced ? 0 : t)
          emit(b.ctx, it.x + dx, it.y + dy - 4, 44, undefined, 1.2)
        }
      },
    },
  }
}

const seeded = (x, y) => {
  let n = 0
  return () => speck(x, y, 60 + n++)
}

// Old canes that rose, bent over and took root again, with leaves caught in between.
function brambles({ d, disk, line }, w, h, chance) {
  const lumps = Math.max(3, R(w / 11))
  const heap = []
  for (let n = 0; n < lumps; n++) {
    const r = 7 + chance() * 3
    const x = r + 2 + ((n + 0.5 + (chance() - 0.5) * 0.4) / lumps) * (w - 2 * r - 4)
    for (let y = h - 5; y > r + 2 + chance() * h * 0.12; y -= r * 0.95)
      heap.push([Math.max(r + 1, Math.min(w - r - 2, x + (chance() - 0.5) * 7)), y, r])
  }
  for (const [x, y, r] of heap) disk(ink, x, y, r + 1)
  for (const [x, y, r] of heap) disk('#182540', x, y, r)
  for (const [n, [x, y, r]] of heap.entries()) {
    disk('#213c4b', x - 1, y - 2, r * 0.7, r * 0.55)
    if (n % 2) continue
    d('#35605c', x - 4, y - r * 0.5 - 2, 6)
    d('#35605c', x - 5, y - r * 0.5 - 1, 4)
    d('#5d8c70', x - 3, y - r * 0.5 - 2, 3)
  }
  const canes = Math.max(3, R(w / 10))
  for (let n = 0; n < canes; n++) {
    // Neighbours reach over each other, high ones between low ones.
    const span = w * (0.34 + 0.24 * chance())
    const start = 3 + (((n * 2) % canes) / (canes - 1)) * (w - 8 - span)
    const [from, to] = n % 2 ? [start, start + span] : [start + span, start]
    const tall = h * (n % 2 ? 0.8 - 0.25 * chance() : 0.42 + 0.2 * chance())
    const [dark, light] = n % 2 ? ['#5d3049', '#8d4755'] : ['#7a3a4c', '#bf7161']
    const at = (u) => [from + (to - from) * u, h - 2 - tall * Math.sin(Math.PI * u ** 0.8) ** 0.7]
    const along = (tone, by, wide) => {
      for (let u = 0; u < 1; u += 0.05) {
        const [x, y] = at(u)
        const [X, Y] = at(u + 0.05)
        line(tone, x + by, y + by, X + by, Y + by, wide)
      }
    }
    along(ink, -1, 4)
    along(dark, 0, 2)
    along(light, 0, 1)
    for (let u = 0.08; u < 0.95; u += 0.11) {
      const [x, y] = at(u)
      const side = R(u * 9) % 2 ? 2 : -2
      d(ink, x + side - 1, y - 2, 3, 3)
      d('#ffb27e', x + side, y - 1, 1, 2)
    }
  }
  // Leaves that turned, and a few berries.
  for (let n = 0; n < w * 0.28; n++) {
    const [x, y, r] = heap[Math.floor(chance() * heap.length)]
    const [u, v] = [x + (chance() - 0.5) * r * 1.6, y + (chance() - 0.6) * r * 1.4]
    if (n % 4 === 0) {
      d(ink, u - 1, v - 1, 4, 4)
      d('#a45658', u, v, 2, 2)
      d('#ee9b68', u, v)
    } else {
      d('#35605c', u, v, 4, 2)
      d('#79a878', u + 1, v, 2)
    }
  }
}

function web({ d, line }, w, h, chance) {
  const tone = '#8f9cbd'
  const cx = w * 0.52
  const cy = h * 0.44
  const ends = [
    [0, 0],
    [w * 0.5, 0],
    [w - 1, 0],
    [w - 1, h * 0.5],
    [w - 1, h - 1],
    [w * 0.46, h - 1],
    [0, h - 1],
    [0, h * 0.5],
  ]
  for (const [x, y] of ends) line(tone, cx, cy, x, y)
  for (const p of [0.22, 0.42, 0.62, 0.84])
    for (const [i, [x, y]] of ends.entries()) {
      const [X, Y] = ends[(i + 1) % ends.length]
      const a = [cx + (x - cx) * p, cy + (y - cy) * p]
      const z = [cx + (X - cx) * p, cy + (Y - cy) * p]
      // Every thread hangs a little towards the middle.
      const m = [(a[0] + z[0]) / 2 + (cx - (a[0] + z[0]) / 2) * 0.16, (a[1] + z[1]) / 2 + 1]
      line('#6b7599', a[0], a[1], m[0], m[1])
      line(tone, m[0], m[1], z[0], z[1])
    }
  for (let n = 0; n < w * 0.3; n++) {
    const [x, y] = ends[R(chance() * 7)]
    const p = 0.2 + chance() * 0.7
    d(cream, cx + (x - cx) * p, cy + (y - cy) * p)
  }
  // Somebody was wrapped up here for later.
  d(ink, cx + 4, cy + 3, 5, 7)
  d('#c9d2e4', cx + 5, cy + 4, 3, 5)
  d(tone, cx + 5, cy + 6, 3)
}

function rope({ d }, w, h) {
  const x = R(w / 2)
  d('#452b3e', x - 3, 0, 6, h - 8)
  for (let y = 0; y < h - 8; y++) {
    const twist = y % 6
    d('#d48a59', x - 2, y, 4)
    d(twist < 3 ? '#ffcc87' : '#a8624c', x - 2 + (twist >> 1), y, 1)
    d('#a8624c', x + 1, y)
  }
  for (let y = 8; y < h - 14; y += 31) {
    d(ink, x - 4, y, 8, 5)
    d(rose, x - 3, y + 1, 6, 3)
    d(peach, x - 3, y + 1, 4)
  }
  // Its end has come undone.
  for (const [u, n] of [
    [-3, 5],
    [-1, 8],
    [1, 6],
    [3, 4],
  ]) {
    d('#452b3e', x + u - 1, h - 9, 3, n + 1)
    d('#d48a59', x + u, h - 9, 1, n)
  }
}

function paper({ d, line }, w, h, chance) {
  for (let y = h - 6; y > 2; y -= 5) {
    const half = w / 2 - 2 - chance() * 5 - (1 - y / h) * w * 0.18
    const x = w / 2 + (chance() - 0.5) * 6
    d(ink, x - half - 1, y - 2, 2 * half + 2, 9)
    d('#c79a86', x - half, y - 1, 2 * half, 7)
    d('#ffe9c4', x - half, y - 1, 2 * half - 2, 4)
    d(cream, x - half, y - 1, 2 * half)
    for (let k = 0; k < 3; k++)
      d('#8a6a78', x - half + 3 + chance() * half, y + 1 + (k % 2) * 2, 4 + chance() * 6)
  }
  line('#a45658', w * 0.5, 2, w * 0.56, h - 1, 2)
}

function boards({ d, line }, w, h, chance) {
  for (const x of [2, w - 7]) {
    d(ink, x - 1, 0, 7, h)
    d('#694459', x, 0, 5, h)
    d(rose, x, 0, 1, h)
  }
  for (let y = 5; y < h - 6; y += 13) {
    const tilt = (chance() - 0.5) * 7
    line(ink, 0, y + tilt, w - 9, y - tilt, 9)
    line('#975049', 1, y + tilt + 1, w - 8, y - tilt + 1, 6)
    line(rose, 1, y + tilt + 1, w - 5, y - tilt + 1, 3)
    line(peach, 1, y + tilt + 1, w - 2, y - tilt + 1)
    for (const x of [4, w - 5]) d(ink, x, y + 4 + (x < 9 ? tilt : -tilt), 2, 2)
  }
}

const looks = {
  brambles: { paint: brambles, solid: true, burns: 1.1 },
  web: { paint: web, solid: true, burns: 0.45, pace: 90 },
  rope: { paint: rope, solid: false, burns: 0.7, w: 8, h: 64, hang: true },
  paper: { paint: paper, solid: false, burns: 0.8, h: 16 },
  boards: { paint: boards, solid: true, burns: 1.5, pace: 34 },
}
const patch = 8

/**
 * Something that catches fire, burns away from where it was touched and stays gone. `look` is 'brambles',
 * 'web' or 'boards' (all three stand in the way), 'rope' (hangs from the roof) or 'paper' (a heap).
 *
 * - `w`, `h` its size, best in whole squares
 * - `keep` stays burnt for good (true)
 * - `sets` a signal that turns on when it is gone, for whatever hung on it or waited behind it
 * - `wet` it only steams: true, or the name of a signal that says so, '!drained' for example
 */
export function burnable({ look = 'brambles', w, h, keep = true, sets, wet = false, ...more }) {
  const matter = looks[look]
  const { burns, pace = 60 } = matter
  w ??= matter.w ?? 32
  h ??= matter.h ?? 48
  const hang = more.hang ?? !!matter.hang
  const top = (it) => R(it.y) - (hang ? 0 : h)
  let image = null
  const picture = () => {
    if (!image) {
      image = canvas(w, h)
      matter.paint(brush(image.getContext('2d'), 71), w, h, seeded(w * 7 + look.length, h))
    }
    return image
  }
  const damp = (it, world) => wet && (wet === true || world.meets(it, wet))
  const longest = (it) =>
    Math.max(...[0, w].flatMap((x) => [0, h].map((y) => Math.hypot(x - it.atX, y - it.atY)))) / pace +
    burns
  // Its light swells as it catches and sinks into the embers.
  const blaze = (it) =>
    (50 + Math.max(w, h) * 0.7) * Math.min(1, 0.4 + it.since * 2, 0.3 + (it.last - it.since) * 1.5)
  const caughtAt = (it, x, y) => Math.hypot(x + 4 - it.atX, y + 4 - it.atY) / pace + speck(x, y, 3) * 0.2
  return {
    ...more,
    w,
    h,
    hang,
    kind: {
      layer: 3,
      returns: !keep,
      bounds: (it) => ({ left: it.x - w / 2, right: it.x + w / 2, top: top(it), bottom: top(it) + h }),
      start(it, world) {
        it.since = world.kept(it) ? Infinity : -1
        it.steam = 0
      },
      cold: (it, world) => it.since < 0 && !damp(it, world),
      kindle(it, world, x, y) {
        if (it.since >= 0) return false
        if (damp(it, world)) {
          if (world.time - it.steam < 0.7) return false
          it.steam = world.time
          world.noise('hiss', x, y)
          world.puff({
            x,
            y,
            vy: -30,
            spread: 10,
            count: 7,
            gravity: -30,
            life: 1,
            colors: ['#dff7ee', '#8993ae'],
          })
          return false
        }
        it.since = 0
        it.atX = Math.max(0, Math.min(w, x - it.x + w / 2))
        it.atY = Math.max(0, Math.min(h, y - top(it)))
        it.last = longest(it)
        return true
      },
      step(it, world, dt) {
        if (it.since < 0 || it.since === Infinity) return
        it.since += dt
        const beat = R(it.since / dt)
        const left = it.x - w / 2
        if (beat % 9 === 0) {
          // One burning patch at a time throws its embers and reaches for its neighbours.
          const x = Math.floor(speck(beat, 1) * (w / patch)) * patch
          const y = Math.floor(speck(beat, 2) * (h / patch)) * patch
          const age = it.since - caughtAt(it, x, y)
          if (age > 0 && age < burns) {
            world.puff({
              x: left + x + 4,
              y: top(it) + y,
              vy: -46,
              count: 2,
              glow: true,
              gravity: -20,
              colors: embers,
            })
            spread(world, left + x + 4, top(it) + y + 4, 9, it)
          }
        }
        if (beat % 50 === 1) world.noise('burn', it.x, top(it) + h / 2)
        if (it.since < it.last) return
        it.since = Infinity
        if (keep) world.keep(it)
        if (sets) world.set(it.land, sets, true, keep)
        world.puff({
          x: it.x,
          y: top(it) + h - 6,
          vy: -20,
          spread: 16,
          wide: w / 2,
          count: 14,
          gravity: -12,
          life: 1.3,
          colors: ash,
        })
      },
      box: (it) =>
        matter.solid && it.since < (it.last ?? 1) * 0.6
          ? { left: it.x - w / 2, right: it.x + w / 2, top: top(it), bottom: top(it) + h }
          : null,
      light(it) {
        if (it.since < 0 || it.since === Infinity) return null
        return { x: it.x, y: top(it) + h / 2, radius: blaze(it), hot: true }
      },
      paint(it, b, world, t) {
        const left = R(it.x - w / 2)
        const high = top(it)
        if (it.since < 0) {
          b.ctx.drawImage(picture(), left, high)
          if (damp(it, world)) drips(b, left, high, w, h, world.reduced ? 0.4 : t)
          return
        }
        // Only its roots are left, black and short.
        if (!hang)
          for (let x = 3; x < w - 2; x += 5 + R(speck(x, w) * 5)) {
            const tall = 2 + R(speck(x, h, 4) * 4)
            b.d(ink, left + x - 1, high + h - tall, 3, tall)
            b.d(plum, left + x, high + h - tall, 1, tall - 1)
          }
        if (it.since === Infinity) return
        burningParts(it, b, left, high, world.reduced ? 0 : t)
        emit(b.ctx, it.x, high + h / 2, blaze(it), undefined, 1.35)
      },
    },
  }

  function burningParts(it, b, left, high, t) {
    const hot = []
    for (let y = 0; y < h; y += patch)
      for (let x = 0; x < w; x += patch) {
        const age = it.since - caughtAt(it, x, y)
        if (age > burns) continue
        const wide = Math.min(patch, w - x)
        const tall = Math.min(patch, h - y)
        b.ctx.drawImage(picture(), x, y, wide, tall, left + x, high + y, wide, tall)
        if (age > 0) hot.push([x, y, age / burns])
      }
    // Not every patch has a flame of its own, and no two are alike.
    for (const [x, y, u] of hot) {
      const wild = speck(x, y, 5)
      if (wild < 0.45) continue
      const size = (0.2 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * (0.35 + wild)
      const aside = R((speck(x, y, 6) - 0.5) * 9)
      flame(b, left + x + 4 + aside, high + y + 8 - R(speck(x, y, 7) * 6), size, t + wild * 6)
    }
  }
}

function drips({ d }, left, top, w, h, t) {
  for (let n = 0; n < w / 9; n++) {
    const x = left + 3 + R(speck(n, w, 8) * (w - 7))
    const from = speck(n, h, 9)
    const u = (t * 0.5 + from) % 1
    d('#5fb7c6', x, top + R(h * (0.1 + 0.6 * from)), 2)
    d('#a5f3ee', x, top + R(h * (0.1 + 0.9 * u)), 1, 2)
  }
}
