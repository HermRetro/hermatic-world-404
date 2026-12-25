import { speck } from '../paint/raster.js'
import { airs } from './tones.js'
import { halo, hull, poses, smooth, stamp, toward } from './marks.js'
import { seldom, wings } from './giants.js'
import { behindOf, seen, sound } from './stage.js'

// What passes far away: a train, a shoal, a piece of the hills, an arrow.
const R = Math.round
const S = Math.sin
const C = Math.cos
const ink = '#0f1229'

const car = 58
const coupled = car + 3
// Where in its carriage the one who looks out is sitting.
const seat = 12

/**
 * A night train with lit windows. Everybody in it reads or sleeps, except one passenger, who looks at
 * her all the way. With a `hint` the train stops for a while so that this one window is right behind
 * that place. Runs on the ground of its layer, best a `viaduct`. `way` is 1 or -1, `pace` its speed,
 * `cars` how many carriages it has.
 */
export function train({
  way = 1,
  pace = 74,
  cars = 7,
  air = airs.dusk.near,
  lamp = '#ffcc87',
  ...rest
} = {}) {
  const looker = Math.floor(cars / 2) + 1
  const dyes = ['#6a3f52', '#6a3f52', '#4a3657']
  // 0 the engine, 1 to 3 carriages, 4 the last one with its open platform.
  const show = poses(
    car + 8,
    36,
    (b, n) => {
      const { d, disk, rnd } = b
      // Not two of them have the same people in them.
      for (let i = 0; i < n * 7; i++) rnd()
      const half = car / 2
      for (const x of n ? [-19, -11, 11, 19] : [-20, -10, 2, 14]) {
        const r = !n && x > -15 && x < 10 ? 5 : 3
        disk(ink, x, -r, r)
        disk(air.body, x, -r, r - 2)
        d(air.rim, x - 1, -2 * r + 1, 2)
      }
      d(ink, -half, -7, car, 3)
      if (!n) {
        // Tender, cab, boiler, chimney.
        d(ink, -half, -17, 15, 12)
        for (let x = 0; x < 13; x++) d(air.shade, -half + 1 + x, -18 - R(2 * S(x * 0.7) ** 2), 1, 4)
        d(ink, -half + 17, -25, 14, 20)
        d(dyes[0], -half + 18, -23, 12, 16)
        d(ink, -half + 15, -27, 18, 3)
        d(air.rim, -half + 15, -27, 17)
        d(lamp, -half + 21, -21, 6, 6)
        d('#fff3bb', -half + 21, -21, 6, 1)
        d(ink, -half + 31, -19, 25, 13)
        d(air.body, -half + 31, -18, 24, 10)
        d(air.rim, -half + 31, -18, 24)
        for (const x of [37, 45]) d(ink, -half + x, -18, 1, 11)
        d(ink, 20, -26, 6, 9)
        d(ink, 18, -28, 10, 3)
        d(air.rim, 18, -28, 9)
        d(ink, 8, -22, 5, 4)
        d('#fff3bb', half - 2, -16, 3, 4)
        return
      }
      const end = n === 4 ? 9 : 0
      d(ink, -half + end, -25, car - end, 19)
      d(dyes[n % 3], -half + end + 1, -24, car - end - 2, 16)
      d(air.rim, -half + end + 1, -10, car - end - 2)
      d(ink, -half + end - 1, -27, car - end + 2, 3)
      d(air.body, -half + end + 2, -28, car - end - 4, 2)
      d(air.rim, -half + end + 2, -28, car - end - 5)
      if (end) {
        d(ink, -half, -7, 10, 2)
        for (const x of [0, 4]) d(ink, -half + x, -15, 1, 9)
        d(ink, -half, -16, 10)
        d('#d9705f', -half + 1, -20, 2, 3)
      }
      for (let i = 0; i < 6 - (end ? 1 : 0); i++) {
        const x = half - 10 - i * 9
        const lit = rnd() > 0.13
        d(ink, x - 1, -22, 8, 10)
        d(lit ? lamp : air.shade, x, -21, 6, 8)
        if (!lit) continue
        d('#fff3bb', x, -21, 6, 2)
        // Heads over newspapers, heads against the glass, a hat.
        const who = rnd()
        if (who < 0.62) {
          const u = x + 1 + R(rnd() * 2)
          d('#5b3142', u, -17, 3, 4)
          if (who < 0.2) d('#e7dcc0', u + 2, -15, 2, 2)
          else if (who < 0.36) d('#5b3142', u - 1, -17, 5)
        }
      }
    },
    34,
  )
  const long = (cars + 1) * coupled
  // Where the engine has to stop for the one at the window to be behind the hint.
  const halt = (it, w) => behindOf(it, w, it.hint).x + way * (looker * coupled - seat)
  return {
    act: {
      name: 'train',
      large: true,
      passes: true,
      fade: 1.2,
      lasts: 12,
      begin(it, w) {
        it.x = w.hero.x * it.layer.rate - way * wings
        if (w.reduced) it.x = it.hint ? halt(it, w) : w.hero.x * it.layer.rate + (way * long) / 2
        it.speed = 1
        it.gone = it.waits = 0
        it.stop = null
        sound(it, w, 'train', { range: 1500 })
      },
      hold() {},
      step(it, w, dt) {
        const beat = Math.floor(it.gone / 62)
        if (it.hint && !it.waits && it.stop === null) {
          // It pulls up in time, and the place it stops at stays where it is.
          const goal = halt(it, w)
          if ((goal - it.x) * way < pace) it.stop = goal
        }
        if (it.stop !== null) {
          const left = (it.stop - it.x) * way
          it.speed = Math.max(0.04, Math.min(1, Math.sqrt(Math.max(0, left) / pace)))
          if (left <= 0.5) {
            it.speed = 0
            it.waits += dt
            if (it.waits > 6) {
              it.stop = null
              sound(it, w, 'train')
            }
          }
        } else it.speed = toward(it.speed, 1, dt * 0.35)
        it.gone += pace * it.speed * dt
        it.x += way * pace * it.speed * dt
        if (Math.floor(it.gone / 62) !== beat) sound(it, w, 'wheels', { volume: 0.5 })
        if (seen(it, w).x * way > wings + long) it.over = true
        // She has walked away with it, or far behind it.
        if (it.age > 60) it.over = true
      },
      paint(it, b, s) {
        const { ctx, d } = b
        const y = it.y
        const bob = (n) => (it.speed > 0.2 && S(it.gone * 0.22 + n * 1.7) > 0.86 ? 1 : 0)
        // The light it pushes along before it, and the smoke it leaves.
        const nose = it.x + way * (car / 2 + 1)
        for (let j = 0; j < 84; j += 4) {
          const h = 3 + j * 0.13
          d(
            j < 36 ? '#ffdb872e' : '#ffdb8717',
            way > 0 ? nose + j : nose - j - 4,
            y - 14 - h / 2,
            4,
            h + j * 0.05,
          )
        }
        for (let n = 0; n < 11; n++) {
          const age = ((it.gone / 16 + n) % 11) / 11
          const x = it.x + way * 23 - way * age * (60 + 90 * it.speed)
          const r = 3 + age * 8
          const up = y - 31 - age * 34 - 3 * S(age * 9 + n)
          b.disk(air.rim + (age < 0.35 ? 'cc' : age < 0.7 ? '88' : '40'), x, up, r, r * 0.6)
        }
        for (let n = cars; n >= 0; n--) {
          const x = it.x - way * n * coupled
          if (x < s.left - car || x > s.right + car) continue
          const kind = n === 0 ? 0 : n === cars ? 4 : 1 + ((n * 2) % 3)
          show(ctx, x, y - bob(n), kind, way < 0)
          if (n) s.shine(x, y - 17, 34, lamp, 0.32)
          if (n === looker) this.face(it, d, x + way * seat, y - bob(n), s)
        }
        s.shine(nose, y - 14, 40, lamp, 0.7)
      },
      // Close to the glass, both hands on it.
      face(it, d, x, y, { w }) {
        const goal = behindOf(it, w, w.hero).x
        const look = Math.abs(goal - x) < 22 ? 0 : Math.sign(goal - x)
        d(ink, x - 4, y - 22, 9, 10)
        d(lamp, x - 3, y - 21, 7, 8)
        d('#fff3bb', x - 3, y - 21, 7)
        d(ink, x - 2, y - 20, 5, 4)
        d('#f4e4d0', x - 2, y - 18, 5, 3)
        d(ink, x - 1 + look, y - 17)
        d(ink, x + 1 + look, y - 17)
        d('#f4e4d0', x - 3, y - 14, 1, 1)
        d('#f4e4d0', x + 3, y - 14, 1, 1)
        d(ink, x - 1, y - 15, 3, 2)
      },
    },
    comes: seldom,
    ...rest,
  }
}

