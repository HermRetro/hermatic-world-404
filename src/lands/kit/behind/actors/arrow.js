import { airs } from '../tones.js'
import { halo, hull, poses, smooth } from '../marks.js'
import { seldom } from './usual.js'
import { sound } from '../stage.js'

const R = Math.round
const ink = '#0f1229'
const S = Math.sin

/** The pointer itself, `show(ctx, x, y)` with its tip at x, y. */
export function pointer(size, air) {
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
  // The tip lies in the middle of its sheet, and nothing is left of that.
  return poses(
    2 * R(high * 0.6) + 12,
    high + 12,
    (b) => {
      const at = (dx, dy) => shape.map(([u, v]) => [u + dx, v + dy])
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
      for (let n = 0; n < 9 * size; n++)
        b.d(air.back, 4 + b.rnd() * high * 0.2, high * (0.2 + 0.4 * b.rnd()), 3, 1)
      b.d('#fff3bb', 1, 3, 1, high * 0.6)
    },
    4,
  )
}

/**
 * An arrow the size of a house crosses the sky, slows down over a star and clicks on it. With a `hint`
 * it takes hold of the star and drags it to that place, and there the star stays. `x` and `y` are the
 * star's.
 */
export function arrow({ size = 1, air = airs.high.far, star = '#fff3bb', ...rest } = {}) {
  const show = pointer(size, air)
  const click = 7
  const drag = 5
  return {
    act: {
      name: 'arrow',
      large: true,
      only: 'arrow',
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
