import { ink, peach, cream } from '../../../brush.js'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { size, air, colOf, rowOf } from '../tiles.js'
import { fits, shiftX, shiftY } from '../body.js'
import {
  looks,
  sheet,
  shelf,
  deck,
  bar,
  chain,
  rope,
  cog,
  pilot,
  casing,
  span,
  slide,
  sweep,
  reseat,
  reveal,
  dust,
  floorUnder,
  roofOver,
  spring as settle,
  toward,
} from './machinery.js'

const R = Math.round
const S = Math.sin
const C = Math.cos

const slab = (it, ledge = false) => ({
  left: R(it.x) - it.w / 2,
  top: R(it.y) - it.h,
  right: R(it.x) + it.w / 2,
  bottom: R(it.y),
  ledge,
})

// ---- Lifts -----------------------------------------------------------------------

function pointAt({ points, cuts }, along) {
  let rest = along
  for (const [n, long] of cuts.entries()) {
    if (rest <= long || n === cuts.length - 1) {
      const [x, y] = points[n]
      const [u, v] = points[n + 1]
      const k = Math.min(1, rest / long)
      return [x + (u - x) * k, y + (v - y) * k]
    }
    rest -= long
  }
}

// Somebody who walks up to a stop calls it there. Whoever just sent it away does not.
function called(it, w, dt) {
  const h = w.hero
  for (const [n, at] of [0, it.length].entries()) {
    const [x, y] = pointAt(it, at)
    const near =
      h.ground &&
      !w.rests(h.ground, it) &&
      Math.abs(h.x - it.homeX - x) < it.w / 2 + 40 &&
      Math.abs(h.y - (it.homeY - it.h) - y) < 20
    it.waiting[n] = near ? it.waiting[n] + dt : 0
    if (!near) it.answered[n] = false
    if (it.waiting[n] < 0.35 || it.answered[n]) continue
    it.answered[n] = true
    if (it.goal !== at) send(it, w, at, 0.3)
  }
}

function send(it, w, goal, pause) {
  it.goal = goal
  it.pause = pause
  w.noise('switch', it.x, it.y - it.h)
}

function decide(it, w, dt) {
  const on = w.meets(it)
  if (it.wait !== undefined) {
    // By itself, from end to end.
    if (!on) return false
    if (it.along === it.goal && (it.rested += dt) >= it.wait) {
      it.rested = 0
      it.goal = it.goal ? 0 : it.length
    }
    return true
  }
  if (it.when !== undefined) {
    const goal = on ? it.length : 0
    if (goal !== it.goal) {
      send(it, w, goal, 0.2)
      reveal(w, it)
    }
    return true
  }
  // Whoever steps on sets it off, also beside a crate that has been there for long.
  const load = w.load(it)
  it.rested = load > it.borne ? it.rested + dt : 0
  it.borne = Math.min(it.borne, load)
  if (it.rested > 0.3 && it.along === it.goal) {
    it.borne = load
    it.answered[0] = it.answered[1] = true
    send(it, w, it.goal ? 0 : it.length, 0.15)
  }
  called(it, w, dt)
  return true
}

const liftKind = {
  returns: true,
  start(it, w) {
    const there = it.when !== undefined && it.wait === undefined && w.meets(it)
    it.along = it.goal = there ? it.length : 0
    const [x, y] = pointAt(it, it.along)
    it.x = it.homeX + x
    it.y = it.homeY + y
    it.pace = it.pause = it.rested = it.dip = it.dipV = it.last = 0
    it.borne = 0
    it.aside = null
    it.waiting = [0, 0]
    it.answered = [false, false]
  },
  box: (it) => slab(it),
  step(it, w, dt) {
    const load = w.load(it)
    if (load > it.last) it.dipV = 34
    it.last = load
    settle(it, 'dip', 0, dt, 300, 14)
    const running = decide(it, w, dt)
    if (it.pause > 0) {
      it.pause -= dt
      return
    }
    const goal = it.aside ?? it.goal
    const rest = goal - it.along
    if (!rest) return
    const way = Math.sign(rest)
    // Brakes in time, so it arrives slowly.
    const most = running ? Math.min(it.speed, Math.sqrt(2 * 150 * Math.abs(rest)) + 5) : 0
    it.pace = toward(it.pace, way * most, dt * (most < Math.abs(it.pace) ? 600 : 130))
    const next = it.along + it.pace * dt
    const over = (goal - next) * way <= 0
    const along = over ? goal : Math.max(0, Math.min(it.length, next))
    const [x, y] = pointAt(it, along)
    if (!slide(w, it, it.homeX + x, it.homeY + y)) {
      // Something is in the way. It gives room and tries again, or goes back altogether.
      if (Math.abs(it.pace) > 25) w.call('knock', it.x, it.y, it, 140)
      it.pace = 0
      it.pause = 0.6
      if (it.when === undefined || it.wait !== undefined) it.goal = it.goal ? 0 : it.length
      else if (it.aside !== null) it.aside = null
      else it.aside = Math.max(0, Math.min(it.length, it.along - way * 3 * size))
      return
    }
    if (R(along / 14) !== R(it.along / 14)) w.noise(it.on, it.x, it.y, { soft: true })
    it.along = along
    if (!over) return
    it.pace = 0
    if (it.aside !== null) {
      it.aside = null
      it.pause = 0.8
      return
    }
    it.dipV = way * Math.sign(y - pointAt(it, it.goal ? 0 : it.length)[1] || 1) * 22
    w.noise('clank', it.x, it.y)
    dust(w, it.x, it.y, it.w / 2, 5)
  },
  paint(it, b) {
    const { w: wide, style } = it
    const [x, top] = [R(it.x), R(it.y) - it.h + R(Math.max(-1, Math.min(1.4, it.dip)))]
    const moving = Math.abs(it.pace) > 1
    if (it.on === 'ropes') {
      for (const side of [-1, 1]) {
        const u = x + side * (wide / 2 - 5)
        if (style === 'iron' || style === 'brass') chain(b, u, it.beam + 5, top, it.along)
        else rope(b, u, it.beam + 5, top, it.along)
      }
    } else if (it.on === 'rail') {
      b.disk(ink, x, top + 8, 9)
    }
    deck(wide, style)(b.ctx, x - wide / 2, top)
    if (it.on === 'rail')
      for (const u of wide > 40 ? [-9, 9] : [0]) cog(6, 'brass')(b, x + u, top + 10, it.along / 6)
    if (it.on === 'screw') {
      b.d(ink, x - 9, top + 4, 19, 11)
      b.d('#9b4c40', x - 8, top + 5, 17, 9)
      b.d('#ef9954', x - 8, top + 5, 13, 3)
      b.d(cream, x - 8, top + 5, 15, 1)
    }
    pilot(b, x + wide / 2 - 6, top + 11, moving)
  },
}

