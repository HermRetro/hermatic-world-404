import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { looks, sheet, shelf, deck, bar, cog, casing, sweep, reveal, floorUnder } from './machinery.js'
import { toward } from '../../numbers.js'
import { slab, tell } from './shared.js'
import { renamed } from '../../renamed.js'

const C = Math.cos
const S = Math.sin
const R = Math.round

const whole = 2 * Math.PI
const part = (n) => ((n % 1) + 1) % 1
// Built into something that moves, its axle moves too.
const axleOf = (it) => it.homeY - it.radius

// The seat that has just come by the place where the wheel waits.
function passed(it, before) {
  if (it.stop === undefined || before === it.angle) return null
  const turned = Math.abs(it.angle - before) / whole
  const way = Math.sign(it.angle - before)
  return it.seats.find(({ at }) => part((it.angle / whole + at - it.stop) * way) < turned)
}

const wheelKind = {
  layer: -2,
  start(it, w) {
    it.angle = it.byClock ? it.byClock(w, it) * whole : it.begin
    it.pace = w.meets(it) ? turning(it, w) : 0
    it.rested = 0
    it.foot = floorUnder(w, it.homeX, axleOf(it), it.radius / size + 5)
    if (it.foot !== null) it.foot -= it.homeY
  },
  step(it, w, dt) {
    const axle = axleOf(it)
    const before = it.angle
    if (it.byClock) it.angle = it.byClock(w, it) * whole
    else if (it.rested > 0) {
      it.rested -= dt
      if (it.rested <= 0) tell(it, w, 'leaves')
      return
    } else {
      const goal = w.meets(it) ? turning(it, w) : 0
      if (goal && !it.pace) {
        w.noise('clank', it.x, axle)
        reveal(w, it, it.x, axle)
      }
      it.pace = toward(it.pace, goal, dt * 0.25)
      it.angle += it.pace * dt
    }
    if (Math.floor(before * 4) !== Math.floor(it.angle * 4))
      w.noise('ratchet', it.x, axle, { soft: true })
    const seat = passed(it, before)
    if (!seat) return
    it.rested = it.wait
    tell(it, w, 'comes')
    it.then?.(w, it, seat)
  },
  paint(it, b) {
    const { x, radius: r, angle, style } = it
    const y = axleOf(it) + it.y - it.homeY
    const foot = it.foot === null ? null : it.homeY + it.foot
    const c = looks[style]
    if (it.legs && foot !== null)
      for (const side of [-1, 1]) {
        const spread = Math.min(46, (foot - y) * 0.4)
        bar(b, ink, x - 4, y, x + side * spread - 4, foot, 9)
        bar(b, '#6d3945', x - 3, y, x + side * spread - 3, foot, 6)
        bar(b, '#bf7161', x - 3, y, x + side * spread - 3, foot, 2)
        b.d(ink, x + side * spread - 9, foot - 4, 19, 5)
        b.d('#9f514b', x + side * spread - 8, foot - 3, 17, 3)
      }
    else casing(b, x - 17, y - 17, 35, 35, 'iron')
    if (it.rim) ring(r, style)(b.ctx, x - r - 4, y - r - 4)
    for (const { at, far = r / size } of it.seats) {
      const a = angle + at * whole
      const [u, v] = [x + far * size * C(a), y + far * size * S(a)]
      bar(b, ink, x - 2, y - 2, u - 2, v - 2, 5)
      bar(b, c.mid, x - 1, y - 1, u - 1, v - 1, 3)
      bar(b, c.light, x - 1, y - 1, u - 1, v - 1)
    }
    cog(13, style === 'brass' ? 'iron' : 'brass')(b, x, y, angle * 2)
  },
}
const turning = (it, w) => whole / (typeof it.period === 'function' ? it.period(it, w) : it.period)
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
function seatAt({ hub, at, far }) {
  const angle = (hub.angle ?? hub.begin) + at * whole
  return [hub.homeX + far * C(angle), axleOf(hub) + far * S(angle) + 18 + size]
}

/**
 * A slowly turning wheel with platforms that stay level. She jumps up through them, and
 * whoever does not fit under a roof is left behind, never crushed. Its letter is the
 * axle. It stands on legs if there is ground below. Returns a list of things.
 *
 * - `radius` squares from the axle to the pins
 * - `arms` how many platforms, evenly spread; or `seats`, a list of `{ at, far, wide }`: where on the turn
 *   (0 to 1, to the right first and then down), how many squares from the axle, how many squares wide
 * - `when` the signals it waits for
 * - `period` seconds for one turn, also `(it, w) => seconds`; negative turns to the left
 * - `angle(w, it)` how far it is turned instead, in turns: the hand of a clock is a wheel with its seats in a row
 * - `stop` where on the turn a seat waits, `wait` for how many seconds; 0.25 is at the bottom
 * - `then(w, it, seat)` what happens when one has come there
 * - `wide` squares of each platform
 * - `begin` how far it is turned at first, in turns from 0 to 1
 * - `rim`, `legs` false to leave them out
 * - `calls` the name of a sound it calls when a seat comes to the stop and leaves it, or `{ leaves, comes }`
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function wheel({
  radius = 5,
  arms = 4,
  seats = Array.from({ length: arms }, (_, n) => ({ at: n / arms })),
  when,
  period = 18,
  angle,
  stop,
  wait = 0,
  then,
  calls,
  wide = 2,
  begin = 0,
  rim = true,
  legs = true,
  style = 'wood',
  ...more
} = {}) {
  renamed('wheel', more, { speed: 'period' })
  const r = radius * size
  const axis = {}
  const { dx = 0, dy = 0 } = more
  const shared = { ...more, axis, free: true, style, dx }
  const hub = {
    ...shared,
    kind: wheelKind,
    when,
    radius: r,
    seats,
    period,
    byClock: angle,
    stop,
    wait,
    then,
    calls,
    rim,
    legs,
    begin: begin * whole,
    w: 2 * r,
    h: 2 * r,
    dy: dy + r - size / 2,
  }
  const places = seats.map((seat, n) => ({
    ...shared,
    id: more.id && more.id + ':' + n,
    kind: seatKind,
    at: seat.at ?? 0,
    far: (seat.far ?? radius) * size,
    drop: r - size / 2,
    w: (seat.wide ?? wide) * size,
    h: size,
    dy,
  }))
  return [hub, ...places]
}
