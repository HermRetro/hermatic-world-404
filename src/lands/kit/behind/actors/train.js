import { airs } from '../tones.js'
import { poses } from '../marks.js'
import { toward } from '../../numbers.js'
import { seldom, wings } from './usual.js'
import { alongOf, behindOf, seen, sound } from '../stage.js'

// What passes far away: a train, a shoal, a piece of the hills, an arrow.
const R = Math.round
const S = Math.sin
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
        it.x = alongOf(it, w) * it.layer.rate - way * wings
        if (w.reduced) it.x = it.hint ? halt(it, w) : alongOf(it, w) * it.layer.rate + (way * long) / 2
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
