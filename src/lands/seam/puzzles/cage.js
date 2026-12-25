import { at } from '../../kit/place.js'
import { plate } from '../../kit/parts/switches/plate.js'
import { done } from '../../kit/parts/finds/done.js'
import { book } from '../parts/book.js'
import { dry } from '../parts/line.js'
import { polyp } from '../parts/polyp.js'

// Puzzle 4. A cage without a key, for it opens from inside. In the sea its place is a cave with a light in it and a
// hole of one square, and MOTHS goes to any light it can reach. Whoever steps in from behind weighs enough as well.
function scale(options) {
  const made = plate({ sets: 'cage', keep: true, wide: 7, weight: 1, dial: true, page: dry, ...options })
  const { kind } = made
  return {
    ...made,
    kind: {
      ...kind,
      step(it, w, dt) {
        kind.step(it, w, dt)
        if (it.on && !w.kept(it)) done(w, it, { sets: null })
      },
    },
  }
}

export const cage = [
  at(135, 31, book({ title: 'moths' })),
  at(155, 28, polyp({ id: 'polyp' })),
  at(154, 28, scale({ id: 'scale' })),
]
