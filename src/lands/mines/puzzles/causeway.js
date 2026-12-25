import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { ear } from '../parts/ear.js'
import { prints } from '../texts.js'

// The work song. Four stones on the trestle, and an ear at its end. What a hand strikes there runs along the
// deck, and all four have to reach the ear together.
export const causeway = [
  at(99, 43, ear({ id: 'ear' })),
  // On the balcony from which one sees all four of them, for whoever sits down there.
  at(
    52,
    39,
    sign({ id: 'verse', text: prints.verse.join('\n'), look: 'stone', font: 'small', width: 84 }),
  ),
]
