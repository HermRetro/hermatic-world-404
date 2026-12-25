import { at } from '../../kit/place.js'
import { book } from '../parts/book.js'
import { candlestick } from '../parts/candlestick.js'
import { inPan } from '../parts/pan.js'

// Puzzle 5. The cellar is sea as long as she can get in, and shut once it is dry: the line has to move while she is
// already there. It is the same line upstairs, and the turtle can tow it.
export const thread = [
  at(60, 57, candlestick({})),
  at(
    104,
    57,
    book({
      title: 'potatoes',
      // It stays where it is put also in the pan of the Hem, puzzle 6, and in a save.
      stays(it) {
        if (it.land.kept.pan !== 'potatoes') return false
        ;[it.x, it.y] = inPan(it.land)
        return true
      },
    }),
  ),
]
