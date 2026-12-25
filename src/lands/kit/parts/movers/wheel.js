import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import {
  looks,
  sheet,
  shelf,
  deck,
  bar,
  cog,
  casing,
  sweep,
  reveal,
  floorUnder,
  toward,
} from '../machinery.js'
import { slab } from './shared.js'

const C = Math.cos
const S = Math.sin
const R = Math.round

const wheelKind = {
  layer: -2,
  start(it, w) {
    it.angle = it.begin
    it.pace = w.meets(it) ? it.turning : 0
    it.axle = it.homeY - it.radius
    const foot = floorUnder(w, it.homeX, it.axle, it.radius / size + 5)
    it.foot = foot
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? it.turning : 0
    if (goal && !it.pace) {
      w.noise('clank', it.x, it.axle)
      reveal(w, it, it.x, it.axle)
    }
    it.pace = toward(it.pace, goal, dt * 0.25)
    const before = it.angle
    it.angle += it.pace * dt
    if (Math.floor(before * 4) !== Math.floor(it.angle * 4))
      w.noise('ratchet', it.x, it.axle, { soft: true })
  },
  paint(it, b) {
    const { x, axle: y, foot, radius: r, arms, angle, style } = it
    const c = looks[style]
    if (foot !== null)
      for (const side of [-1, 1]) {
        const spread = Math.min(46, (foot - y) * 0.4)
        bar(b, ink, x - 4, y, x + side * spread - 4, foot, 9)
        bar(b, '#6d3945', x - 3, y, x + side * spread - 3, foot, 6)
        bar(b, '#bf7161', x - 3, y, x + side * spread - 3, foot, 2)
        b.d(ink, x + side * spread - 9, foot - 4, 19, 5)
        b.d('#9f514b', x + side * spread - 8, foot - 3, 17, 3)
      }
    else casing(b, x - 17, y - 17, 35, 35, 'iron')
    ring(r, style)(b.ctx, x - r - 4, y - r - 4)
    for (let n = 0; n < arms; n++) {
      const a = angle + (n * 2 * Math.PI) / arms
      const [u, v] = [x + r * C(a), y + r * S(a)]
      bar(b, ink, x - 2, y - 2, u - 2, v - 2, 5)
      bar(b, c.mid, x - 1, y - 1, u - 1, v - 1, 3)
      bar(b, c.light, x - 1, y - 1, u - 1, v - 1)
    }
    cog(13, style === 'brass' ? 'iron' : 'brass')(b, x, y, angle * 2)
  },
}
const ring = shelf((r, style) => {
  const c = looks[style]
  const m = r + 4
  return sheet(2 * m + 1, 2 * m + 1, (b) => {
    const steps = R(r * 7)
    for (const [tone, out, dot] of /** @type {[string, number, number][]} */ ([
      [ink, 1, 6],
      [c.base, 0, 4],
      [c.mid, 0, 3],
      [c.light, 1, 1],
    ]))
      for (let i = 0; i < steps; i++) {
        const a = (i * 2 * Math.PI) / steps
        b.d(tone, m + (r + out) * C(a) - dot / 2, m + (r + out) * S(a) - dot / 2, dot, dot)
      }
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12
      b.d(ink, m + r * C(a) - 1, m + r * S(a) - 1, 3, 3)
      b.d(c.rim, m + r * C(a) - 1, m + r * S(a) - 1, 2, 1)
    }
  })
})

const seatKind = {
  layer: -1,
  start(it) {
    it.hub = it.land.things.find(
      (o) =>
        o.axis === it.axis &&
        o.kind === wheelKind &&
        o.homeX === it.homeX &&
        o.homeY === it.homeY + it.drop,
    )
    const [x, y] = seatAt(it)
    it.x = x
    it.y = y
  },
  box: (it) => slab(it, true),
  step(it, w) {
    sweep(w, it, ...seatAt(it))
  },
  paint(it, b) {
    const { style, w: wide } = it
    const [x, top] = [R(it.x), R(it.y) - it.h]
    const c = looks[style]
    // A cradle keeps it level under its pin.
    for (const side of [-1, 1]) {
      bar(b, ink, x - 1, top - 17, x + side * (wide / 2 - 4) - 1, top, 3)
      bar(b, c.light, x, top - 17, x + side * (wide / 2 - 4), top)
    }
    b.disk(ink, x, top - 18, 4)
    b.disk(c.light, x, top - 18, 3)
    b.d(c.rim, x - 1, top - 20, 2, 1)
    deck(wide, style)(b.ctx, x - wide / 2, top)
  },
}
function seatAt({ hub, order: n }) {
  const angle = (hub.angle ?? hub.begin) + (n * 2 * Math.PI) / hub.arms
  const axle = hub.homeY - hub.radius
  return [hub.homeX + hub.radius * C(angle), axle + hub.radius * S(angle) + 18 + size]
}

/**
 * A slowly turning wheel with platforms that stay level. She jumps up through them, and
 * whoever does not fit under a roof is left behind, never crushed. Its letter is the
 * axle. It stands on legs if there is ground below. Returns a list of things.
 *
 * - `radius` squares from the axle to the pins
 * - `arms` how many platforms
 * - `when` the signals it waits for
 * - `speed` seconds for one turn; negative turns to the left
 * - `wide` squares of each platform
 * - `begin` how far it is turned at first, in turns from 0 to 1
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function wheel({
  radius = 5,
  arms = 4,
  when,
  speed = 18,
  wide = 2,
  begin = 0,
  style = 'wood',
  ...more
} = {}) {
  const r = radius * size
  const axis = {}
  const { dx = 0, dy = 0 } = more
  const shared = { ...more, axis, free: true, style, dx }
  const hub = {
    ...shared,
    kind: wheelKind,
    when,
    radius: r,
    arms,
    turning: (2 * Math.PI) / speed,
    begin: begin * 2 * Math.PI,
    w: 2 * r,
    h: 2 * r,
    dy: dy + r - size / 2,
  }
  const seats = Array.from({ length: arms }, (_, n) => ({
    ...shared,
    id: more.id && more.id + ':' + n,
    kind: seatKind,
    order: n,
    drop: r - size / 2,
    w: wide * size,
    h: size,
    dy,
  }))
  return [hub, ...seats]
}
