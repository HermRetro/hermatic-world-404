import { ink } from '../../../art/brush.js'
import { hollow } from '../../kit/behind/index.js'
import { rolling } from '../../kit/behind/marks.js'

// The depth behind the halls. It is nearly black and never quite empty: pillars, and between them trestles
// like the one she stands on, of which no two still meet.
const R = Math.round
const S = Math.sin

export const airs = {
  far: {
    back: '#1c1d40',
    body: '#171a38',
    shade: '#101430',
    rim: '#26284f',
    mist: '#2a2147',
    lamp: '#ffcc87',
  },
  mid: {
    back: '#171a38',
    body: '#12152f',
    shade: '#0d1026',
    rim: '#2b2c55',
    mist: '#221d42',
    lamp: '#ffcc87',
  },
  near: {
    back: '#12152f',
    body: '#0d1024',
    shade: '#090c1c',
    rim: '#302e55',
    mist: '#1b1838',
    lamp: '#ffcc87',
  },
  // Behind the Night Watch there is no wall at all.
  night: {
    back: '#151a38',
    body: '#0f1329',
    shade: '#0b0f22',
    rim: '#3a3a6e',
    mist: '#1f2048',
    lamp: '#ffcc87',
  },
}

/**
 * The far wall, a long way behind everything. Old sounds are in it as well: grains of ore that lie in wide
 * rings, so that one takes them for stars at first.
 * @param {{ rings?: number, from?: number, seed?: number, up?: number, air?: any }} options
 */
export function wall({ rings = 7, from = 0, seed = 0, up = 470, ...options } = {}) {
  const base = hollow({ high: up, ...options })
  return {
    ...base,
    seed,
    *paint(b) {
      yield* base.paint(b)
      const { d, rnd } = b
      const tones = ['#4a4080', '#6a5da0', '#35708c', '#8c68a8']
      for (let n = 0; n < rings; n++) {
        // So far away it hardly moves with her: what lies this high is always in the picture.
        const [x, y] = [from + ((n + 0.2 + 0.5 * rnd()) * base.period) / rings, -60 - 210 * rnd()]
        for (let far = 22, k = 0; far < 60 + 90 * rnd() + 40; far += 20, k++) {
          const from = rnd() * 6.3
          const long = 1.6 + 3.4 * rnd()
          for (let a = from; a < from + long; a += (3.5 + 5 * rnd()) / far) {
            const [u, v] = [R(x + Math.cos(a) * far), R(y + Math.sin(a) * far * 0.8 + 2 * rnd())]
            const bright = rnd()
            d(
              tones[Math.floor(rnd() * 4)],
              (u + 2 * base.period) % base.period,
              v,
              bright > 0.82 ? 2 : 1,
              1,
            )
            if (bright > 0.965) d('#d9b8f2', (u + 2 * base.period) % base.period, v, 1, 1)
          }
        }
        d('#8f62b8', x - 1, y - 1, 3, 2)
        yield
      }
    },
  }
}

/** Broken trestles on legs of crossed timber. `spans` says how many there are, `tall` how high they stand. */
export function trestles({ air = airs.near, spans = 3, tall = 210, seed = 0, down = 300 } = {}) {
  const period = 1280
  const floor = rolling(
    period,
    [
      [2, 9],
      [7, 4],
      [19, 2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: tall + 60,
    down,
    over: null,
    under: air.shade,
    ground: floor,
    *paint(b) {
      const { d, rnd, line } = b
      for (let n = 0; n < spans; n++) {
        const from = R(((n + 0.12 + rnd() * 0.2) * period) / spans)
        const long = R((period / spans) * (0.45 + rnd() * 0.3))
        const top = -R(tall * (0.7 + rnd() * 0.3))
        for (let u = 0; u <= long; u += 46) {
          const [x, foot] = [from + u, R(floor(from + u)) + 6]
          for (const side of [-1, 1]) line(air.body, x + side * 3, top, x + side * 13, foot, 5)
          for (let y = top + 34; y < foot; y += 44) d(air.body, x - 12, y, 25, 3)
          line(air.rim, x - 5, top, x - 15, foot, 1)
          if (u && rnd() < 0.7) line(air.body, x - 46, top + 6, x - 4, top + 70, 3)
        }
        // The deck hangs over at both ends, and its last boards have slipped.
        d(air.body, from - 22, top - 6, long + 40, 8)
        d(air.rim, from - 22, top - 7, long + 40, 1)
        for (let u = -20; u < long + 14; u += 11) d(air.shade, from + u, top + 2, 6, 2)
        line(air.body, from + long + 16, top - 4, from + long + 34, top + 16, 5)
        yield
      }
      for (let x = 0; x < period; x++) {
        const y = R(floor(x))
        d(air.shade, x, y, 1, down - y)
        d(air.body, x, y, 1, 6 + 3 * S(x * 0.11))
        if (rnd() < 0.8) d(air.rim, x, y)
      }
    },
  }
}

/** Four small lights on a ledge, a long way off. Who carries them is somebody else's business. */
export function ledge({ air = airs.night, seed = 0 } = {}) {
  const period = 1280
  // Nearly level, or one could not see which of the four holds his lamp how high.
  const line = rolling(
    period,
    [
      [1, 7],
      [8, 1],
      [31, 1.2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: 90,
    down: 420,
    over: null,
    under: air.shade,
    ground: line,
    *paint({ d, rnd }) {
      for (let x = 0; x < period; x++) {
        const y = R(line(x))
        d(air.body, x, y, 1, 420 - y)
        d(air.rim, x, y)
        d(ink, x, y + 34 + 10 * S(x * 0.03) + rnd() * 4, 1, 2)
      }
    },
  }
}

/**
 * One deck from side to side on legs that go down out of sight, and its boards are the ground: for whatever
 * drives over it. With `gaps` some of its spans have fallen, and it ends in the air on both sides of them.
 */
export function deck({ air = airs.near, tall = 260, gaps = 0, seed = 0 } = {}) {
  const [period, bay] = [1280, 80]
  return {
    period,
    seed,
    up: 40,
    down: tall,
    over: null,
    under: null,
    ground: () => 0,
    *paint({ d, rnd, line }) {
      const bays = period / bay
      const lost = Array.from({ length: bays }, () => rnd() < gaps)
      for (let n = 0; n < bays; n++) {
        const x = n * bay
        const [here, before] = [!lost[n], !lost[(n + bays - 1) % bays]]
        if (here) {
          d(air.body, x, 1, bay, 6)
          d(air.rim, x, 0, bay, 1)
          for (let u = 3; u < bay; u += 9) d(air.shade, x + u, 5, 5, 3)
          d(air.body, x, 40, bay, 3)
          line(air.body, x + 4, 40, x + 34, 7, 3)
          line(air.body, x + bay - 4, 40, x + bay - 34, 7, 3)
        }
        if (here !== before) {
          // The last boards hang over the edge.
          const way = here ? -1 : 1
          d(air.body, x + (way < 0 ? -14 : 0), 1, 14, 4)
          line(air.body, x + way * 10, 3, x + way * 24, 20, 4)
        }
        if (!here && !before) continue
        for (const side of [-1, 1]) line(air.body, x + side * 3, 4, x + side * 11, tall, 5)
        line(air.rim, x - 5, 8, x - 13, tall, 1)
        for (let y = 40; y < tall; y += 52) {
          d(air.body, x - 11, y, 23, 3)
          line(air.shade, x - 8, y + 3, x + 9, y + 50, 2)
        }
        yield
      }
    },
  }
}
