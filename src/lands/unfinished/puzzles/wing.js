import { at } from '../../kit/place.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { cord } from '../../kit/parts/switches/cord.js'
import { col, row } from '../look/place.js'
import { blind } from '../parts/blind.js'
import { prints } from '../texts.js'

// 11. The square in the wing. What is missing there is one of the Edge's, and once it is back the wing holds ink for
// good. In the Nest a chair stands for whoever wants to look, and a string lets down a sheet with the answer to
// everything about the towers.
export const wing = [
  at(26, 25, hole({ art: 'edge-3' })),

  at(86, 5, { ...chair(), id: 'nest-chair' }),
  at(90, 0, cord({ id: 'nest-string', sets: 'blind', seconds: 9, long: 3 })),
  at(
    96,
    1,
    blind({
      id: 'blind',
      when: 'blind',
      dy: -6,
      w: 112,
      long: 156,
      string: col(90) + 8,
      top: row(1) - 3,
      says: prints.reverse,
    }),
  ),
]