// What it runs on stands still, so it is a thing of its own.
const trackKind = {
  layer: -3,
  start(it, w) {
    const { owner } = it
    const mate = it.land.things.find(
      (o) =>
        o.points === it.points &&
        o.homeX - o.dx === it.homeX - it.dx &&
        o.homeY - o.dy === it.homeY - it.dy,
    )
    it.mate = mate
    const [x, y] = [mate.homeX, mate.homeY - mate.h]
    it.at = [x, y]
    const ys = it.points.map((p) => p[1])
    const high = y + Math.min(...ys)
    const roof = roofOver(w, x, high - 40, 9)
    it.high = high
    mate.beam = it.beam = roof === null ? high - 64 : Math.max(roof, high - 112)
    it.roofed = roof !== null && roof >= high - 112
    it.posts = owner === 'rail' ? stands(it, w) : []
  },
  paint(it, b) {
    if (it.owner === 'ropes') pulleys(it, b)
    else if (it.owner === 'screw') spindle(it, b)
    else rail(it, b)
  },
}

function pulleys(it, b) {
  const { mate, beam } = it
  const [x] = it.at
  const wide = mate.w
  const low = Math.max(...it.points.map((p) => p[1])) + it.at[1]
  // The counterweight goes down on the back wall while she goes up.
  const part = mate.length ? mate.along / mate.length : 0
  const up = mate.points.at(-1)[1] < 0
  const v = R(it.high + 12 + (low - it.high - 6) * (up ? part : 1 - part))
  b.d(ink, x - 1, beam + 4, 3, v - beam - 4)
  b.d('#76607a', x, beam + 4, 1, v - beam - 4)
  casing(b, x - 7, v, 15, 20, 'iron')
  b.d(ink, x - 3, v + 7, 7, 2)
  if (!it.roofed) {
    for (const side of [-1, 1]) {
      const u = x + side * (wide / 2 + 5)
      b.d(ink, u - 3, beam, 7, low - beam + 1)
      b.d('#6d3945', u - 2, beam, 5, low - beam)
      b.d('#bf7161', u - 2, beam, 1, low - beam)
      b.d(ink, u - 5, low - 4, 11, 5)
      b.d('#9f514b', u - 4, low - 3, 9, 3)
      bar(b, ink, u - side * 2, beam + 18, u - side * 14, beam + 5, 4)
      bar(b, '#9f514b', u - side * 2, beam + 18, u - side * 14, beam + 5, 2)
    }
  }
  casing(b, x - wide / 2 - 9, beam - 1, wide + 18, 9, mate.style === 'stone' ? 'iron' : mate.style)
  for (const side of [-1, 1])
    cog(7, mate.style === 'brass' ? 'iron' : 'brass')(
      b,
      x + side * (wide / 2 - 5),
      beam + 8,
      (side * mate.along) / 7,
    )
}

function spindle(it, b) {
  const { mate } = it
  const [x] = it.at
  const low = Math.max(...it.points.map((p) => p[1])) + it.at[1] + size
  const top = it.high - 6
  b.d(ink, x - 5, top, 11, low - top)
  b.d('#454a68', x - 4, top, 9, low - top)
  b.d('#928a9c', x - 4, top, 3, low - top)
  for (let y = top - 6 + (((R(mate.along) % 6) + 6) % 6); y < low - 4; y += 6) {
    if (y < top) continue
    b.d(ink, x - 4, y, 4, 1)
    b.d(ink, x, y + 1, 5, 1)
    b.d('#efc49a', x - 4, y + 1, 3, 1)
  }
  casing(b, x - 10, top - 8, 21, 11, 'iron')
  casing(b, x - 12, low - 6, 25, 7, 'iron')
}

