import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { square } from '../../kit/parts/squares/square.js'
import { eye } from '../parts/eye.js'
import { crayonRock, spectacles, tallCandle } from '../parts/nighttable.js'
import { palm } from '../parts/palm.js'

// What there is to find on him: what somebody has drawn beside him, what lies on his night table, and himself.
const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor

/** On his chest, for as long as he lies on his back; afterwards in his hand, as it goes past his face. */
const onHim = (h, w) => {
  if (w.on(null, 'burrows/giant')) return !!h.ride && h.x < x(20) && h.y > y(83) && h.y < y(92)
  return !h.ride && h.x > x(33) && h.x < x(49) && h.y > y(85) && h.y < y(91)
}

export const deep = [
  // Secret 10, which is the way to 11.
  at(56, 85, crayonRock({ dx: -4 })),
  at(57, 85, note({ id: 'page:crayon-1', lies: 'leaning', dx: 4 })),
  // Secret 11.
  at(9, 94, eye({ near: onHim, dx: -6, dy: 8 })),
  // Secret 12: over his hip, his flank and his shoulder, past his face, and round to the boards.
  at(
    88,
    91,
    palm({
      when: 'giant',
      to: [
        [0, -3.4, 1],
        [-8, -4, 3],
        [-18, -1.8, 3],
        [-42, -1.8, 2],
        [-47, -5.2, 2],
        [-55, -5.4, 1],
        [-58, -2.6, 1],
        [-66, -2.4, 2],
        [-77, -3.4, 1],
        [-78, -5.6, 1],
        [-70, -5.4, 1],
        [-66, -6],
      ],
    }),
  ),
  // Secret 4, on the boards over his beard.
  at(25, 85, square({ art: 'burrows-4', roam: 6 })),
  at(24, 85, spectacles({ hides: 'burrows-4' })),
  at(27, 85, tallCandle({ dx: -6 })),
]
