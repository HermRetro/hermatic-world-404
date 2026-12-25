import { ink, cream } from '../../../../art/brush.js'
import { size, air, colOf, rowOf } from '../../tiles.js'
import {
  deck,
  bar,
  chain,
  rope,
  cog,
  pilot,
  casing,
  span,
  slide,
  reveal,
  dust,
  floorUnder,
  roofOver,
  spring as settle,
} from './machinery.js'
import { toward } from '../../numbers.js'
import { slab, tell } from './shared.js'

const R = Math.round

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
  tell(it, w, 'leaves')
}

function decide(it, w, dt) {
  const on = w.meets(it)
  if (it.wait !== undefined) {
    // By itself, from end to end.
    if (!on) return false
    if (it.along === it.goal && (it.rested += dt) >= it.wait) {
      it.rested = 0
      it.goal = it.goal ? 0 : it.length
      tell(it, w, 'leaves')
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
  // Somebody of the land stands at one of its ends and wants to have it there. `y` is their floor.
  summon(it, w, y) {
    if (it.wait !== undefined || it.when !== undefined || it.along !== it.goal || w.load(it)) return
    const far = (at) => Math.abs(it.homeY - it.h + pointAt(it, at)[1] - y)
    const goal = far(0) < far(it.length) ? 0 : it.length
    if (goal !== it.goal) send(it, w, goal, 0.3)
  },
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
    tell(it, w, 'comes')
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
 * - `calls` the name of a sound it calls when it sets off and arrives, or `{ leaves, comes }`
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
  // Both belong to the same side of the handheld and to the same pages.
  const { era, page } = more
  const shared = { points, cuts, length, free: true, era, page }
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
