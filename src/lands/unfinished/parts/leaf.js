import { cream, ink } from '../../../art/brush.js'

// One leaf of the drawn tree is square. It is a loose square that sleeps among the lines, where nobody can take hold of
// it. With ink the crown gets its weight, shakes, and the square falls out of it and is a square like any other.
const R = Math.round
const [white, blue] = ['#dfeeff', '#234a83']
const waits = 0.35
const falls = 0.7

const squareOf = (it) => it.land.things.find((one) => one.kind.square && one.art === it.art)
const tree = (it) => it.land.things.find((one) => one.name === it.of)

const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.at = null
    it.out = false
    it.blank = true
  },
  step(it, w) {
    const square = squareOf(it)
    if (it.blank) {
      it.blank = false
      // It has its place on the ground under the crown from the moment it is awake.
      Object.assign(square, { homeX: it.homeX + it.to[0], homeY: it.homeY + it.to[1] })
      it.out = w.found.has('square:' + it.art) || !!tree(it)?.real
      square.gone = !it.out
      if (it.out && square.mode === 'wait') w.begin(square)
    }
    if (it.out) return
    if (it.at === null) {
      if (tree(it)?.real) it.at = w.time
      return
    }
    if (w.time - it.at < waits + falls) return
    it.out = true
    square.gone = false
    w.begin(square)
    w.call('thud', square.x, square.y, it, 120)
  },
  paint(it, { d }, w, t) {
    if (it.out || it.blank) return
    const u = it.at === null ? 0 : Math.max(0, (w.time - it.at - waits) / falls)
    const x = R(it.x + it.to[0] * u) - 8
    const y = R(it.y + it.to[1] * u * u) - 16
    if (u) d(blue, x, y, 16, 16)
    d(white, x, y, 16, 1)
    d(white, x, y + 15, 16, 1)
    d(white, x, y, 1, 16)
    d(white, x + 15, y, 1, 16)
    // The rib of a leaf, drawn in to make it pass for one.
    for (let n = 0; n < 9; n++) d('#6fa4d8', x + 3 + n, y + 12 - n)
    for (const [a, v] of [
      [6, 6],
      [10, 10],
      [9, 4],
      [12, 7],
    ])
      d('#6fa4d8', x + a, y + v, 2, 1)
    // Asleep, one corner lifts with its breath.
    if (u || w.reduced || Math.sin(t * 1.3) < 0.2) return
    d(ink, x + 12, y, 4, 4)
    for (let n = 0; n < 4; n++) d(cream, x + 11 + n, y + 4 - n, 1, 1)
  },
}

/**
 * - `art` which square it is, `of` the outline it sleeps in
 * - `to` how far it falls, in pixels
 */
export const leaf = (options) => ({ kind, w: 16, h: 16, free: true, ...options })
