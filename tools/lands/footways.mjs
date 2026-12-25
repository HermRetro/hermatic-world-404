// The floors of a land and how long she walks from one to another, reckoned from the squares alone. That takes a
// second, where the body in explore.mjs takes minutes, and it knows less: whether a leap is really made, or a ride
// really comes, is not its business. Where nothing but the open air leads on she is `carried`.
import { climb, colOf, rowOf, size, solid, water } from '../../src/lands/kit/tiles.js'

// Seconds for one square, by her numbers in docs/lands.md.
const run = size / 196
const rope = size / 155
const swim = size / 124
const fall = size / 400
const rise = size / 170
// Nobody is carried where she can walk.
const lifted = 40
// So far she gets in a jump, in squares.
const jump = { up: 3, across: 5 }

/** What the seconds of one step may be, and whether she did not do it herself. */
const ground = (seconds) => ({ seconds, carried: false })
const carried = { seconds: 0, carried: true }

/**
 * @param {{ land: any, leaf: { bits: Uint8Array }, floors: Uint8Array, over?: boolean }} on
 *   `leaf` is the page that shows, `floors` the squares she can stand, hang or swim in, marked 1; `over` if she
 *   walks under the roofs
 */
export function footways({ land, leaf, floors, over = false }) {
  const { cols, rows, owner } = land.sheet
  const count = cols * rows
  const { bits } = leaf
  const down = over ? -cols : cols
  const open = (i) => i >= 0 && i < count && owner[i] >= 0 && !(bits[i] & solid)
  // Two squares high, as she is when she crawls.
  const passes = Uint8Array.from({ length: count }, (_, i) =>
    floors[i] || (open(i) && open(i - down)) ? 1 : 0,
  )

  // Where a jump may take her: over a floor that is near enough.
  const near = new Uint8Array(count)
  for (let i = 0; i < count; i++) {
    if (!floors[i]) continue
    for (let up = 0; up <= jump.up; up++) {
      const c = i % cols
      const row = i - up * down
      if (row < 0 || row >= count) break
      const from = Math.max(-c, -jump.across)
      const to = Math.min(cols - 1 - c, jump.across)
      for (let dc = from; dc <= to; dc++) near[row + dc] = 1
    }
  }

  function step(from, to, dc, sinks) {
    const both = bits[from] & bits[to]
    if (both & water) return ground(swim)
    if (floors[from] && floors[to] && dc) return ground(run)
    if (!dc && both & climb) return ground(rope)
    if (sinks > 0) return ground(fall)
    if (near[from] && near[to]) return ground(sinks ? rise : run)
    return carried
  }

  /** Every step from a square: `visit(to, { seconds, carried })`. */
  function steps(from, visit) {
    const c = from % cols
    for (const sinks of [-1, 0, 1])
      for (const dc of [-1, 0, 1]) {
        if ((!dc && !sinks) || c + dc < 0 || c + dc >= cols) continue
        const to = from + sinks * down + dc
        if (to < 0 || to >= count || !passes[to]) continue
        // Round a corner she goes, not through it.
        if (dc && sinks && !passes[from + dc] && !passes[from + sinks * down]) continue
        visit(to, step(from, to, dc, sinks))
      }
  }

  /** The nearest floor to a place in the world, or -1. */
  function floorAt(x, y) {
    const [c, r] = [colOf(x) - land.col0, rowOf(y - 1) - land.row0]
    let best = -1
    let gap = 12
    for (let i = 0; i < count; i++) {
      if (!floors[i]) continue
      const away = Math.hypot((i % cols) - c, Math.floor(i / cols) - r)
      if (away < gap) [best, gap] = [i, away]
    }
    return best
  }

  /** The quickest way from one square to all others: `cost`, and by `from` and `by` the step that led to each. */
  function ways(start) {
    const cost = new Float64Array(count).fill(Infinity)
    const from = new Int32Array(count).fill(-1)
    const by = new Array(count)
    const queue = heap(cost)
    cost[start] = 0
    queue.push(start)
    for (let i = queue.pop(); i !== undefined; i = queue.pop())
      steps(i, (to, how) => {
        const sum = cost[i] + (how.carried ? lifted * run : how.seconds)
        if (sum >= cost[to] - 1e-9) return
        cost[to] = sum
        from[to] = i
        by[to] = how
        queue.push(to)
      })
    return { cost, from, by }
  }

  /** The squares of the way to one place, `[{ i, seconds, carried }]`, or null if none leads there. */
  function wayTo({ cost, from, by }, end) {
    if (end < 0 || cost[end] === Infinity) return null
    const list = []
    for (let i = end; i >= 0; i = from[i]) list.push({ i, ...(by[i] ?? ground(0)) })
    return list.reverse()
  }

  return { floors, steps, floorAt, ways, wayTo, run }
}

// Squares by what it costs to get there, the nearest first. One that became nearer stands in it twice.
function heap(cost) {
  const list = []
  const key = []
  const swap = (a, b) => {
    ;[list[a], list[b]] = [list[b], list[a]]
    ;[key[a], key[b]] = [key[b], key[a]]
  }
  return {
    push(i) {
      let n = list.push(i) - 1
      key[n] = cost[i]
      for (let up = (n - 1) >> 1; n > 0 && key[up] > key[n]; up = (n - 1) >> 1) {
        swap(n, up)
        n = up
      }
    },
    pop() {
      while (list.length) {
        const [first, was] = [list[0], key[0]]
        swap(0, list.length - 1)
        list.pop()
        key.pop()
        for (let n = 0; ;) {
          let least = n
          for (const next of [2 * n + 1, 2 * n + 2])
            if (next < list.length && key[next] < key[least]) least = next
          if (least === n) break
          swap(n, least)
          n = least
        }
        // Whatever is dearer than what is known by now has been here already.
        if (was <= cost[first]) return first
      }
    },
  }
}
