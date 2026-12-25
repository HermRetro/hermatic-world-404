import { at } from '../../kit/place.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { odds } from '../../odds.js'
import { heap } from '../parts/heap.js'
import { tick } from '../parts/tick.js'
import { col, row } from '../look/place.js'

// 6. Somebody forgot the ring. The hatch in the floor has none, but its lid is the side of a cupboard, and that one
// line is pencil. Once the eraser has been there the ink of the cupboard runs on into the hatch.
export const rounds = [
  at(132, 57, heap({ id: 'heap', power: 4, w: 34, dx: 6 })),
  at(127, 57, odd(odds.unfinished)),
  at(
    133,
    50,
    tick({
      id: 'forgotten-ring',
      dx: 12,
      dy: 4,
      once({ hero }) {
        return hero.y > row(56) && hero.y < row(60) && hero.x > col(126) && hero.x < col(134)
      },
    }),
  ),
]
