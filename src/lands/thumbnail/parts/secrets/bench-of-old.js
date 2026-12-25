import { corner } from '../../lattice.js'
import { tones } from '../../../kit/paint/oldpage.js'
import { still } from '../../../kit/paint/decor.js'

// Nobody ever stood on this hill. It was there to be looked at, from a ramp with a railing, a telescope and a
// bench, and all of that is gone. In the handheld it still stands.
const [dark, dim, pale, light] = tones
const R = Math.round
const size = 16

/** The ramp, from the terrace down to the first roof of the jetty: column and row of its upper end, its length. */
export const ramp = { col: 190, row: 32, long: 18 }
/** Its squares, for the two pages of the old days. */
export const rampRooms = (() => {
  const lines = Array.from({ length: ramp.long }, (_, n) => ' '.repeat(n) + '\\')
  return { at: [ramp.col, ramp.row], map: lines }
})()

const floorUnder = (col) => (col < 200 ? 50 : col < 203 ? 52 : 50)
const frame = {
  layer: -3,
  paint(it, b, w) {
    const { d } = b
    const x0 = corner[0] + ramp.col * size
    const y0 = corner[1] + ramp.row * size
    for (let n = 0; n < ramp.long; n += 1) {
      const [x, y] = [x0 + n * size + 8, y0 + n * size + 8]
      // The railing goes up with it, a post for every square and a second bar half way.
      d(dark, x - 1, y - 26, 3, 27)
      d(pale, x, y - 25, 1, 25)
      for (let u = 0; u < size; u += 2) {
        d(dark, x - 8 + u, y - 35 + u, 2, 4)
        d(light, x - 8 + u, y - 34 + u, 2, 2)
        d(dim, x - 8 + u, y - 21 + u, 2, 2)
        d(dark, x - 8 + u, y - 8 + u + 12, 2, 5)
      }
      if (n % 4 !== 2) continue
      const foot = corner[1] + floorUnder(ramp.col + n) * size
      d(dark, x - 3, y + 10, 7, Math.max(0, foot - y - 10))
      d(dim, x - 2, y + 10, 5, Math.max(0, foot - y - 10))
      d(pale, x - 2, y + 10, 1, Math.max(0, foot - y - 10))
    }
  },
}
/** Its foot stands where the ramp ends. */
export const rampWork = {
  kind: frame,
  era: 'then',
  free: true,
  w: ramp.long * size,
  h: ramp.long * size,
}

const seat = still(52, 34, ({ d }) => {
  for (const x of [4, 43]) {
    d(dark, x, 2, 5, 32)
    d(dim, x + 1, 3, 3, 30)
  }
  for (const [y, high] of [
    [2, 6],
    [9, 4],
    [17, 6],
  ]) {
    d(dark, 0, y - 1, 52, high)
    d(y < 17 ? pale : light, 1, y, 50, high - 2)
  }
  d(dark, 21, 4, 10, 2)
})
/** @type {any} */
export const oldBench = {
  kind: {
    layer: -2,
    box: (it, w) =>
      w.hero?.old
        ? { left: it.x - 24, right: it.x + 24, top: it.y - 16, bottom: it.y, ledge: true }
        : null,
    paint: (it, b) => seat(b.ctx, it.x, it.y),
  },
  era: 'then',
  w: 48,
  h: 34,
}

const glass = still(40, 46, (b) => {
  const { d, line } = b
  d(dark, 15, 24, 9, 22)
  d(dim, 16, 24, 7, 21)
  d(pale, 16, 24, 2, 21)
  d(dark, 10, 42, 19, 4)
  d(pale, 11, 43, 17, 1)
  // It has always pointed at the hill, and a little too low.
  for (const [tone, thick] of /** @type {[string, number][]} */ ([
    [dark, 11],
    [pale, 9],
  ]))
    line(tone, 6, 10 + (11 - thick) / 2, 30, 15 + (11 - thick) / 2, thick)
  d(light, 6, 11, 24, 2)
  d(dark, 1, 7, 7, 14)
  d(light, 2, 8, 4, 12)
  d(dark, 31, 15, 5, 9)
  d(dark, 17, 30, 5, 1)
})
/** On the old jetty, for whoever has one coin and no wish for hills. */
export const telescope = {
  kind: {
    layer: -2,
    reach: 16,
    prompt: () => 'Look',
    use(it, w) {
      it.tried = w.time
      w.noise('coin', it.x, it.y - 20)
      return 'locked'
    },
    paint(it, b, w) {
      glass(b.ctx, it.x, it.y)
      // It asks for its coin with one small lamp.
      const age = w.time - (it.tried ?? -9)
      if (age < 0.8) b.d(light, R(it.x) - 2, R(it.y) - 12, 4, 2)
    },
  },
  era: 'then',
  w: 34,
  h: 46,
}
