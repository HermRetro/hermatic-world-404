import { emit } from '../../../src/lighting/lights.js'
import { look } from '../../../src/lands/burrows/look.js'
import { barrel } from '../../../src/lands/kit/parts/loads/barrel.js'
import { draft } from '../../../src/lands/kit/parts/currents/draft.js'
import { pour } from '../../../src/lands/kit/parts/currents/pour.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { deck } from '../../../src/lands/kit/parts/machinery.js'
import { mirror } from '../../../src/lands/kit/parts/water/mirror.js'
import { vessel } from '../../../src/lands/kit/parts/water/vessel.js'

// Every water of the kit, a room for each. Rooms are drawn as lists of `[column, row, columns, rows, sign]`.
const plan = (cols, rows, ...areas) => {
  const map = Array.from({ length: rows }, () => Array(cols).fill('='))
  for (const [c, r, w, h, sign] of areas)
    for (let j = r; j < r + h; j++) for (let i = c; i < c + w; i++) map[j][i] = sign
  return map.map((row) => row.join('')).join('\n')
}

// It swings on a chain of seven squares.
const chained = (it, w) => {
  const lean = it.land.kept.swing ? 0.5 * Math.sin(w.time * 1.4) : 0
  return [it.land.left + 100 * 16 + 112 * Math.sin(lean), it.land.top + 2.5 * 16 + 112 * Math.cos(lean)]
}

// The chain ends in an iron cup that the ball hangs from by its skin.
const chain = {
  id: 'chain',
  kind: {
    always: true,
    layer: 9,
    paint(it, b) {
      const [x0, y0] = [it.land.left + 100 * 16, it.land.top + 16]
      const { ball } = it.land.things.find((one) => one.name === 'moon').all[0]
      const far = Math.hypot(ball.x - x0, ball.y - y0)
      const [u, v] = [(ball.x - x0) / far, (ball.y - y0) / far]
      const long = far - ball.r
      b.d('#11172f', x0 - 6, y0, 12, 6)
      b.d('#694459', x0 - 5, y0, 10, 5)
      for (let n = 5; n < long; n += 5)
        b.d(n % 2 ? '#a45658' : '#ed965b', x0 + u * n - 1, y0 + v * n, 2, 4)
      // The cup follows the curve of the ball.
      for (let n = -14; n <= 14; n++) {
        const [i, j] = [u * ball.r + v * n, v * ball.r - u * n]
        const k = ball.r / Math.hypot(i, j)
        b.d('#a45658', ball.x - i * k, ball.y - j * k - 2, 2, 4)
      }
    },
  },
  x: 0,
  y: 0,
  w: 16,
  h: 16,
}

// A post with a button that changes something about the land.
const post = (use) => ({
  kind: {
    use: (it, w) => void use(it.land, w),
    paint(it, b) {
      b.d('#11172f', it.x - 2, it.y - 12, 4, 12)
      b.d('#ffcc87', it.x - 2, it.y - 12, 4, 1)
    },
  },
})
const pass = post(({ kept }) => (kept.high = kept.high === 'left' ? 'right' : 'left'))
const chill = post((land, w) => w.set(land, 'cold', !w.on(land, 'cold')))

// A lamp on a post, a board that is a lie, a house that is only in the water.
const lamp = (more) => ({
  kind: {
    light: (it) => ({ x: it.x, y: it.y - 44, radius: 60 }),
    paint(it, b) {
      b.post(it.x, it.y, 40)
      b.d('#fff3bb', it.x - 3, it.y - 48, 7, 8)
      emit(b.ctx, it.x, it.y - 44, 60)
    },
  },
  ...more,
})
const plank = (more) => ({
  w: 48,
  h: 6,
  kind: { paint: (it, b) => deck(48, 'wood')(b.ctx, it.x - 24, it.y - 6) },
  free: true,
  ...more,
})
const cabin = (it, b) => {
  const y = it.y + 19
  b.d('#3a2236', it.x - 30, y - 60, 60, 60)
  b.d('#6d3945', it.x - 28, y - 58, 56, 58)
  for (const u of [-18, 8]) b.d('#ffcc87', it.x + u, y - 40, 10, 14)
  for (let n = 0; n < 20; n++) b.d('#9f514b', it.x - 36 + n, y - 60 - n, 72 - 2 * n, 1)
}
// In the water it waves.
const waving = (it, b, w) => {
  const lean = Math.round(6 * Math.sin(w.time * 2))
  it.kind.paint({ ...it, x: it.x + lean }, b, w)
}