// Where nothing is behind it, a rail stands on posts.
function stands(it, w) {
  const posts = []
  const long = it.mate.length
  const count = Math.max(1, R(long / 96))
  for (let n = 0; n <= count; n++) {
    const [u, v] = pointAt(it, (long * n) / count)
    const [x, y] = [it.at[0] + u, it.at[1] + v + 8]
    const foot = w.plane.bitsAt(colOf(x), rowOf(y)) & air ? floorUnder(w, x, y, 20) : null
    posts.push([x, y, foot])
  }
  return posts
}

function rail(it, b) {
  const [x, y] = [it.at[0], it.at[1] + 8]
  for (const [u, v, foot] of it.posts) {
    if (foot !== null) {
      b.d(ink, u - 3, v, 7, foot - v)
      b.d('#6d3945', u - 2, v, 5, foot - v)
      b.d('#bf7161', u - 2, v, 1, foot - v)
      b.d(ink, u - 5, foot - 4, 11, 4)
      b.d('#9f514b', u - 4, foot - 3, 9, 2)
    }
    casing(b, u - 6, v - 7, 13, 14, 'iron')
  }
  for (let n = 1; n < it.points.length; n++) {
    const [a, c] = [it.points[n - 1], it.points[n]]
    for (const [tone, dy, thick] of /** @type {[string, number, number][]} */ ([
      [ink, -3, 7],
      ['#454a68', -2, 5],
      ['#928a9c', -2, 2],
      ['#efc49a', -2, 1],
    ]))
      bar(b, tone, x + a[0], y + a[1] + dy, x + c[0], y + c[1] + dy, thick)
  }
  for (const [u, v] of [it.points[0], it.points.at(-1)]) {
    b.disk(ink, x + u, y + v, 6)
    b.disk('#9b4c40', x + u, y + v, 5)
    b.disk('#ef9954', x + u - 1, y + v - 1, 3)
    b.d(cream, x + u - 2, y + v - 3, 2, 1)
  }
}

/**
 * A platform that travels along a path with whoever and whatever stands on it. It stops
 * rather than squeeze anybody. How it runs follows from what you give it:
 * nothing: it leaves when she steps on, and comes when she walks up to its other end;
 * `when`: it goes to the far end while the signal is on and back when it is off;
 * `wait`: it goes back and forth by itself (with `when`, only while that is on).
 *
 * Its letter is the square its deck fills at home, in the middle of it. In a hollow one
 * square deep it lies level with the floor. Returns a list of things.
 *
 * - `path` squares counted from home, right and down: `[[0, -6]]`
 * - `when` the signals it waits for
 * - `wide` squares
 * - `speed` pixels a second, at most 110
 * - `wait` seconds at each end
 * - `style` 'wood', 'iron', 'stone', 'brass'
 * - `on` 'ropes', 'screw', 'rail'; what carries it; ropes and screws only go straight up and down
 *
 * @param {any} options
 */
export function lift({ path, when, wide = 3, speed = 72, wait, style = 'wood', on, ...more }) {
  const points = [[0, 0], ...path.map(([x, y]) => [x * size, y * size])]
  const cuts = points.slice(1).map(([x, y], n) => Math.hypot(x - points[n][0], y - points[n][1]))
  const length = cuts.reduce((sum, one) => sum + one, 0)
  const upright = points.every(([x]) => !x)
  const by = on ?? (upright ? 'ropes' : 'rail')
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const across = Math.max(...xs) - Math.min(...xs) + 40
  const down = Math.max(...ys) - Math.min(...ys) + 130
  const at = span(wide, more)
  const shared = { points, cuts, length, free: true }
  return [
    {
      kind: liftKind,
      when,
      speed: Math.min(110, speed),
      wait,
      style,
      on: by,
      h: size,
      ...shared,
      ...more,
      ...at,
    },
    {
      kind: trackKind,
      ...shared,
      owner: by,
      w: across,
      h: down,
      dx: at.dx + (Math.max(...xs) + Math.min(...xs)) / 2,
      dy: at.dy + Math.max(...ys),
    },
  ]
}

// ---- Wheels ---------------------------------------------------------------------------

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

// ---- Seesaws -----------------------------------------------------------------------------

const step = 4
const rise = 16

const armOf = (it, other) => Math.max(-1, Math.min(1, (other.x - it.x) / (it.w / 2)))

