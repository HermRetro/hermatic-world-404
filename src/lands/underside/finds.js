import { at } from '../kit/place.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { note } from '../kit/parts/notes/note.js'
import { upended } from '../kit/parts/loads/side.js'
import { mug, mugRing } from './parts/mug.js'
import { shoes } from './life/bathers.js'

// What is hers once she has it. The squares, the hourglass and the ticket are in `puzzles/`, the lantern on the
// far shore is in `behind.js`.
const [left, top] = [1200, 2564]
const x = (col) => left + (col + 0.5) * 16
const y = (row) => top + row * 16

/** The girl of the old page hangs from the boards by her feet. Above her nobody stands. */
function hanging({ kind, ...girl }) {
  return {
    ...girl,
    kind: {
      ...kind,
      paint: (it, b, w, t) => upended(it, b, () => kind.paint(it, b, w, t)),
    },
  }
}

const jetty = 50
export const finds = [
  // Only whoever has been let up into the Listening Cave comes by it.
  at(7, 23, note({ id: 'page:kit-6', lies: 'leaning', dx: 10 })),

  hanging({
    ...girlThen({ id: 'girl:underside', does: 'look', face: -1, says: undefined }),
    x: x(46),
    y: y(jetty) + 7 + 27,
  }),
  shoes({ x: x(46) + 14, y: y(jetty) }),

  // Something of Ren's. He asks for it when he sees it, and has a place for it wherever he lives.
  mug({ x: x(51), y: y(7) + 4 }),
  at(29, 13, mugRing({ id: 'mug-shelf', when: '!door', dx: 2 })),
  at(25, 42, mugRing({ id: 'mug-isle', when: 'door', dx: 2 })),
]
