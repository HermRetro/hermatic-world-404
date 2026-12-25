import { sense } from '../sense.js'

// Where things that move together end, and what they run into.
const R = Math.round

export const over = (a, b, dx = 0, dy = 0) =>
  a.left < b.right + dx && a.right > b.left + dx && a.top < b.bottom + dy && a.bottom > b.top + dy
export const apart = (a, b) => !!a.era && !!b.era && a.era !== b.era
export const spanOf = (it) => ({
  left: R(it.x) - it.w / 2,
  top: R(it.y) - it.h,
  right: R(it.x) + it.w / 2,
  bottom: R(it.y),
  era: it.era,
})
export const herSpan = (h) => {
  const [x, y] = [R(h.x), R(h.y)]
  const [top, bottom] = sense(h) > 0 ? [y - 34, y] : [y, y + 34]
  return { left: x - 8, top, right: x + 8, bottom }
}

/** Whether a place lies inside a thing that has an outline. */
export const within = (it, x, y) =>
  !!it.shape && it.shape.inside(R(x) - R(it.x) + it.w / 2, R(y) - R(it.y) + it.h)

function outline(w, it) {
  if (it.shape) return it.shape.faces
  const own = w.boxes.filter((b) => b.thing === it && !b.ledge)
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  return {
    up: own.map((b) => [b.top - y, b.left - x, b.right - x]),
    down: own.map((b) => [b.bottom - y, b.left - x, b.right - x]),
    left: own.map((b) => [b.left - x, b.top - y, b.bottom - y]),
    right: own.map((b) => [b.right - x, b.top - y, b.bottom - y]),
  }
}

/** Where a thing that has moved by this much has just run into rock, or null. What was in it before was built so. */
export function rock(w, it, dx, dy) {
  if (it.frame) return null
  const { up, down, left, right } = outline(w, it)
  const [x0, y0] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  const old = it.era === 'then'
  const { filled } = w.plane
  if (dy)
    for (const [v, a, b] of dy > 0 ? down : up) {
      const y = y0 + v
      const [from, to, back] = dy > 0 ? [y - dy, y, y - dy - 1] : [y, y - dy, y - dy]
      for (let u = a; ; u = Math.min(u + 6, b - 1)) {
        if (filled(x0 + u, from, to, old) && !filled(x0 + u, back, back + 1, old)) return [x0 + u, y]
        if (u === b - 1) break
      }
    }
  if (dx)
    for (const [u, a, b] of dx > 0 ? right : left) {
      const x = x0 + u
      const back = dx > 0 ? x - dx - 1 : x - dx
      for (let n = 0; n < Math.abs(dx); n++) {
        const at = dx > 0 ? x - 1 - n : x + n
        if (!filled(at, y0 + a, y0 + b, old)) continue
        for (let v = a; v < b; v += 8) {
          const [from, to] = [y0 + v, y0 + Math.min(b, v + 8)]
          if (filled(at, from, to, old) && !filled(back, from, to, old)) return [at, from]
        }
      }
    }
  return null
}
