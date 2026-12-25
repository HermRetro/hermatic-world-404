import { limb, rolling } from '../../kit/behind/marks.js'
import { clump } from './leaves.js'

// How far one sees here: a sea of crowns with the evening on it, trees with houses in them, and close by the next
// trunks. From the Hill all of that is below her, from the needles above.
const R = Math.round
const S = Math.sin
const period = 1280

export const airs = {
  haze: { body: '#8a5668', shade: '#7a4a64', rim: '#b0705f', mist: '#966064' },
  sea: { body: '#5c3f62', shade: '#4a3559', rim: '#7c4d66', mist: '#6b4663' },
  far: {
    body: '#40335a',
    shade: '#352b50',
    rim: '#7d5068',
    mist: '#54405f',
    leaf: '#3b4260',
    lit: '#4f5570',
  },
  near: {
    body: '#2a2243',
    shade: '#231c3a',
    rim: '#573a54',
    mist: '#33284b',
    leaf: '#22334a',
    lit: '#33505a',
  },
}

/** Crown behind crown as far as one can see. `big` is how large one is. */
export function sea({ air, seed, big, high = 12, down = 330 }) {
  const line = rolling(period, [[2, high], [3, high * 0.6], [7, high * 0.3]], seed) // prettier-ignore
  return {
    period,
    seed,
    up: 90 + big,
    down,
    over: null,
    under: air.shade,
    ground: line,
    *paint(b) {
      const { d, disk, rnd } = b
      for (let rank = 0; rank < 5; rank++) {
        const drop = rank * big * 0.62
        const body = rank % 2 ? air.shade : air.body
        const step = big * 1.02
        for (let n = 0; n < period / step; n++) {
          const x = (n + 0.5 * (rank % 2) + rnd() * 0.5) * step
          const r = big * (0.62 + rnd() * 0.4)
          const y = line(x) + drop + r * 0.5
          disk(air.shade, x, y + 2, r + 1, r * 0.8)
          disk(air.rim, x - 1, y - 1, r * 0.97, r * 0.78)
          disk(body, x + 1, y + 1, r * 0.97, r * 0.78)
          // Shelves inside the crown, brightest to the left.
          for (let m = 0; m < 7; m++) {
            const a = 2.4 + rnd() * 2.2
            const q = r * (0.3 + rnd() * 0.5)
            const [u, v] = [x + Math.cos(a) * q, y + S(a) * q * 0.7]
            d(rnd() < 0.6 ? air.mist : air.rim, u, v, 2 + rnd() * r * 0.3, 1)
          }
        }
        yield
        for (let x = 0; x < period; x += 2) d(body, x, line(x) + drop + big * 1.1, 2, down)
      }
    },
  }
}

/**
 * Trees that end somewhere in the picture: thick at the needles, a crown on top, some with a house on a limb.
 * `tops` is how far over the middle they reach, `many` how many in one round.
 */
export function giants({ air, seed, many, girth, tops, down, homes = 0, big = 60 }) {
  return {
    period,
    seed,
    up: tops + big * 2 + 40,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      const { d, rnd, disk } = b
      for (let n = 0; n < many; n++) {
        const x = ((n + 0.25 + rnd() * 0.5) * period) / many
        const top = -tops * (0.62 + 0.38 * rnd())
        const r = girth * (0.75 + rnd() * 0.5)
        const bend = (rnd() - 0.5) * 50
        const at = (y) => x + bend * ((y - top) / (down - top)) ** 2 + 4 * S(y * 0.011 + n)
        const half = (y) =>
          r * (0.5 + 0.5 * ((y - top) / (down - top))) + r * 1.2 * Math.exp((y - down) / 40)
        // Limbs first, so that they come out of the trunk.
        const arms = []
        for (let y = top + 50; y < down - 160; y += 95 + rnd() * 90) {
          const side = rnd() < 0.5 ? -1 : 1
          const long = r * (2.4 + rnd() * 3)
          arms.push([side, y, long])
          const from = at(y)
          for (const [tone, grow] of /** @type {const} */ ([
            [air.rim, 0],
            [air.body, -1],
          ]))
            limb(b, tone, [[from, y, r * 0.42], [from + side * long * 0.5, y - 9, r * 0.26], [from + side * long, y - 22, r * 0.1]], grow, grow) // prettier-ignore
        }
        for (let y = R(top); y < down; y++) {
          const [u, w] = [at(y), half(y)]
          d(air.shade, u - w, y, 2 * w)
          d(air.body, u - w, y, 1.35 * w)
          d(air.rim, u - w, y, y % 53 < 4 ? 4 : 2)
          if (rnd() < 0.2) d(air.shade, u - w * 0.6 + rnd() * w, y, 1, 6 + rnd() * 14)
        }
        yield
        const tones = [air.shade, air.leaf, air.leaf, air.lit, air.rim]
        for (let m = 0; m < 4; m++)
          clump(b, at(top) + (m - 1.5) * big * 0.62, top + 6 - (m % 3) * big * 0.3, big * 0.62, big * 0.42, tones, n * 9 + m) // prettier-ignore
        for (const [m, [side, y, long]] of arms.entries())
          clump(
            b,
            at(y) + side * long,
            y - 24,
            big * (0.36 + 0.2 * rnd()),
            big * 0.22,
            tones,
            n * 17 + m,
          )
        yield
        for (const [side, y, long] of arms) {
          if (rnd() > homes) continue
          // Somebody lives there, or did.
          const [u, foot] = [R(at(y) + side * long * 0.5), R(y - 12)]
          d(air.shade, u - 11, foot - 16, 22, 17)
          d(air.body, u - 10, foot - 15, 20, 15)
          for (let v = 0; v < 9; v++)
            d(v ? air.shade : air.rim, u - 3 - v * 1.4, foot - 24 + v, 6 + v * 2.8)
          d(air.rim, u - 12, foot, 24, 1)
          d('#ffbe74', u - 6, foot - 11, 4, 6)
          if (rnd() < 0.6) d('#ffbe74', u + 3, foot - 11, 4, 6)
          disk(air.rim, u + 12, foot - 1, 1)
        }
        yield
      }
    },
  }
}