export default {
  id: 'water',
  at: [120000, 6404],
  look,
  fresh: { high: 'left', swing: true },
  rooms: [
    {
      // Two waters that meet in a passage. One rises while the other falls.
      at: [0, 0],
      map: plan(
        80,
        20,
        [1, 1, 38, 17, '.'],
        [41, 1, 38, 17, '.'],
        [39, 8, 2, 5, '.'],
        [20, 5, 1, 1, 'r'],
        [36, 4, 8, 4, '.'],
        [40, 12, 1, 1, 'p'],
      ),
      things: { r: barrel({ id: 'raft' }), p: pass },
    },
    {
      // A pond in the ground of one cave and in the roof of another.
      at: [0, 1],
      map: plan(
        40,
        20,
        [1, 1, 38, 6, '.'],
        [1, 11, 38, 8, '.'],
        [16, 7, 8, 4, '.'],
        [5, 6, 1, 1, 'c'],
        [7, 6, 1, 1, 's'],
      ),
      things: { c: crate({ id: 'crate' }), s: stone({ id: 'heavy', weight: 2 }) },
    },
    {
      // The same, high enough to fall right through it.
      at: [1, 1],
      map: plan(
        40,
        40,
        [1, 1, 38, 18, '.'],
        [1, 23, 38, 16, '.'],
        [16, 19, 8, 4, '.'],
        [2, 9, 13, 1, '='],
      ),
    },
    {
      // A ball of water on a chain, a rock to jump into it from and a ledge beside it.
      at: [2, 0],
      map: plan(40, 20, [1, 1, 38, 18, '.'], [16, 17, 8, 2, '='], [1, 9, 7, 1, '=']),
    },
    {
      // What freezes: a shallow pond, a deep one, and one with a roof just above it.
      at: [0, 3],
      map: plan(
        80,
        20,
        [1, 1, 78, 9, '.'],
        [4, 10, 14, 2, '.'],
        [24, 10, 18, 8, '.'],
        [48, 10, 12, 4, '.'],
        [50, 1, 8, 8, '='],
        [31, 9, 1, 1, 'f'],
        [35, 9, 1, 1, 'k'],
        [2, 9, 1, 1, 'q'],
        [22, 9, 1, 1, 'q'],
      ),
      things: { f: barrel({ id: 'float' }), k: stone({ id: 'sunk' }), q: chill },
    },
    {
      // Water that stands by itself, with a current in it.
      at: [2, 3],
      map: plan(40, 20, [1, 1, 38, 17, '.'], [20, 17, 1, 1, 'b']),
      things: { b: barrel({ id: 'adrift' }) },
    },
    {
      // Still water that tells the truth.
      at: [2, 4],
      map: plan(
        40,
        20,
        [1, 1, 38, 11, '.'],
        [4, 12, 30, 7, '~'],
        [8, 10, 8, 1, '-'],
        [2, 11, 1, 1, 'l'],
        [9, 9, 1, 1, 'm'],
        [18, 10, 1, 1, 'n'],
        [21, 10, 1, 1, 'o'],
        [28, 10, 1, 1, 'c'],
        [36, 11, 1, 1, 'b'],
      ),
      things: {
        l: lamp({ id: 'plain' }),
        m: lamp({ id: 'waver', free: true, twin: waving }),
        n: plank({ id: 'true' }),
        o: plank({ id: 'false', twin: false }),
        c: { id: 'house', kind: {}, w: 60, h: 60, free: true, twin: cabin },
        b: crate({ id: 'box' }),
      },
    },
    {
      // Falling water on ground and on a sinking level, and air that lifts.
      at: [0, 5],
      map: plan(
        40,
        20,
        [1, 1, 38, 15, '.'],
        [22, 16, 14, 3, '.'],
        [8, 1, 1, 1, 'p'],
        [28, 1, 1, 1, 'q'],
        [16, 15, 1, 1, 'd'],
      ),
      things: { p: pour({ id: 'fall' }), q: pour({ id: 'filler' }), d: draft({ h: 12, power: 130 }) },
    },
  ],
  things: [
    mirror({ id: 'mirror', from: 84, to: 113, y: 92, twin: (w, land) => !land.state.alone }),
    vessel({
      id: 'left',
      parts: [[1, 1, 39, 17]],
      level: (w, land) => (land.kept.high === 'left' ? 5 : 14),
    }),
    vessel({
      id: 'right',
      parts: [[40, 1, 78, 17]],
      level: (w, land) => (land.kept.high === 'left' ? 14 : 5),
    }),
    vessel({ id: 'pond', parts: [[16, 27, 23, 30]], two: true }),
    vessel({ id: 'deep', parts: [[56, 39, 63, 42]], two: true }),
    vessel({ id: 'moon', ball: { x: 99.5, y: 9, r: 88 }, two: true, path: chained }),
    { ...chain, x: 120000 + 100 * 16, y: 6404 + 9 * 16 },
    ...[
      [4, 70, 17, 71],
      [24, 70, 41, 77],
      [48, 70, 59, 73],
    ].map((part, n) => vessel({ id: 'ice' + n, parts: [part], ice: 'cold', level: 70 })),
    vessel({
      id: 'cube',
      parts: [[81, 67, 118, 77]],
      flow: [-150, 0],
      ends: (w, land) => ({ left: land.left + 90 * 16, right: land.left + 108 * 16 }),
    }),
    vessel({
      id: 'tub',
      parts: [[22, 112, 35, 118]],
      level: (w, land) => (land.state.full ? 112 : 117),
    }),
  ],
}