const seesawKind = {
  returns: true,
  start(it) {
    it.tilt = it.side
    it.tiltV = 0
    it.blow = 0
    it.ridden = false
    it.struck = new Set()
    it.boards = Array.from({ length: it.w / step }, () => ({ left: 0, top: 0, right: 0, bottom: 0 }))
    shape(it, it.boards)
  },
  box: (it) => it.boards,
  step(it, w, dt) {
    const h = w.hero
    let pull = 0
    let mass = 1.5
    const weigh = (other, weight) => {
      const arm = armOf(it, other)
      pull += arm * weight
      mass += Math.abs(arm) * weight
    }
    const ridden = h.ground === it
    if (ridden) {
      weigh(h, 1 + (w.carried?.weight ?? 0))
      if (!it.ridden) it.blow += armOf(it, h) * h.impact
    }
    it.ridden = ridden
    // Coming down on it is worth far more than standing there.
    for (const other of w.awake) {
      if (other.under === it) {
        weigh(other, (other.weight ?? 1) + w.load(other))
        it.struck.delete(other)
      } else if (other.vy > 120 && other.weight > 0 && !it.struck.has(other)) {
        const above = heightAt(it, other.x) - other.y
        if (above < 0 || above > 14 || Math.abs(other.x - it.x) > it.w / 2) continue
        it.struck.add(other)
        it.blow += armOf(it, other) * other.weight * other.vy
      }
    }
    it.tiltV = (it.tiltV + (pull * 13 * dt + it.blow * 0.028) / mass) * (1 - 0.9 * dt)
    it.blow = 0
    const next = Math.max(-1, Math.min(1, it.tilt + it.tiltV * dt))
    if (next === it.tilt) {
      it.tiltV = 0
      return
    }
    if (!lean(it, w, next)) {
      it.tiltV = 0
      return
    }
    if (Math.abs(next) === 1) hit(it, w)
  },
  paint(it, b) {
    const { x, y, w: wide, tilt, style } = it
    const c = looks[style]
    b.d(ink, x - 13, y - 3, 27, 4)
    for (let n = 0; n < 14; n++) {
      b.d(ink, x - 4 - n * 0.55, y - 16 + n, 9 + n * 1.1, 1)
      b.d(looks.stone.base, x - 3 - n * 0.55, y - 15 + n, 7 + n * 1.1, 1)
      b.d(looks.stone.light, x - 3 - n * 0.55, y - 15 + n, 2, 1)
    }
    for (let n = 0; n < it.boards.length; n++) {
      const [u, v] = [x - wide / 2 + n * step, it.boards[n].top]
      const end = n === 0 || n === it.boards.length - 1
      b.d(ink, u - (n ? 0 : 1), v - 1, step + (end ? 1 : 0), 8)
      b.d(c.base, u, v, step, 6)
      b.d(c.mid, u, v, step, 4)
      if (n % 5 < 2) b.d(c.light, u, v, step, 3)
      b.d(c.rim, u, v, step, 1)
      if (n % 9 === 8) b.d(ink, u + 3, v + 1, 1, 5)
    }
    b.disk(ink, x, y - 15, 4)
    b.disk('#ef9954', x, y - 15, 2)
    b.d(cream, x - 1, y - 17, 2, 1)
    for (const side of [-1, 1]) {
      const v = R(y - 18 + side * tilt * rise)
      b.d(ink, x + side * (wide / 2 - 3) - 3, v - 1, 6, 9)
      b.d('#656985', x + side * (wide / 2 - 3) - 2, v, 4, 7)
      b.d('#efc49a', x + side * (wide / 2 - 3) - 2, v, 4, 1)
    }
  },
}

const heightAt = (it, x) => R(it.y - 18 + ((x - it.x) / (it.w / 2 - step / 2)) * it.tilt * rise)

function shape(it, list) {
  for (const [n, one] of list.entries()) {
    one.left = it.x - it.w / 2 + n * step
    one.right = one.left + step
    one.top = heightAt(it, one.left + step / 2)
    one.bottom = Math.min(it.y, one.top + 6)
  }
}

// Everything on the plank goes with it. If somebody is underneath, it stays.
function lean(it, w, tilt) {
  const h = w.hero
  const before = it.tilt
  const boxes = w.boxes.filter((one) => one.thing === it)
  it.tilt = tilt
  shape(it, boxes)
  const from = [h.x, h.y]
  if (h.ground === it) h.y = heightAt(it, R((h.x - it.x) / step - 0.5) * step + it.x + step / 2)
  let free = w.rests(h.ground, it)
    ? !w.plane.filled(R(h.x), R(h.y) - 34, R(h.y) - 8)
    : fits(w, h, R(h.x), R(h.y))
  for (const other of w.awake) {
    if (other.under !== it) continue
    const top = Math.min(
      ...boxes
        .filter((o) => o.right > other.x - other.w / 2 && o.left < other.x + other.w / 2)
        .map((o) => o.top),
    )
    if (Number.isFinite(top) && top !== other.y) free &&= slide(w, other, other.x, top)
    reseat(other, it)
  }
  for (const one of boxes) {
    if (!free) break
    for (const other of w.boxes) {
      if (other.ledge || other.thing === it || w.rests(other.thing, it)) continue
      if (
        other.left < one.right &&
        other.right > one.left &&
        other.top < one.bottom &&
        other.bottom > one.top
      )
        free = false
    }
  }
  if (free) {
    shape(it, it.boards)
    return true
  }
  it.tilt = before
  shape(it, boxes)
  ;[h.x, h.y] = from
  return false
}

// One end strikes the ground, and whoever stands on the other flies.
function hit(it, w) {
  const speed = Math.abs(it.tiltV)
  it.tiltV = 0
  if (speed < 0.5) return
  const down = it.x + it.tilt * (it.w / 2 - 6)
  w.call('thud', down, it.y, it, 60 + speed * 60)
  dust(w, down, it.y, 10, 5 + speed * 2)
  const h = w.hero
  const fling = (other) => {
    const arm = ((it.x - other.x) * it.tilt) / (it.w / 2)
    return arm > 0.3 ? Math.min(620, speed * arm * 235) : 0
  }
  if (h.ground === it && fling(h) > 190) {
    h.vy = -fling(h)
    h.ground = null
    h.flung = true
  }
  for (const other of w.awake)
    if (other.under === it && fling(other) > 190 && 'vy' in other) {
      other.vy = -fling(other) / Math.sqrt(other.weight ?? 1)
      other.under = null
    }
}

