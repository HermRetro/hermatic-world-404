import { rolling } from '../../kit/behind/marks.js'
import { lampLit } from '../fold.js'

// In the fog, wherever she stands, stands the hill she has just come over: once very large, once smaller and
// once hardly at all. It has the same terraces, the same tree and the same lamp, and when hers is out, so
// are theirs.
const R = Math.round
const period = 1280
/** `[middle, pixels for a square]` of each hill, in pixels of the layer. */
const hills = [
  [372, 10],
  [872, 5.5],
  [1130, 2.6],
]
const tones = { hill: '#4b5d86', rim: '#7186aa', tree: '#435580' }
const lamps = ['#6d7596', '#8d8093', '#b98f83', '#ffcc87']

/** Height of the hill over its dips, in squares, so many squares from its middle. */
const steps = [
  [9.5, 8],
  [12, 7],
  [14, 6],
  [22.5, 3],
  [24, 2],
  [25.5, 1],
]
const heightAt = (cols) => steps.find(([to]) => Math.abs(cols) <= to)?.[1] ?? 0

/** The hills themselves. Their trees and lamps change, so they are drawn anew every time. */
export function again() {
  const line = rolling(period, [
    [3, 5],
    [8, 2],
  ])
  const back = (x) => {
    let most = 0
    for (const [middle, square] of hills)
      for (const u of [x - middle - period, x - middle, x - middle + period]) {
        // Worn round, like everything one only guesses at.
        let sum = 0
        for (let n = -4; n <= 4; n++) sum += heightAt(u / square + n * 0.4)
        most = Math.max(most, (sum / 9) * square)
      }
    return R(line(x) - most)
  }
  return {
    period,
    up: 130,
    down: 260,
    over: null,
    under: tones.hill,
    ground: back,
    *paint({ d }) {
      for (let x = 0; x < period; x += 2) {
        const y = back(x)
        d(tones.hill, x, y, 2, 262 - y)
        d(tones.rim, x, y, 2, 1)
      }
      yield
    },
    live(b, s) {
      const land = s.w.lands.get('samehill')
      const { tree } = land.state
      const lit = lampLit(s.w)
      const side = tree === 'turned' ? -1 : 1
      for (let from = Math.floor(s.left / period) * period; from < s.right; from += period)
        for (const [middle, square] of hills) {
          const x = from + middle
          if (x + 14 * square < s.left || x - 14 * square > s.right) continue
          const y = s.foot + R(line(middle) - 8 * square)
          grown(b, x - side * 6 * square, y, square, tree === 'now' ? 3.4 : 16)
          post(b, x + side * 6 * square, y, square, lit)
        }
    },
  }
}

function grown(b, x, y, square, tall) {
  const high = tall * square
  const wide = Math.max(1, R(square * (tall > 5 ? 0.9 : 0.3)))
  b.d(tones.tree, x - wide / 2, y - high * 0.8, wide, high * 0.8 + 2)
  const r = high * (tall > 5 ? 0.2 : 0.26)
  for (const [u, v, n] of [
    [-0.24, 0.72, 0.8],
    [0.22, 0.78, 0.9],
    [0, 0.94, 1],
    [0.3, 0.52, 0.6],
  ])
    if (n > 0.7 || tall > 5) b.disk(tones.tree, x + u * high, y - v * high, r * n, r * n * 0.62)
}

function post(b, x, y, square, lit) {
  b.d(tones.tree, x, y - 4 * square, Math.max(1, R(square * 0.25)), 4 * square + 2)
  const v = y - 4.4 * square
  if (lit)
    for (const [n, r] of [3.2, 2.1, 1.2].entries()) b.disk(lamps[n], x, v, Math.max(1, r * square))
  b.d(
    lit ? lamps[3] : tones.tree,
    x - square * 0.3,
    v - square * 0.4,
    square * 0.7 + 1,
    square * 0.9 + 1,
  )
}
