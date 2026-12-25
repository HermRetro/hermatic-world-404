import { at } from '../../kit/place.js'
import { crown, duck, plumage, show } from '../parts/duck.js'
import { drawn } from '../parts/drawn.js'
import { beside } from '../notes.js'
import { prints } from '../texts.js'

// 1. The duck wants to keep it. A pot stands beside a duck that is only lines. With ink it walks off, the pot on its
// head, and E at the duck gives the pot back.
export const curl = [
  at(10, 53, duck({ id: 'duck', lines: 'duck-lines' })),
  drawn({
    id: 'duck-lines',
    beside: -27,
    ...plumage,
    mouth: crown,
    alive: true,
    on: 'duck',
    // The ring goes where its head is.
    at: ({ real, dir }) => [real && dir < 0 ? -2 * crown[0] : 0, 0],
    rises: (it, b) => show(b, it.x, it.y),
  }),
  beside(12, 50, prints.curl.duck),
]
