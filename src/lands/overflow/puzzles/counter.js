import { chair } from '../../kit/parts/loads/chair.js'
import { at } from '../../kit/place.js'
import { number } from '../parts/number.js'
import { corner, doorLamps, tally } from '../parts/tally.js'
import { vista } from '../parts/vista.js'
import { word } from '../parts/words.js'
import { prints } from '../texts.js'

// 9, Before anyone came. Six slabs, one number, and it is how many people have ever been here. Four hundred
// and four landings are a great many, unless somebody puts the dot back into it. At nought the door in the
// cellar opens, and behind it is the place as it was before her.
export const counter = [
  at(54, 69, number({ id: 'great', digits: '000403', keeps: 'counter', range: 2600 })),
  at(63, 69, corner({ of: 'great', art: 'overflow-1', view: 'room' })),
  at(
    54,
    69,
    tally({
      id: 'tally',
      of: 'great',
      hole: 'overflow-1',
      sets: 'nobody',
      shaft: -1056,
      door: -2640 + 44 * 16,
      dx: 8,
    }),
  ),
  at(44, 73, doorLamps({ id: 'door-lamps', of: 'tally', free: true, dx: -3 })),
  at(33, 75, vista({ id: 'vista', of: 'tally', dx: 8 })),
  at(33, 75, word({ id: 'word-nobody', text: prints.words.nobodySill, free: true, dx: 56, dy: -2 })),
  at(30, 75, { ...chair(), id: 'nobody-chair' }),
]
