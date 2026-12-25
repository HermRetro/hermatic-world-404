import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { xOf, yOf } from '../look/where.js'

// The post of the town went through the walls, in tubes of glass and brass. A lit capsule still goes round every
// minute or so, and at once when a letter has been posted. Nobody has ever seen who sends it.
const R = Math.round
const round = 74
const pace = 330

/** @param {any} b @param {number[][]} points */
function pipe({ d, disk }, points) {
  for (let i = 1; i < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i - 1], points[i]]
    const flat = y === Y
    const long = Math.abs(X - x) + Math.abs(Y - y)
    const bar = (tone, u, v, l, t) =>
      flat ? d(tone, Math.min(x, X) + u, y - 4 + v, l, t) : d(tone, x - 4 + v, Math.min(y, Y) + u, t, l)
    bar('#1a1732', 0, 0, long, 9)
    bar('#3b4568', 0, 1, long, 7)
    bar('#2b3254', 0, 3, long, 3)
    bar('#7f8fb0', 0, 2, long, 1)
    // Collars, and every so often a clamp that holds it to the wall.
    for (let u = 10; u < long - 6; u += 44) {
      bar('#1a1732', u - 1, -1, 7, 11)
      bar('#8a5236', u, 0, 5, 9)
      bar('#d99a4e', u, 1, 5, 1)
    }
  }
  for (const [x, y] of points.slice(1, -1)) {
    disk('#1a1732', x, y, 8)
    disk('#694459', x, y, 7)
    disk('#8a5236', x - 1, y - 1, 5)
    d('#e0a052', x - 4, y - 5, 5, 1)
    d('#1a1732', x - 1, y - 1, 3, 3)
  }
  // At both ends a plate of brass, screwed on where it goes into the wall.
  for (const [[x, y], [X]] of [points.slice(0, 2), points.slice(-2).reverse()]) {
    const plate = (tone, long, thick) =>
      x === X ? d(tone, x - long, y - thick, 2 * long + 1, 2 * thick + 1) : d(tone, x - thick, y - long, 2 * thick + 1, 2 * long + 1) // prettier-ignore
    plate('#1a1732', 8, 4)
    plate('#8a5236', 7, 3)
    plate('#d99a4e', 7, 0)
    plate('#1a1732', 5, 0)
  }
}

const kind = {
  layer: -4,
  start(it, w) {
    it.sent = -999
    it.letters = count(w)
    it.on = false
  },
  step(it, w) {
    const now = count(w)
    if (now > it.letters) it.sent = w.time
    it.letters = now
    const at = place(it, w)
    if (at && !it.on) w.noise('whoosh', at[0], at[1], { pitch: 0.74, volume: 0.42, range: 380 })
    if (at) w.hold('rolling', { id: it.id, x: at[0], y: at[1], pitch: 2, gain: 0.32, range: 360 })
    if (!at && it.on) {
      const [x, y] = it.route.at(-1)
      w.noise('brass', x, y, { note: -3, volume: 0.32, range: 360 })
    }
    it.on = !!at
  },
  paint(it, { d, ctx }, w) {
    it.drawn(ctx, it.x, it.y)
    // Without motion only the collars light up, one after the other.
    const at = place(it, w)
    if (!at) return
    const [x, y, flat] = at
    const [w2, h2] = flat ? [7, 3] : [3, 7]
    d('#1a1732', x - w2 - 1, y - h2 - 1, 2 * w2 + 3, 2 * h2 + 3)
    d('#ed965b', x - w2, y - h2, 2 * w2 + 1, 2 * h2 + 1)
    d('#fff3bb', x - (w2 >> 1), y - (h2 >> 1), w2 + 1, h2 + 1)
    emit(ctx, x, y, 34, gold, 0.8)
  },
}

function count(w) {
  let n = 0
  for (const name of w.found) if (name.startsWith('letter:')) n++
  return n
}

/**
 * Where the capsule is in this piece of the tube, and whether it lies flat there, or null.
 *
 * @returns {[number, number, boolean] | null}
 */
function place(it, w) {
  const { route, long, after } = it
  let gone = (((w.time - after) % round) + round) % round
  if (w.time - it.sent < 20) gone = w.time - it.sent - (after % 9)
  let left = gone * pace
  if (left < 0 || left > long) return null
  if (w.reduced) left = Math.floor(left / 44) * 44
  for (let i = 1; i < route.length; i++) {
    const [[x, y], [X, Y]] = [route[i - 1], route[i]]
    const part = Math.abs(X - x) + Math.abs(Y - y)
    if (left <= part) return [R(x + ((X - x) * left) / part), R(y + ((Y - y) * left) / part), y === Y]
    left -= part
  }
  return null
}

/**
 * Its corners are squares of the land. `after` is when the capsule comes in here, in seconds of its round.
 *
 * @param {number} after
 * @param {...number[]} corners
 */
export function tube(after, ...corners) {
  const route = corners.map(([col, row]) => [R(xOf(col)) + 8, R(yOf(row)) + 8])
  const xs = route.map(([x]) => x)
  const ys = route.map(([, y]) => y)
  const [left, top] = [Math.min(...xs) - 8, Math.min(...ys) - 8]
  const w = Math.max(...xs) + 9 - left
  const h = Math.max(...ys) + 9 - top
  let long = 0
  for (let i = 1; i < route.length; i++) long += Math.abs(route[i][0] - route[i - 1][0]) + Math.abs(route[i][1] - route[i - 1][1]) // prettier-ignore
  const own = route.map(([x, y]) => [x - left, y - top])
  return {
    kind,
    x: left + w / 2,
    y: top + h,
    w,
    h,
    route,
    long,
    after,
    drawn: still(w, h, (b) => pipe(b, own)),
    free: true,
    era: 'now',
  }
}