// ---------------------------------------------------------------------------

const swarms = {
  // Seen from the side, from an angle, and turned edge-on, when it catches the light.
  fish: [
    ['..bbbb..b', '.bBBBBBbb', 'bBlBBBBbb', '..llll..b'],
    ['..bbb.b', '.bBBBbb', '.llll.b'],
    ['.l.', 'lll', 'lll', '.l.'],
  ],
  birds: [
    ['bb.....bb', '.bbb.bbb.', '...bbB...', '....b....'],
    ['...bbB...', '..bbbbb..', '.bb...bb.', 'b.......b'],
    ['b...b', '.b.b.', '..l..'],
  ],
  moths: [['l.l', '.b.'], ['.l.', 'lbl'], ['l']],
}

/**
 * A shoal or a flock that turns like one thing. Something loud drives it apart for a moment; when she
 * sits still and there is a `hint`, it gathers in front of that place. `kind` is `'fish'`, `'birds'` or
 * `'moths'`, `many` how many, `span` how far it roams to each side and up, `pace` 1 for an even speed.
 */
export function flock({
  kind = 'fish',
  many = 54,
  span = [190, 44],
  pace = 1,
  air = airs.deep.near,
  light = '#a5d8d4',
  ...rest
} = {}) {
  const shapes = swarms[kind]
  const show = poses(
    12,
    8,
    (b, n) =>
      stamp(b, shapes[n], { b: air.shade, B: air.rim, l: light }, -(shapes[n][0].length >> 1), -2),
    4,
  )
  const [wide, high] = span
  const own = Array.from({ length: many }, (_, n) => {
    const a = speck(n, 1, 44) * 6.3
    const r = Math.sqrt(speck(n, 2, 44))
    return {
      late: 1 + r * C(a),
      off: r * S(a) * (kind === 'moths' ? 26 : 25),
      beat: speck(n, 3, 44),
    }
  })
  // One way through the water for all of them; each is only a little earlier or later on it.
  const alongX = (u) => S(u) * 0.78 + S(u * 2.3 + 1) * 0.22
  const alongY = (u) => S(u * 1.7 + 2) * 0.7 + S(u * 3.1) * 0.3
  return {
    act: {
      name: 'flock',
      start(it) {
        it.swum = 40
        it.gather = it.scare = 0
        it.goalX = it.homeX
        it.goalY = it.homeY
      },
      hear(it, name) {
        if (
          name === 'thud' ||
          name === 'splash' ||
          name === 'bell' ||
          name === 'crack' ||
          name === 'roar'
        )
          it.scare = 1
      },
      // Held still they are a cloud that hangs there, or hangs where the hint is.
      hold(it, w, dt) {
        this.lean(it, w, dt)
      },
      lean(it, w, dt) {
        const called = it.hint && w.quiet >= 1
        if (called) {
          const goal = behindOf(it, w, it.hint)
          it.goalX = goal.x
          it.goalY = goal.y
        }
        it.gather = toward(it.gather, called ? 1 : 0, dt * 0.35)
      },
      step(it, w, dt) {
        this.lean(it, w, dt)
        it.scare = Math.max(0, it.scare - dt * 0.4)
        it.swum += dt * 0.42 * pace * (1 + 1.6 * it.scare)
      },
      paint(it, { ctx }, s) {
        const g = smooth(it.gather)
        const flung = 1 + 2.6 * smooth(it.scare)
        const reach = 1 - 0.8 * g
        const cx = it.homeX + (it.goalX - it.homeX) * g
        const cy = it.homeY + (it.goalY - it.homeY) * g
        for (const [n, one] of own.entries()) {
          const u = it.swum - one.late * (0.42 + 0.5 * g)
          const x = alongX(u) * wide * reach
          const step = (alongX(u + 0.02) * wide * reach - x) / 0.02
          const y = alongY(u) * high * reach + one.off * flung
          const edge = Math.abs(step) < 34 * reach
          const flap = kind !== 'fish' && Math.floor(s.t * 2.8 + one.beat * 2) % 2
          const pose = edge ? 2 : flap ? 1 : Math.abs(step) < 70 * reach && kind === 'fish' ? 1 : 0
          const px = cx + x + one.off * 0.5 * (flung - 1) * (n % 2 ? 1 : -1)
          show(ctx, px, cy + y, pose, step > 0)
        }
      },
    },
    ...rest,
  }
}

