import { at } from '../../kit/place.js'
import { col } from '../look/place.js'
import { beside } from '../notes.js'
import { papers } from '../papers.js'
import { desk } from '../parts/desk.js'
import { firm } from '../parts/firm.js'
import { third } from '../parts/third.js'
import { prints } from '../texts.js'

// 12. Neither. Which of the two towers is better is the wrong question: with the foot of the line between them rubbed
// out and the dog in the gap, one pot fills both. Towers and room are in `outlines/towers.js`, the can that calls the
// eraser in `outlines/can.js`.
const { hall } = prints
const sheets = ['lake', 'pines', 'bells', 'fair', 'street', 'zero', 'girl', 'hill', 'hand']

export const neither = [
  beside(113, 32, hall.can),
  at(
    108,
    35,
    firm({ id: 'firm', names: ['tower-a', 'tower-b'], walls: [col(100), col(108), col(122)] }),
  ),
  at(
    112,
    16,
    desk({
      id: 'desk',
      free: true,
      dx: 2,
      when: ['tower-a', 'tower-b'],
      sheets: sheets.map((name) => papers[name]),
      stamped: papers.stamped,
      day: prints.loftCalendar,
    }),
  ),
  at(91, 26, third({ id: 'version-3', when: 'loft', text: hall.joined })),
]
