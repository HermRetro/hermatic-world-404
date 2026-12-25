import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { drawn } from '../../kit/text/pages.js'
import { at } from '../../kit/place.js'
import { odds } from '../../odds.js'
import { described } from '../../words.js'
import drawings from '../drawings.js'
import { guard, guardSays } from '../people.js'
import { catWindow } from '../parts/catwindow.js'
import { highChair } from '../parts/highchair.js'
import { runningWaves, tailedCork } from '../parts/mended.js'
import { string } from '../parts/string.js'
import { brackets, jamJar, palm, ticketWindow } from '../pieces/sunday.js'
import { papers, prints, signs } from '../texts.js'

// What there is to find in the Baths, on the Landing and in the Changing Rooms.
const pages = drawn(papers, drawings)

const baths = [
  // The whistle swings beyond the tip of the diving board.
  at(63, 5, string({ id: 'whistle-string', tall: 52 })),
  at(63, 5, odd({ ...odds.waterworks, free: true })),
  // Sunday. She feeds what she is not to feed.
  at(
    45,
    11,
    girlThen({ id: 'girl:waterworks', does: 'feed', face: 1, says: described.girlAgain, dx: 10 }),
  ),
  at(46, 11, jamJar({ dx: 6, free: true })),
  at(43, 11, label({ text: signs.jar, look: 'stake', era: 'then', dx: 4 })),
  at(78, 11, palm()),
  // The chair of whoever blows the whistle, and who sits there on Sundays.
  at(45, 11, highChair({ id: 'high-chair', sets: 'high-chair', says: guardSays })),
  at(45, 11, guard),
  // Along the gallery of the old tower to a niche in the west wall. One falls out of it into the doorway.
  at(77, 10, brackets()),
  at(48, 5, ticketWindow()),
  at(52, 5, label({ text: prints.ticket, look: 'card', era: 'then' })),
  at(43, 5, note({ id: 'programme', leaves: pages.programme, look: 'notice', lies: 'leaning' })),
]

const landing = [
  at(95, 11, hole({ art: 'overflow-2', view: 'room' })),
  at(95, 13, tailedCork({ dy: -12, when: 'home:overflow-2' })),
  at(100, 6, catWindow({ dx: 4 })),
]

const cabins = [
  at(50, 35, square({ art: 'waterworks-1' })),
  at(80, 31, hole({ art: 'waterworks-1' })),
  runningWaves({ when: 'home:waterworks-1' }),
]

export const upper = [baths, landing, cabins]
