import { ink } from '../../../art/brush.js'
import { colOf, rowOf, size } from '../../kit/tiles.js'

const R = Math.round
const thick = 8
const pace = 34

/** The room under it is covered like any hidden corner. Whoever sees the slab go down sees what it has covered. */
function uncover(it, w) {
  const { col0, row0, sheet, veils } = it.land
  const below = (rowOf(it.homeY) - row0) * sheet.cols + colOf(it.homeX) - col0
  const veil = veils.find(({ cells }) => cells.has(below))
  if (!veil || veil.found) return
  veil.found = true
  w.found.add(veil.id)
}

const kind = {
  always: true,
  start(it, w) {
    it.sunk = w.meets(it) ? it.deep * size : 0
    it.y = it.homeY + it.sunk
  },
  // Shut it is part of the pavement. Sunk it is a step, and she comes up through it.
  box: (it) => ({
    left: it.x - it.w / 2,
    top: it.y - it.h,
    right: it.x + it.w / 2,
    bottom: it.y - it.h + thick,
    ledge: it.sunk > 0,
  }),
  step(it, w, dt) {
    const goal = w.meets(it) ? it.deep * size : 0
    if (goal) uncover(it, w)
    if (it.sunk >= goal) return
    if (!it.sunk) w.call('creak', it.x, it.y, it, 160)
    const next = Math.min(goal, it.sunk + pace * dt)
    if (!w.glide(it, it.homeX, it.homeY + next)) return
    it.sunk = next
    if (next === goal) w.call('thud', it.x, it.y, it, 160)
  },
  paint(it, b) {
    const [x, y] = [R(it.x - it.w / 2), R(it.y - it.h)]
    b.d(ink, x, y, it.w, thick + 1)
    b.d('#857a9f', x + 1, y, it.w - 2, thick - 1)
    b.d('#a9a0bd', x + 1, y + 1, it.w - 2, 2)
    b.d('#f4e3d2', x + 1, y, it.w - 2, 1)
    b.d('#5d5680', x + 1, y + thick - 2, it.w - 2, 1)
    // The slot for letters, worn bright along its lower lip.
    b.d(ink, x + 9, y + 3, it.w - 18, 2)
    b.d('#cfc5d2', x + 10, y + 5, it.w - 20, 1)
    if (!it.sunk) return
    for (const u of [2, it.w - 4]) {
      b.d(ink, x + u - 1, it.homeY - it.h + 2, 4, it.sunk - 2)
      b.d('#6f6680', x + u, it.homeY - it.h + 2, 1, it.sunk - 2)
    }
  },
}

/**
 * The slab with a slot in it, two squares of the pavement. When its signal comes it sinks `deep` squares on
 * two rods and is a step from then on. Its square is the left one of the two.
 */
export const slab = ({ deep = 3, ...more }) => ({
  kind,
  deep,
  w: 2 * size,
  h: size,
  dx: size / 2,
  free: true,
  layer: 1,
  ...more,
})
