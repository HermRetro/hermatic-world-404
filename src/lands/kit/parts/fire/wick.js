import { ink, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { embers, spread, flame } from './flames.js'

const R = Math.round

/**
 * A fuse. `path` lists its corners in squares, counted from its own square: `[[0, 0], [6, 0], [6, -4]]`.
 * A flame held anywhere to it runs both ways, `speed` pixels a second. When it comes to the last corner the
 * signal `sets` turns on and whatever stands there catches fire. `keep` leaves it burnt for good;
 * without it a new one hangs there when she comes back.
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
      returns: true,
      bounds: (it) => ({
        left: it.x + Math.min(...xs) - 3,
        right: it.x + Math.max(...xs) + 3,
        top: it.y + Math.min(...ys) - 5,
        bottom: it.y + Math.max(...ys) + 3,
      }),
      start(it, w) {
        it.from = it.to = null
        it.rang = false
        it.done = w.kept(it)
        if (it.done) [it.from, it.to] = [0, length]
        else if (sets) w.set(it.land, sets, false)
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
          if (keep) w.keep(it)
          if (sets) w.set(it.land, sets, true, keep)
          spread(w, it.x + dx, it.y + dy - 6, 14, it)
          w.call('pop', it.x + dx, it.y + dy, it, 160)
        }
        if (it.from > 0) return
        it.done = true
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
