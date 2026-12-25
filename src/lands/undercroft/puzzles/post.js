import { at } from '../../kit/place.js'
import { mailTable, pigeonholes, sortedLamp, uprightCase } from '../parts/mail.js'
import { mailMouse } from '../parts/mailmouse.js'
import { mailKettle, postcardBoard } from '../parts/pinboard.js'
import { slot } from '../parts/slot.js'
import { people, prints } from '../texts.js'

// 5. No such address. The case of the post office is a map of this world, and it fell over with the house: the
// west is up now and the sky is right. Every letter she brings to its hole is hers to carry.
const words = { ...prints, pim: people.pim }

export const post = [
  at(92, 35, mailTable({ id: 'post', clerk: 'pim', words, dx: 8 })),
  pigeonholes(at, 92, 24, 'post'),
  at(92, 35, mailMouse({ id: 'mail-mouse', at: 'post', dx: -10 })),
  at(95, 24, sortedLamp({ id: 'post-lamp', sets: 'sorted', dx: 8, dy: -22 })),
  at(96, 35, uprightCase({ dx: -4 })),
  at(104, 35, mailKettle()),
  at(104, 31, postcardBoard({ dx: 10, dy: -2 })),
  at(88, 35, slot({ dx: 6 })),
]