/**
 * A plank on a stone. Whatever is heavier goes down, the farther out the more, and a
 * heavy landing on one end throws whoever stands on the other into the air. Put it on
 * level ground, its letter in the middle.
 *
 * - `wide` squares
 * - `side` which end is down at first, left or right
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function seesaw({ wide = 7, side = -1, style = 'wood', ...more } = {}) {
  return { kind: seesawKind, side, style, h: 34, ...more, w: wide * size }
}

// ---- Crumbling boards --------------------------------------------------------------------

const crumbleKind = {
  returns: true,
  start(it, w) {
    it.state = 'whole'
    it.age = 9
    it.shake = 0
    it.ends = [-1, 1].map((side) => holds(it, w, side))
  },
  box: (it) => (it.state === 'gone' ? null : slab(it, it.style !== 'stone')),
  step(it, w, dt) {
    it.age += dt
    if (it.state === 'whole') {
      if (!w.load(it)) return
      it.state = 'loose'
      it.age = 0
      w.call('creak', it.x, it.y, it, 120)
    } else if (it.state === 'loose') {
      if (R(it.age * 9) !== R((it.age - dt) * 9))
        w.puff({ x: it.x, y: it.y - 4, vy: 10, wide: it.w / 2, count: 2, gravity: 190, life: 0.5 })
      if (it.age < it.after) return
      it.state = 'gone'
      it.age = 0
      w.call('crack', it.x, it.y, it, 220)
      dust(w, it.x, it.y, it.w / 2, 12)
    } else if (it.back && it.age > it.back) {
      const box = slab(it)
      const h = w.hero
      if (h.x + 9 > box.left && h.x - 9 < box.right && h.y > box.top && h.y - 34 < box.bottom) return
      for (const o of w.boxes)
        if (o.left < box.right && o.right > box.left && o.top < box.bottom && o.bottom > box.top) return
      it.state = 'whole'
      it.age = 0
      w.noise('wood', it.x, it.y)
      dust(w, it.x, it.y, it.w / 2, 5)
    }
  },
  paint(it, b, w) {
    const { x, w: wide, style, state, age } = it
    const [left, top] = [x - wide / 2, it.y - it.h]
    for (const end of it.ends) support(b, end, top)
    const draw = deck(wide, style)
    const loose = state === 'loose' && !w.reduced
    for (let n = 0; n < wide / size; n++) {
      let dy = 0
      const cut = [
        n * size + (n ? 3 : 0),
        Math.min(wide + 6, (n + 1) * size + (n === wide / size - 1 ? 6 : 3)),
      ]
      if (loose) dy = R(S(age * 46 + n * 2.1) * Math.min(1, age * 5))
      if (state === 'gone') {
        const late = age - ((n * 7) % 5) * 0.05
        dy = late > 0 ? 470 * late * late : 0
        if (dy > 190) {
          // Shortly before it is back each square slides up again.
          const left = it.back ? it.back - age - n * 0.06 : 9
          if (left > 0.35) continue
          dy = Math.max(0, left) * 40
        }
      }
      draw(b.ctx, left, top + dy, cut[0], cut[1])
    }
  },
}

// What an end lies on: a wall beside it, a rope from the roof or a post from below.
function holds(it, w, side) {
  const x = it.homeX + (side * it.w) / 2
  const y = it.homeY - it.h
  if (w.plane.filled(x + side * 4, y + 4, y + 12)) return { how: 'wall', x, side }
  const roof = roofOver(w, x - side * 5, y - 2)
  const foot = floorUnder(w, x - side * 5, y + size, 9)
  if (foot !== null && (roof === null || foot - y < y - roof))
    return { how: 'post', x: x - side * 5, side, to: foot }
  return { how: 'rope', x: x - side * 5, side, to: roof ?? y - 60 }
}
function support(b, { how, x, side, to }, top) {
  if (how === 'wall') {
    bar(b, ink, x - side * 13 - 1, top + 9, x, top + 22, 4)
    bar(b, '#bf7161', x - side * 12, top + 10, x, top + 21, 2)
  } else if (how === 'post') {
    b.d(ink, x - 3, top + 8, 7, to - top - 8)
    b.d('#694459', x - 2, top + 8, 5, to - top - 8)
    b.d('#bf7161', x - 2, top + 8, 1, to - top - 8)
    b.d(ink, x - 6, top + 11, 13, 5)
    b.d('#9f514b', x - 5, top + 12, 11, 3)
  } else {
    rope(b, x, to, top + 13)
    b.d(ink, x - 5, top + 11, 11, 6)
    b.d('#656985', x - 4, top + 12, 9, 4)
    b.d('#efc49a', x - 4, top + 12, 9, 1)
  }
}

/**
 * Boards or stone that shake when something steps on them, fall square by square and
 * come back. Its letter is the middle square; the surface lies on its upper line. The
 * ends find a wall, a post or a rope by themselves.
 *
 * - `wide` squares
 * - `after` seconds until they fall
 * - `back` seconds until they are back, 0 for never
 * - `style` 'wood', 'iron', 'stone', 'brass'; stone cannot be jumped through from below
 *
 * @param {any} [options]
 */
