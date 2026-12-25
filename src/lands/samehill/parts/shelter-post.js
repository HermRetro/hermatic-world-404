import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { enter } from '../../kit/parts/squares/moods.js'
import { square } from '../../kit/parts/squares/square.js'
import { lamp, wood } from '../look/colours.js'

// The shelter in the hollow. Its canvas hangs from the great square at one end and lies on this post at the
// other. The post lacks a square, and as long as it does there is no lamp: what shines up there is somebody.
const ink = '#0e1226'
const R = Math.round
/** The top of the canvas and the ground under it. */
const [roof, floor] = [32, 36]
const [wide, tall] = [26, (floor - roof) * 16 + 2]

const post = still(wide + 14, tall + 8, ({ d, rnd }, w, h) => {
  const x = (w - wide) >> 1
  const top = h - tall
  d(ink, x - 1, top, wide + 2, tall)
  d(wood[2], x, top + 1, wide, tall - 1)
  d(wood[3], x, top + 1, 3, tall - 1)
  d(wood[1], x + wide - 3, top + 1, 3, tall - 1)
  // Three boards beside each other, with the grain of old ones.
  for (const u of [9, 17]) d(ink, x + u, top + 1, 1, tall - 1)
  for (let n = 0; n < 34; n++)
    d(n % 3 ? wood[1] : wood[3], x + 2 + rnd() * 21, top + 4 + rnd() * 54, 1, 3 + rnd() * 8)
  // Two braces hold it, and a head for the canvas to lie on.
  for (const v of [6, tall - 7]) {
    d(ink, x - 3, top + v - 1, wide + 6, 5)
    d(wood[3], x - 2, top + v, wide + 4, 3)
    d(wood[4], x - 2, top + v, wide + 4, 1)
    for (const u of [2, wide - 3]) d(ink, x + u, top + v + 1, 1, 1)
  }
  d(ink, x - 6, top - 6, wide + 12, 7)
  d(wood[3], x - 5, top - 5, wide + 10, 5)
  d(wood[4], x - 5, top - 5, wide + 10, 1)
})

const standing = {
  layer: -5,
  paint: (it, b) => post(b.ctx, R(it.x), R(it.y) + 1),
}

const loose = square({ art: 'samehill-2', roam: 0 })
const [reach, height] = [44, 26]
/** She stands on the canvas, or has just come down on it. */
const beside = (it, { x, y, sit }) => !sit && Math.abs(x - it.x) < reach && Math.abs(y - it.y) < height
const glows = (it) => it.mode === 'wait' && !it.trusts && !it.startled

/** It has a lamp in it and sits where a lamp would be. When somebody lands beside it there never was one. */
const pretender = {
  ...loose.kind,
  start(it, w) {
    loose.kind.start(it, w)
    it.startled = false
    it.lit = 1
  },
  step(it, w, dt) {
    // A lamp does not run away. It goes out and hopes for the best.
    if (it.mode === 'flee' || it.mode === 'hide') enter(it, 'wait', 1)
    loose.kind.step(it, w, dt)
    const { startled } = it
    it.startled = beside(it, w.hero)
    if (it.startled && !startled && it.mode === 'wait' && !it.trusts) w.noise('muffled', it.x, it.y - 8)
    it.lit += ((glows(it) ? 1 : 0) - it.lit) * Math.min(1, dt * (it.startled ? 14 : 2.5))
  },
  light(it, w) {
    if (it.lit > 0.3 && glows(it)) return { x: it.x, y: it.y - 8, radius: 70 * it.lit, hot: false }
    return loose.kind.light(it)
  },
  paint(it, b, w, t) {
    loose.kind.paint(it, b, w, t)
    if (it.lit < 0.05 || !w.here(it)) return
    emit(b.ctx, it.x, it.y - 8, 74 * it.lit, undefined, it.lit)
  },
  // What is seen from below: a disc through the canvas, as a lamp would make it.
  over(it, b) {
    if (it.lit < 0.3 || it.mode !== 'wait') return
    const y = R(it.y) + 7
    b.disk(lamp[1], R(it.x), y, R(9 * it.lit), 2)
    b.disk(lamp[3], R(it.x), y, R(5 * it.lit), 1)
  },
}

export const shelterPost = [
  at(36, floor - 1, { kind: standing, id: 'shelter-post', w: wide, h: tall }),
  at(36, 34, hole({ art: 'overflow-5' })),
  at(38, roof - 1, { ...loose, kind: pretender }),
]
