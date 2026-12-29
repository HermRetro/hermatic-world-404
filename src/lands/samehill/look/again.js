import { rolling } from '../../kit/behind/marks.js'
import { lampLit } from '../fold.js'
import { inTheMist } from './first.js'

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
/** Seconds in which a light out there goes out, and in which a tree becomes another. */
const [dims, turns] = [1.6, 2.5]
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

const nearer = (a, b, by) => a + Math.max(-by, Math.min(by, b - a))

/**
 * What is guessed at out there never changes at once, not even when she crosses a foldline: `land.state.again`
 * is how bright its lamps are, which tree it has and had, and how far the one has become the other. Once a step.
 */
export function drift(land, w, dt) {
  const { tree } = land.state
  const lit = lampLit(w) ? 1 : 0
  const { kept } = land
  const fire = kept.hill === 2 && !kept.answered ? 1 : 0
  const it = (land.state.again ??= { lit, fire, tree, was: tree, u: 1 })
  it.lit = nearer(it.lit, lit, dt / dims)
  it.fire = nearer(it.fire, fire, dt / turns)
  it.u = Math.min(1, it.u + dt / turns)
  if (it.tree !== tree) Object.assign(it, { was: it.tree, tree, u: 0 })
}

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
    // Whoever goes about on them asks for a place anywhere, not only within the first round.
    ground: (x) => back(((x % period) + period) % period),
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
      const behind = Math.max(0, 1 - 1.5 * inTheMist(s, land))
      if (!behind) return
      const { lit = 1, tree, was, u = 1 } = land.state.again ?? {}
      const trees = [
        [was, 1 - u],
        [tree, u],
      ]
      // A lamp that stays on its side of the hill stays altogether.
      const lights = wayOf(was) === wayOf(tree) ? [[tree, 1]] : trees
      for (let from = Math.floor(s.left / period) * period; from < s.right; from += period)
        for (const [middle, square] of hills) {
          const x = from + middle
          if (x + 14 * square < s.left || x - 14 * square > s.right) continue
          const y = s.foot + R(line(middle) - 8 * square)
          for (const [name, there] of trees)
            fade(b, there * behind, () =>
              grown(b, x - wayOf(name) * 6 * square, y, square, name === 'now' ? 3.4 : 16),
            )
          for (const [name, there] of lights)
            fade(b, there * behind, () => post(b, x + wayOf(name) * 6 * square, y, square, lit))
        }
    },
  }
}

const wayOf = (tree) => (tree === 'turned' ? -1 : 1)

function fade({ ctx }, much, draw) {
  if (!much) return
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * much
  draw()
  ctx.globalAlpha = before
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
    if (n > 0.7 || tall > 5) {
      // Each clump sits on a bough of its own.
      b.line(tones.tree, x, y - (v - 0.2) * high, x + u * high, y - v * high, Math.max(1, wide >> 1))
      b.disk(tones.tree, x + u * high, y - v * high, r * n, r * n * 0.62)
    }
}

function post(b, x, y, square, lit) {
  b.d(tones.tree, x, y - 4 * square, Math.max(1, R(square * 0.25)), 4 * square + 2)
  const v = y - 4.4 * square
  const pane = [x - square * 0.3, v - square * 0.4, square * 0.7 + 1, square * 0.9 + 1]
  b.d(tones.tree, ...pane)
  if (!lit) return
  fade(b, lit, () => {
    for (const [n, r] of [3.2, 2.1, 1.2].entries()) b.disk(lamps[n], x, v, Math.max(1, r * square))
    b.d(lamps[3], ...pane)
  })
}
