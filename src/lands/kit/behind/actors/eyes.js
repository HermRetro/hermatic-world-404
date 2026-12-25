import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { once, poses } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf, frontOf, groundAt, seen } from '../stage.js'

const R = Math.round
const S = Math.sin
export const loud = new Set(['thud', 'bell', 'crack', 'roar', 'splash', 'whistle', 'pop'])

/**
 * Pairs of eyes that open in the dark one after another, follow her and blink. They shut when light
 * comes near or something is loud. When she has sat still for a while they all turn to the `hint`.
 * `many` pairs lie in a patch of `w` by `h` pixels around the place, `every` seconds apart. They live
 * in a hollow in a rock; `hollow: false` leaves only the eyes, for a layer that is dark enough by
 * itself.
 *
 * @param {{ many?: number, w?: number, h?: number, every?: number, color?: string, air?: any,
 *   hollow?: boolean, seed?: number, [more: string]: any }} [options]
 */
export function eyes({
  many = 7,
  w: wide = 190,
  h: high = 84,
  every = 0.9,
  color = '#ffe08a',
  air: rock = airs.dusk.mid,
  hollow = true,
  seed = 1,
  ...rest
} = {}) {
  // What the dark is made of: a round head, long ears, horns, a tuft of hair.
  const head = poses(
    40,
    44,
    ({ d, disk, line }, n) => {
      const fur = '#161b38'
      const r = n > 3 ? 10 : 7
      for (const side of [-1, 1]) {
        if (n % 4 === 0) disk(fur, side * r * 0.8, -r * 0.8, r * 0.36)
        if (n % 4 === 1)
          for (let k = 0; k < 13; k++) d(fur, side * (r * 0.5 + k * 0.25) - 2, -r - k, 4 - k * 0.15)
        if (n % 4 === 2) {
          line(fur, side * r * 0.6, -r * 0.7, side * (r + 4), -r - 2, 2)
          line(fur, side * (r + 4), -r - 2, side * (r + 3), -r - 8, 2)
        }
        if (n % 4 === 3)
          for (let k = 0; k < 3; k++) line(fur, side, -r, side * (2 + k * 2), -r - 7 + k * 2)
      }
      disk(fur, 0, 0, r, r * 0.9)
      disk(fur, 0, r * 1.5, r * 1.3, r)
    },
    24,
  )
  // A hollow in a rock. The rock stands on the ground, the dark goes a long way in.
  const mouth = once(wide + 90, high + 110, (b) => {
    const { d, rnd } = b
    b.ctx.translate((wide + 90) / 2, high + 80)
    const hump = (x) => (1 - Math.abs(x / (wide / 2 + 44)) ** 2.6) ** 0.8
    for (let x = -wide / 2 - 43; x < wide / 2 + 43; x++) {
      const top = (high + 58) * hump(x) + 5 * S(x * 0.06) + 3 * S(x * 0.17) + S(x * 0.5)
      if (top < 1) continue
      d(rock.shade, x, -top, 1, top + 14 * hump(x))
      d(
        rock.body,
        x,
        -top,
        1,
        x < wide * 0.2 ? top + (4 + 3 * S(x * 0.2)) * hump(x) : top * (0.3 + 0.1 * S(x * 0.2)),
      )
      if (rnd() < 0.88) d(rock.rim, x, -top, 1, x < 0 ? 2 : 1)
      if (rnd() < 0.2) d(rock.shade, x, -top * (0.3 + 0.6 * rnd()), 6 + rnd() * 9)
    }
    for (const [grow, color] of [
      [6, rock.shade],
      [0, '#0b0f24'],
    ])
      for (let x = -wide / 2 - 8 - grow; x < wide / 2 + 8 + grow; x++) {
        const u = x / (wide / 2 + 9 + grow)
        const open = Math.sqrt(Math.max(0, 1 - u * u)) ** 0.8
        const top = (high / 2 + 12 + grow) * open + 3 * S(x * 0.13) + 2 * S(x * 0.41)
        const low = (high / 2 + 7 + grow * 0.5) * open + 2 * S(x * 0.2)
        d(color, x, -high / 2 - 22 - top, 1, top + low)
        if (!grow && rnd() < 0.6) d(rock.rim, x, -high / 2 - 22 + low, 1, 1)
      }
  })
  // Rows of three keep them apart; each strays a little from its place.
  const pairs = Array.from({ length: many }, (_, n) => {
    const row = ((n * 2) % 3) - 1
    return {
      // The outer rows are shorter, as the hollow is round.
      x: (((n + 0.5) / many - 0.5) * wide + (speck(n, seed, 1) - 0.5) * 14) * (row && hollow ? 0.72 : 1),
      y: row * high * (hollow ? 0.34 : 0.5) + (speck(n, seed, 2) - 0.5) * 12,
      big: speck(n, seed, 3) > 0.62,
      order: speck(n, seed, 4),
      blink: speck(n, seed, 5) * 4,
    }
  })
  pairs.sort((a, b) => a.order - b.order)
  return {
    act: {
      name: 'eyes',
      start(it) {
        // The hollow stands on the ground, and they look out of the middle of it.
        if (hollow) it.y = groundAt(it, it.x) - high / 2 - 22
        it.lids = pairs.map(() => 0)
        it.awake = 0
        it.shy = 0
      },
      hear(it, name) {
        if (loud.has(name)) it.shy = 6
      },
      step(it, w, dt) {
        const at = frontOf(it, w)
        if (w.lit(at.x, at.y) > 0.12) it.shy = Math.max(it.shy, 2.5)
        it.shy = Math.max(0, it.shy - dt)
        const { x, y } = seen(it, w)
        const there = Math.abs(x) < 330 && Math.abs(y) < 200
        it.awake = it.shy || !there ? 0 : it.awake + dt
        for (let n = 0; n < pairs.length; n++) {
          const up = it.awake > 1.2 + n * every
          it.lids[n] = toward(it.lids[n], up ? 1 : 0, dt * (up ? 2.2 : 7))
        }
        it.hinting = !!it.hint && w.quiet >= 1
      },
      paint(it, { ctx, d }, s) {
        const { hero } = s.w
        if (hollow) ctx.drawImage(mouth(), R(it.x) - (wide + 90) / 2, R(it.y - high / 2) - 58)
        const goal = it.hinting ? it.hint : { x: hero.x, y: hero.y - 20 }
        const spot = behindOf(it, s.w, goal)
        for (const [n, one] of pairs.entries()) {
          const lid = it.lids[n]
          if (lid <= 0) continue
          const x = R(it.x + one.x)
          const y = R(it.y + one.y)
          if (lid > 0.4) head(ctx, x, y, (Math.floor(one.order * 97) % 4) + (one.big ? 4 : 0))
          const wide = one.big ? 5 : 4
          const gap = one.big ? 5 : 4
          // Each blinks in its own time, and slowly, like a cat that trusts you.
          const beat = (s.t + one.blink) % (4.5 + one.order * 4)
          const shut = s.t > 0 && beat < 0.16
          const tall = shut ? 1 : Math.max(1, R(lid * (one.big ? 5 : 4)))
          const lookX = Math.max(-1, Math.min(1, R((spot.x - x) / 60)))
          const lookY = Math.max(-1, Math.min(1, R((spot.y - y) / 60)))
          for (const side of [-1, 1]) {
            const left = x + side * gap - (wide >> 1)
            const top = y - (tall >> 1)
            d(shut ? '#8d7650' : color, left, top, wide, tall)
            if (tall < 3) continue
            d('#161b38', left, top)
            d('#161b38', left + wide - 1, top + tall - 1)
            d(
              '#0b0f22',
              left + (wide >> 1) - (one.big ? 1 : 0) + lookX,
              y - 1 + lookY,
              one.big ? 2 : 1,
              2,
            )
          }
          if (!shut) s.shine(x, y, 13, color, 0.45 * lid)
        }
      },
    },
    ...rest,
  }
}