export function crumble({ wide = 3, after = 0.6, back = 4, style = 'wood', ...more } = {}) {
  return { kind: crumbleKind, after, back, style, h: size, free: true, ...more, ...span(wide, more) }
}

// ---- Springs --------------------------------------------------------------------------------

const drawSpring = {
  mushroom(b, x, y, flat) {
    const top = y - 26 + flat * 1.2
    b.d(ink, x - 5, top + 8, 11, y - top - 8)
    b.d('#3d8c86', x - 4, top + 8, 9, y - top - 8)
    b.d('#8fe3c8', x - 4, top + 8, 3, y - top - 9)
    b.d(ink, x - 7, y - 2, 15, 2)
    const wide = 21 + flat
    const deep = Math.max(4, 11 - flat * 0.7)
    const half = (n) => R(wide * Math.sqrt(1 - ((deep - n) / (deep + 1)) ** 2))
    for (let n = 0; n <= deep; n++) b.d(ink, x - half(n) - 1, top + n - 1, 2 * half(n) + 3, 3)
    for (let n = 0; n <= deep; n++) {
      const u = half(n)
      b.d(n < deep * 0.6 ? '#4bb39b' : '#25747b', x - u, top + n, 2 * u + 1, 1)
      if (n < deep * 0.35) b.d('#8fe3c8', x - u + 1, top + n, u * 1.5, 1)
    }
    b.d('#c9fff0', x - wide * 0.45, top, wide * 0.8, 1)
    for (const [u, v] of [
      [-13, 5],
      [-5, 3],
      [5, 4],
      [13, 6],
    ])
      b.d('#fff3bb', x + u, top + Math.min(v, deep - 1), 4, 2)
    b.d('#174d5c', x - wide + 4, top + deep, wide * 2 - 7, 2)
  },
  drum(b, x, y, flat) {
    const top = y - 20
    b.d(ink, x - 20, top, 41, 20)
    b.d('#6e3345', x - 19, top + 3, 39, 16)
    b.d('#a45658', x - 19, top + 3, 24, 16)
    b.d('#c75b55', x - 17, top + 3, 5, 16)
    for (let n = 0; n < 5; n++) {
      bar(b, '#efc49a', x - 18 + n * 8, top + 4, x - 14 + n * 8, top + 16)
      bar(b, '#efc49a', x - 14 + n * 8, top + 16, x - 10 + n * 8, top + 4)
    }
    for (const v of [1, 16]) {
      b.d(ink, x - 21, top + v - 1, 43, 5)
      b.d('#c9744c', x - 20, top + v, 41, 3)
      b.d(peach, x - 20, top + v, 41, 1)
    }
    b.d('#fff3bb', x - 18, top - 1 + (flat ? 1 : 0), 37, 2)
    if (flat) b.d('#c9a58c', x - 10 - flat, top + flat * 0.6, 21 + flat * 2, 2)
  },
  mattress(b, x, y, flat) {
    const top = y - 15 + flat * 0.8
    for (const u of [-23, 19]) b.d(ink, x + u, y - 6, 5, 6)
    b.d(ink, x - 26, y - 8, 53, 5)
    b.d('#9f514b', x - 25, y - 7, 51, 3)
    b.d(ink, x - 25, top, 51, y - top - 6)
    b.d(ink, x - 26, top + 2, 53, y - top - 9)
    b.d('#77708c', x - 24, top + 1, 49, y - top - 8)
    b.d('#c9b3b8', x - 24, top + 1, 49, Math.max(2, (y - top) * 0.32))
    b.d('#fff3bb', x - 24, top + 1, 46, 1)
    for (let u = -20; u < 22; u += 8) {
      b.d('#a45658', x + u, top + 1, 2, y - top - 8)
      b.d('#555073', x + u + 4, top + 4, 2, 1)
    }
  },
  coil(b, x, y, flat) {
    const top = y - 24 + flat
    b.d(ink, x - 15, y - 5, 31, 5)
    b.d('#656985', x - 14, y - 4, 29, 3)
    b.d('#efc49a', x - 14, y - 4, 27, 1)
    // Fewer pixels between the turns the farther it is pressed.
    const turns = 4
    const step = (y - top - 11) / turns
    for (let n = 0; n < turns; n++) {
      const v = top + 7 + n * step
      bar(b, ink, x - 10, v + step - 1, x + 9, v - 1, 4)
      bar(b, '#454a68', x - 9, v + step * 0.7, x + 8, v + step * 0.4, 1)
      bar(b, '#928a9c', x - 9, v + step, x + 9, v, 2)
      b.d('#efc49a', x + 4, v, 5, 1)
    }
    b.d(ink, x - 17, top - 1, 35, 9)
    b.d('#9b4c40', x - 16, top, 33, 7)
    b.d('#c9744c', x - 16, top, 33, 5)
    b.d('#ef9954', x - 16, top + 1, 24, 2)
    b.d(cream, x - 16, top, 33, 1)
    for (const u of [-13, 11]) b.d(ink, x + u, top + 3, 2, 2)
  },
}
// How high each of them is, how wide it catches her and how far it gives.
const springs = {
  mushroom: { tall: 26, wide: 44, give: 9, dust: ['#8fe3c8', '#fff3bb'] },
  drum: { tall: 20, wide: 40, give: 4, dust: ['#efc49a', '#77708c'] },
  mattress: { tall: 14, wide: 52, give: 6, dust: ['#c9b3b8', '#77708c'] },
  coil: { tall: 24, wide: 34, give: 9, dust: ['#efc49a'] },
}