// ---------------------------------------------------------------------------

/**
 * A square drops out of the far land without a sound. Its hole stays. Much later, `after` seconds, a
 * thud.
 * `x` and `y` say where the square is cut from: choose a place where the layer has something in it. Only
 * works in a layer with art. `size` is its edge in pixels.
 */
export function dropout({ size = 24, after = 9, air = airs.dusk.far, ...rest } = {}) {
  const loose = 1.6
  const half = size / 2
  return {
    act: {
      name: 'dropout',
      lasts: after,
      fade: 0.1,
      start(it, w) {
        it.missing = w.kept(it)
        it.fell = 0
      },
      begin(it) {
        it.missing = false
        it.fell = 0
        it.landed = false
      },
      hold(it) {
        it.missing = true
        it.fell = 999
      },
      step(it, w, dt) {
        if (it.age > loose) {
          it.missing = true
          it.fell = 34 * (it.age - loose) ** 2
        }
        if (it.age < after) return
        if (!it.landed) {
          it.landed = true
          sound(it, w, 'thud', { volume: 1.3, range: 1600 })
        }
        if (it.age > after + 5) it.over = true
      },
      stay(it, { d }, s) {
        if (!it.missing) return
        const x = R(it.x - half)
        const y = R(it.y - half)
        d(ink, x - 1, y - 1, size + 2, size + 2)
        d(air.mist, x, y, size, size)
        d(air.back, x, y, size, size * 0.6)
        d('#fff3bb', x + size * 0.68, y + 5)
        d(air.rim, x + size * 0.3, y + 9)
        // The edge of the hole still has its thickness on two sides.
        d(air.shade, x, y, size, 2)
        d(air.shade, x, y, 2, size)
        if (s.t % 7 > 6.4) d('#fff3bb', x + size * 0.68 - 1, y + 5, 3)
      },
      paint(it, b, s) {
        const { d } = b
        if (it.fell > 620) return dust(it, b, s)
        const early = Math.min(1, it.age / loose)
        const shake = !it.missing && early > 0.4 ? R(S(it.age * 17) * 0.8) : 0
        const x = R(it.x - half) + shake
        const y = R(it.y - half + it.fell)
        d(ink, x - 1, y - 1, size + 2, size + 2)
        s.piece(it.x - half, it.y - half, size, size, x, y)
        d(air.rim, x, y, size)
        d(air.rim, x, y, 1, size)
      },
    },
    comes: { after: 3, once: true },
    ...rest,
  }

  // Where it came down something rises over the hills, a good while after it should have.
  function dust(it, b, s) {
    const since = it.age - after
    if (since < 0 || since > 5) return
    const foot = s.foot + 6
    for (let n = 0; n < 12; n++) {
      const u = (n - 5.5) * (3 + since * 3.4)
      const up = since * (6 + 5 * speck(n, 4, 9)) - since * since * 0.7
      const r = (4 + since * 1.7) * (1.2 - Math.abs(n - 5.5) / 8)
      b.disk(air.rim + (since < 1.6 ? '60' : since < 3.2 ? '3c' : '20'), it.x + u, foot - up, r, r * 0.6)
    }
  }
}

