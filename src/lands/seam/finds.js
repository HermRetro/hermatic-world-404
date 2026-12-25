import { odds } from '../odds.js'
import { odd } from '../kit/parts/finds/odd.js'
import { note } from '../kit/parts/notes/note.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { at } from '../kit/place.js'
import { dry } from './parts/line.js'
import { boards, held, mover, onLine, patient } from './parts/outcast.js'
import { readingGirl } from './parts/reader.js'

// What there is to find: two loose squares and the gap of one of them, a leaf of Kit's, a sign nobody here can
// name, and a girl. The lantern far off is in `behind.js`.

// Its square is back: the winding stair of the post has all its steps.
const bracket = {
  kind: {
    always: true,
    step(it, w) {
      if (!it.done && w.on(it.land, 'home:seam-1')) it.done = boards(w, it.land)
    },
  },
  id: 'fifth-bracket',
  w: 48,
  h: 16,
  free: true,
}

export const finds = [
  at(
    120,
    20,
    square({ art: 'seam-1', when: 'moved', place: held, trust: (w, it) => !!it.arrived }),
    mover({ art: 'seam-1', when: 'moved' }),
  ),
  at(61, 26, hole({ art: 'seam-1', solid: true, page: dry }), bracket),
  at(110, 12, square({ art: 'seam-2', place: onLine, trust: patient })),
  at(125, 34, note({ id: 'page:kit-8', lies: 'leaning', page: dry })),
  at(172, 57, odd({ ...odds.seam, when: (w, it) => !!it.land.kept.swept })),
  at(66, 37, readingGirl({ from: 63.5, to: 68.5 })),
]