const springKind = {
  grip: 1,
  start(it) {
    it.flat = it.flatV = it.held = 0
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    top: it.y - it.h,
    right: it.x + it.w / 2,
    bottom: it.y,
    ledge: true,
  }),
  push(it, w, h, input) {
    // Holding Down she can sit on it.
    if (h.ground !== it || input.down || h.low || h.carried) {
      it.held = 0
      return
    }
    if (++it.held < 7) return
    it.held = 0
    fling(it, w, h, 1)
    h.ground = null
    h.coyote = h.buffer = 0
    h.flung = true
  },
  step(it, w, dt) {
    for (const other of w.awake)
      if (other.under === it && 'vy' in other && other.weight < 3) {
        other.under = null
        fling(it, w, other, 0.8 / Math.sqrt(Math.max(1, other.weight)))
      }
    const goal = it.held || w.load(it) ? it.give : 0
    settle(it, 'flat', goal, dt, goal ? 900 : 420, goal ? 40 : 9)
  },
  paint(it, b, w) {
    const flat = R(Math.max(w.reduced ? 0 : -4, Math.min(it.give, it.flat)))
    drawSpring[it.style](b, it.x, it.y, flat)
  },
}

function fling(it, w, body, part) {
  body.vy = -Math.sqrt(2 * defaultMovement.gravity * it.power * size) * part
  it.flat = it.give
  it.flatV = 0
  w.call('pop', it.x, it.y - it.h, it, 180)
  w.puff({ x: it.x, y: it.y - it.h, wide: it.w / 3, vy: -30, count: 7, colors: springs[it.style].dust })
}

/**
 * Something that bounces her, and crates and stones a little lower. Holding Down she can
 * sit on it. She can walk past in front of it and has to jump on.
 *
 * - `power` squares it throws her above itself
 * - `style` 'mushroom', 'drum', 'mattress', 'coil'
 *
 * @param {any} [options]
 */
export function spring({ power = 6, style = 'mushroom', ...more } = {}) {
  const { tall, wide, give } = springs[style]
  return { kind: springKind, power, style, give, w: wide, h: tall, ...more }
}

// ---- Ropes to swing on -----------------------------------------------------------------------

const reach = 36
const pullDown = 760

function swinging(it, w, h, input, dt) {
  const side = Number(!!input.right) - Number(!!input.left)
  if (side) h.dir = side
  if (input.jump || input.drop) {
    h.hold = null
    h.grip = 0.45
    it.rider = false
    const along = it.v * it.long
    h.vx = input.jump ? along * C(it.a) * 1.15 : 0
    h.vy = input.jump ? Math.min(-150, -Math.abs(along * S(it.a)) * 0.9 - 265) : 0
    h.flung = h.aloft = input.jump
    w.noise('whoosh', h.x, h.y)
    return
  }
  // Leaning with the swing drives it, against it brakes.
  it.v += side * 2.3 * dt
  turn(it, dt, 0.22)
  const [x, y] = knotAt(it)
  const free = shiftX(w, h, x - h.x)
  const support = shiftY(w, h, y + reach - h.y)
  if (!free || Math.abs(h.y - y - reach) > 3) {
    it.v *= -0.35
    it.a = Math.asin(Math.max(-0.95, Math.min(0.95, (h.x - it.homeX) / it.long)))
  }
  if (support) {
    h.hold = null
    h.ground = support
    h.vx = h.vy = 0
    h.grip = 0.3
    it.rider = false
  }
}

function turn(it, dt, drag) {
  it.v += (-(pullDown / it.long) * S(it.a) - it.v * drag) * dt
  it.a += it.v * dt
  if (Math.abs(it.a) > 1.2) {
    it.a = Math.sign(it.a) * 1.2
    it.v *= 0.2
  }
}
const knotAt = (it) => [it.homeX + it.long * S(it.a), it.roof + it.long * C(it.a)]

