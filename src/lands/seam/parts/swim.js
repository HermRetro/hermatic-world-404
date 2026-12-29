import { boxFits, shove } from '../../kit/boxes.js'
import { colOf, leftOf, rowOf, size, topOf } from '../../kit/tiles.js'
import { left, top } from '../place.js'
import { sideAt, wet } from './line.js'

// How the things of the library get about once they are fish. They never leave the sea by themselves: at the
// line and under the skin of the water they stop, and only the line can take them out of it.
const R = Math.round

// Collision pages are chosen at the middle of a tile row. In the Hem the
// boundary moves vertically, so an eight-pixel fish must use the actual low
// edge of the water or it turns to paper halfway through every row.
export function sideAtPoint(w, x, y) {
  if (x >= left && x < left + 38 * size && y >= top && y < top + 60 * size) {
    const land = w.lands.get('seam')
    if (land) return sideAt(R(x), R(y), w, land)
  }
  return w.plane.pageAt(R(x), R(y))
}
export const middleOf = (it) => it.y - it.h / 2
export const inSea = (w, x, y) => sideAtPoint(w, x, y) === wet && w.levelAt(R(x), R(y)) !== null

/**
 * Moves a swimmer, `vx` and `vy` in pixels a second, and says what it came up against. A wall and the end of the
 * sea stop it in the same way.
 */
export function swim(w, it, vx, vy, dt) {
  const { x, y } = it
  const hit = { x: false, y: false }
  if (vx) {
    hit.x = shove(w, it, vx * dt, 0).hitX
    if (!inSea(w, it.x + (Math.sign(vx) * it.w) / 2, middleOf(it))) {
      it.x = x
      it.restX = 0
      hit.x = true
    }
  }
  if (vy) {
    hit.y = shove(w, it, 0, vy * dt).hitY
    if (!inSea(w, it.x, vy < 0 ? it.y - it.h - 1 : it.y - 1)) {
      it.y = y
      it.restY = 0
      hit.y = true
    }
  }
  return hit
}

// What fits through a hole of one square. She does not.
const slim = 12
const free = (w, col, row) => {
  const [x, y] = [leftOf(col) + size / 2, topOf(row) + size / 2]
  const half = slim / 2
  return inSea(w, x, y) && boxFits(w, null, x - half, y - half, x + half, y + half)
}
const beside = [
  [0, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
]

/**
 * The shortest way through open water to the first square `goal(col, row)` likes, as a list of squares, or null.
 * It looks no further than `reach` squares to each side, so it costs little; do not ask in every step.
 */
export function wayTo(w, it, goal, reach = 24) {
  const from = [colOf(it.x), rowOf(middleOf(it))]
  const wide = 2 * reach + 1
  const keyOf = (col, row) => (row - from[1] + reach) * wide + col - from[0] + reach
  const back = new Map([[keyOf(...from), null]])
  const list = [from]
  for (const one of list) {
    if (goal(...one)) {
      const way = []
      for (let at = one; at; at = back.get(keyOf(...at))) way.unshift(at)
      return way
    }
    for (const [u, v] of beside) {
      const [col, row] = [one[0] + u, one[1] + v]
      if (Math.abs(col - from[0]) > reach || Math.abs(row - from[1]) > reach) continue
      const key = keyOf(col, row)
      if (back.has(key) || !free(w, col, row)) continue
      back.set(key, one)
      list.push([col, row])
    }
  }
  return null
}

/** Goes on along such a way. True once it is at its end. */
export function along(w, it, way, speed, dt) {
  while (way.length) {
    const [col, row] = way[0]
    const x = leftOf(col) + size / 2 - it.x
    const y = topOf(row) + size / 2 - middleOf(it)
    const far = Math.hypot(x, y)
    if (far < 2) {
      way.shift()
      continue
    }
    const pace = Math.min(speed, far / dt)
    const hit = swim(w, it, (x / far) * pace, (y / far) * pace, dt)
    if (Math.abs(x) > 2) it.dir = Math.sign(x)
    if (hit.x || hit.y) it.held = (it.held ?? 0) + dt
    else it.held = 0
    return false
  }
  return true
}