// ---------------------------------------------------------------------------

/**
 * An arrow the size of a house crosses the sky, slows down over a star and clicks on it. With a `hint`
 * it takes hold of the star and drags it to that place, and there the star stays. `x` and `y` are the
 * star's.
 */
export function arrow({ size = 1, air = airs.high.far, star = '#fff3bb', ...rest } = {}) {
  const high = R(62 * size)
  const shape = [
    [0, 0],
    [0, 0.74],
    [0.17, 0.59],
    [0.29, 0.87],
    [0.43, 0.81],
    [0.31, 0.54],
    [0.54, 0.54],
  ].map(([u, v]) => [u * high, v * high])
  const show = poses(
    high + 12,
    high + 12,
    (b) => {
      const at = (dx, dy, k = 1) => shape.map(([u, v]) => [u * k + dx, v * k + dy])
      hull(b, ink, at(3, 4))
      hull(b, ink, at(0, -2))
      hull(b, ink, at(0, 2))
      hull(b, ink, at(-2, 0))
      hull(b, ink, at(2, 0))
      hull(b, air.rim, at(0, 0))
      // Lit from the left like everything else, and as old as the hills.
      hull(b, '#c9c8dc', [
        [2, 6],
        [2, high * 0.66],
        [high * 0.15, high * 0.54],
        [high * 0.24, high * 0.4],
      ])
      for (let n = 0; n < 9; n++)
        b.d(air.back, 4 + b.rnd() * high * 0.2, high * (0.2 + 0.4 * b.rnd()), 3, 1)
      b.d('#fff3bb', 1, 3, 1, high * 0.6)
    },
    4,
  )
  const click = 7
  const drag = 5
  return {
    act: {
      name: 'arrow',
      large: true,
      lasts: 10,
      fade: 0.6,
      start(it, w) {
        it.starX = it.homeX
        it.starY = it.homeY
        if (w.kept(it)) this.settle(it)
      },
      goal: (it) => [it.hint.x * it.layer.rate, it.hint.y * it.layer.rate - 34],
      settle(it) {
        if (it.hint) [it.starX, it.starY] = this.goal(it)
      },
      begin(it) {
        it.fromX = it.starX
        it.fromY = it.starY
        it.last = 0
      },
      hold(it) {
        this.settle(it)
        it.age = Math.max(it.age, click)
      },
      step(it, w) {
        const { age } = it
        const { last } = it
        it.last = age
        const at = (when) => last < when && age >= when
        if (at(click)) sound(it, w, 'tick', { volume: 1.4 })
        if (it.hint) {
          const u = smooth((age - click - 0.8) / drag)
          const [goalX, goalY] = this.goal(it)
          it.starX = it.fromX + (goalX - it.fromX) * u
          it.starY = it.fromY + (goalY - it.fromY) * u - 30 * S(u * Math.PI)
          if (at(click + drag + 1.6)) sound(it, w, 'tick', { volume: 1.1 })
        }
        if (age > click + (it.hint ? drag : 0) + 10) it.over = true
      },
      stay(it, { ctx, d }, s) {
        const x = R(it.starX)
        const y = R(it.starY)
        const wide = s.t % 5 > 4.2 ? 1 : 0
        halo(ctx, x, y, 11, star)
        d(star, x - 3 - wide, y, 7 + 2 * wide)
        d(star, x, y - 3 - wide, 1, 7 + 2 * wide)
        d('#ffffff', x - 1, y - 1, 3, 3)
        s.shine(x, y, 12, star, 0.4)
      },
      paint(it, { ctx, d }, s) {
        const { age } = it
        const held = age > click && age < click + (it.hint ? drag + 1.6 : 0.7)
        const out = Math.max(0, age - click - (it.hint ? drag : 0) - 2.4)
        // In along a bow, a little too far, back again: somebody's hand is on it.
        const u = smooth(age / (click - 1.6))
        const over = age < click ? 7 * S(Math.min(1, Math.max(0, (age - click + 2.6) / 2)) * Math.PI) : 0
        const x = it.starX - (1 - u) * 430 + over + out * out * 13
        const y = it.starY + (1 - u) * 110 - 46 * S(u * Math.PI) + over * 0.4 - out * out * 5
        const press = held && !it.hint ? 1 : 0
        if (held || (age >= click && age < click + 1.8)) {
          const r = 9
          const run = Math.floor(s.t * 3)
          for (let n = -r; n <= r; n++) {
            if ((n + r + run) % 4 > 1) continue
            d(star, it.starX + n, it.starY - r)
            d(star, it.starX - n, it.starY + r)
            d(star, it.starX + r, it.starY + n)
            d(star, it.starX - r, it.starY - n)
          }
        }
        show(ctx, x + press, y + press)
      },
    },
    comes: seldom,
    ...rest,
  }
}