const swingKind = {
  layer: 1,
  reach: 16,
  prompt: (it) => (it.rider ? null : 'Hold'),
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY + 4) ?? it.homeY
    it.a = it.v = 0
    it.rider = false
    ;[it.x, it.y] = knotAt(it)
  },
  use(it, w, h) {
    take(it, w, h)
    return 'operate'
  },
  touch(it, w, h) {
    if (!h.ground && !h.swimming && !(h.grip > 0) && !w.carried) take(it, w, h)
  },
  step(it, w, dt) {
    const h = w.hero
    // Wound back or carried off, she is no longer on it.
    if (it.rider && h.hold !== it.hold) it.rider = false
    if (!it.rider) {
      if (Math.abs(h.x - it.x) < 14 && h.y > it.y - 20 && h.y - 36 < it.y)
        it.v += (h.vx / it.long) * dt * 3
      turn(it, dt, 0.5)
    }
    ;[it.x, it.y] = knotAt(it)
    if (it.rider && Math.sign(it.v) !== it.way) {
      it.way = Math.sign(it.v)
      w.noise('creak', it.homeX, it.roof, { soft: true })
    }
  },
  paint(it, b) {
    const { homeX, roof, long, a, style } = it
    const c = looks[style]
    b.d(ink, homeX - 8, roof - 4, 17, 10)
    b.d(looks.iron.base, homeX - 7, roof - 3, 15, 8)
    b.d(looks.iron.light, homeX - 7, roof - 3, 12, 2)
    b.d(looks.iron.rim, homeX - 7, roof - 3, 14, 1)
    // The rope lags a little behind, so it bows.
    const bow = Math.max(-7, Math.min(7, -it.v * 3.4))
    const parts = 7
    let [px, py] = [homeX, roof + 4]
    for (let n = 1; n <= parts; n++) {
      const k = n / parts
      const [x, y] = [homeX + long * k * S(a) + bow * S(k * Math.PI), roof + long * k * C(a)]
      bar(b, '#452b3e', px - 1, py, x - 1, y, 4)
      bar(b, style === 'iron' ? '#928a9c' : c.light, px, py, x, y, 2)
      if (n % 2) b.d(peach, x - 1, y - 2, 4, 1)
      ;[px, py] = [x, y]
    }
    b.disk(ink, px, py, 6)
    b.disk(c.mid, px, py, 5)
    b.disk(c.light, px - 1, py - 1, 3)
    b.d(c.rim, px - 3, py - 4, 5, 1)
    bar(b, ink, px - 3, py + 3, px + 2, py - 3)
    for (const u of [-3, 0, 3]) b.d(u ? c.mid : c.light, px + u, py + 6, 2, 5 + (u ? 0 : 2))
  },
}

function take(it, w, h) {
  it.rider = true
  it.way = 0
  // She brings her own speed with her.
  it.v = Math.max(-3.4, Math.min(3.4, it.v * 0.4 + (h.vx * C(it.a)) / it.long))
  h.ground = null
  h.low = h.flung = h.aloft = false
  h.vx = h.vy = h.buffer = 0
  it.hold = h.hold = {
    kind: 'swing',
    stance: 'hang',
    step: (her, input, dt) => swinging(it, w, her, input, dt),
  }
  w.noise('rope', it.x, it.y)
}

/**
 * A rope with a knot she catches in a jump or with E. Left and right drive the swing,
 * Jump leaps off with all its speed, Down lets go. Its letter is the square under the roof.
 *
 * - `long` squares from the roof to the knot; leave three below it for her
 * - `style` 'wood', 'iron', 'stone', 'brass'; hemp or chain
 *
 * @param {any} [options]
 */
export function swing({ long = 5, style = 'wood', ...more } = {}) {
  return { kind: swingKind, long: long * size, style, w: 14, h: 14, hang: true, ...more }
}

// ---- Pendulums ----------------------------------------------------------------------------------

const pendulumKind = {
  layer: -1,
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY + 4) ?? it.homeY
    it.rate = Math.sqrt(330 / it.long)
    it.turns = it.phase * 2 * Math.PI
    it.part = w.meets(it) ? 1 : 0
    ;[it.x, it.y] = bobAt(it)
  },
  box: (it) => slab(it, true),
  step(it, w, dt) {
    it.part = toward(it.part, w.meets(it) ? 1 : 0, dt * 0.35)
    const before = Math.sign(C(it.turns))
    it.turns += it.rate * dt
    if (it.part > 0.2 && Math.sign(C(it.turns)) !== before)
      w.noise('creak', it.homeX, it.roof, { soft: true })
    sweep(w, it, ...bobAt(it))
  },
  paint(it, b) {
    const { homeX, roof, style, w: wide } = it
    const [x, top] = [R(it.x), R(it.y) - it.h]
    casing(b, homeX - 13, roof - 5, 27, 12, 'iron')
    for (const side of [-1, 1]) {
      bar(b, ink, homeX - 2 + side * 4, roof + 4, x - 2 + side * (wide / 2 - 5), top, 5)
      bar(b, looks[style].mid, homeX - 1 + side * 4, roof + 4, x - 1 + side * (wide / 2 - 5), top, 3)
      bar(b, looks[style].light, homeX - 1 + side * 4, roof + 4, x - 1 + side * (wide / 2 - 5), top)
    }
    b.disk(ink, homeX, roof + 4, 4)
    b.disk('#ef9954', homeX, roof + 4, 2)
    deck(wide, style)(b.ctx, x - wide / 2, top)
  },
}
function bobAt(it) {
  const a = it.wideness * it.part * S(it.turns)
  return [it.homeX + it.long * S(a), it.roof + it.long * C(a) + it.h]
}

/**
 * A platform hanging from the roof that swings to and fro. She jumps up through it. While
 * its signal is off it comes to rest. Its letter is the square under the roof.
 *
 * - `long` squares from the roof to the deck
 * - `wide` squares
 * - `swing` how far to each side, in squares
 * - `phase` where it begins, in swings from 0 to 1
 * - `when` the signals it waits for
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function pendulum({
  long = 7,
  wide = 3,
  swing: far = 4,
  phase = 0,
  when,
  style = 'brass',
  ...more
} = {}) {
  const wideness = Math.asin(Math.min(0.9, far / long))
  return {
    kind: pendulumKind,
    long: long * size,
    wideness,
    phase,
    when,
    style,
    h: size,
    hang: true,
    ...more,
    w: wide * size,
  }
}
