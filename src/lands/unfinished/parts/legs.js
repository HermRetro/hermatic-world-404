import { ink } from '../../../art/brush.js'
import { boundsOf, drawing, inkOn, pixelsOf } from '../../kit/parts/instruments/line.js'
import { holderOf } from '../../kit/parts/loads/load.js'
import { footing } from '../../kit/steer.js'
import { hound as show, line, nose } from '../look/hound.js'
import { inked } from './ink.js'
import { potsOf } from './pot.js'

const R = Math.round
const size = 16
const some = (it, name) => it.land.things.find((one) => one.name === name)
const runs = 1.2

/** How many squares below its belly a floor is: 0, 1 or 2. Null if there is none so near, or no room for a dog. */
export function measure(w, { x, y }) {
  for (const u of [-13, 0, 13]) if (w.plane.filled(R(x + u), R(y) - 12, R(y) - 2)) return null
  for (let n = 0; n < 3 * size - 4; n++)
    if (footing(w, { w: 24, h: 8 }, x, R(y) + n)) return { legs: R(n / size), floor: R(y) + n }
  return null
}

// The same drawing for both ways it may look, for the ink that runs along it.
const sides = [1, -1].map((dir) => {
  const lines = [line.map(([x, y]) => [x * dir, y])]
  const from = [nose[0] * dir, nose[1]]
  const pixels = pixelsOf(lines, from)
  return { lines, bounds: boundsOf(lines), empty: drawing(lines, pixels), wet: inkOn(pixels) }
})
const nothing = () => {}
const sideOf = (dir) => sides[dir > 0 ? 0 : 1]

// Which drawing the outline has now, and where its ring is.
export function dress(it, lines, dog) {
  const { lines: shape, bounds, empty, wet } = sideOf(it.dir)
  const shown = lines.turn === 'in'
  Object.assign(lines, { dir: it.dir, lines: shape, bounds, wet, empty: shown ? empty : nothing })
  const low = !it.real && !shown && (it.dog && dog.mood === 'plug' ? 18 : dog.mood === 'nose' ? 14 : 0)
  const up = it.real ? size * it.legs : 0
  lines.ring = [nose[0] * it.dir, nose[1] + low - up]
}

// The dog is beside her wherever she goes, and its ring with it. What she carries goes to the drawing that stands
// there, and a pot at her feet comes before both.
function elsewhere(it, w) {
  const h = w.hero
  const near = ({ x, y }, far) => Math.abs(x - h.x) < far && Math.abs(y - h.y) < 56
  if (!w.carried) return potsOf(it.land).some((pot) => !pot.gone && !holderOf(pot) && near(pot, 40))
  return it.land.things.some(
    (one) =>
      one.kind.outline &&
      one.mouth &&
      !one.last &&
      !one.real &&
      near(one, 72) &&
      w.meets(one) &&
      (!one.seen || one.seen(one, w)),
  )
}

// The four streams, as long as they are still ink.
export function streams(it, b, w, age) {
  const to = measure(w, it)
  if (!to) return
  const u = w.reduced ? Math.floor((age / runs) * 4) / 4 : Math.min(1, age / runs)
  const long = (to.floor - it.y) * Math.min(1, u * 1.6)
  for (const [n, x] of [-14, -8, 7, 12].entries()) {
    const v = Math.max(0, long - (n % 2 ? 3 : 0))
    b.d(ink, R(it.x + x * it.dir) - 2, it.y - 2, 5, v + 2)
    b.d('#234a83', R(it.x + x * it.dir) - 1, it.y - 2, 3, v + 1)
    b.d('#5b92c4', R(it.x + x * it.dir) - 1, it.y - 2, 1, v)
  }
}

/** Its outline. The ink stays in as long as there is a floor for the legs. `of` names the hound. */
export const unborn = ({ of, dog, ...more }) =>
  inked({
    lines: sides[0].lines,
    ring: nose,
    reach: 26,
    last: true,
    // Sitting still puts her hand by the end of its muzzle, even
    // when it is keeping just behind her on the same step.
    reel(it, w) {
      const dx = w.hero.x - it.x
      if (w.hero.sit > 0.5 && Math.abs(dx) < 16) return { x: it.x + Math.sign(dx) * 4, y: it.y - 5 }
    },
    becomes: {
      paint(it, b) {
        if (!it.real) show(b, it.x, it.y, { dir: it.dir, legs: 0 })
      },
    },
    gaps: [{ at: [0, 0], wide: 2, shut: (w, it) => !!measure(w, some(it, dog)) }],
    trace(it, { d }, w) {
      const one = some(it, dog)
      const to = measure(w, one)
      if (!to) return
      for (const u of [-11, 11]) {
        const x = R(one.x) + u
        for (let y = R(one.y); y < to.floor - 2; y += 4) d('#8ff2ef', x, y, 1, 2)
        d('#8ff2ef', x - 2, to.floor - 2, 5, 2)
      }
    },
    on: of,
    at: [0, 0],
    // Only when both of them stand still, or she could never lay a pot down again.
    when(w, it) {
      const one = some(it, dog)
      const h = w.hero
      if (it.real || it.cup.has) return true
      if (!w.carried && !(h.sit > 0.5 && one.mood === 'beside')) return false
      if (elsewhere(it, w)) return false
      return one.met && one.mood !== 'plug' && one.still > 0.5 && Math.abs(one.vx) < 10
    },
    ...more,
  })
