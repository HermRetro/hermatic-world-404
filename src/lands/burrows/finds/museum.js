import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { audience } from '../parts/audience.js'
import { chalkDoor } from '../parts/chalkdoor.js'
import { curtainCall } from '../parts/curtaincall.js'
import { turnStand } from '../parts/turnstand.js'
import { velvet } from '../parts/velvet.js'
import { views } from '../parts/views.js'
import { labels } from '../texts.js'

// Room Two for what is odd in earnest, a room for one window, a door that is only an outline, and an empty plinth.
const card = (lines, more) => label({ text: lines.join('\n'), look: 'card', width: 84, ...more })

// In the order in which they were asked for: three to a stand, and the last one has somebody's nose to itself.
const lands = [
  'waterworks', 'undercroft', 'mines', 'clockwork', 'canopy', 'marsh', 'harbour',
  'edge', 'sleeper', 'overflow', 'samehill', 'thumbnail', 'seam', 'underside',
  'still', 'unfinished', 'deadair', 'blank', 'road',
] // prettier-ignore
const across = 7
const stands = Array.from({ length: across }, (_, n) =>
  at(1, 47, turnStand({ shows: lands.filter((_, k) => k % across === n), dx: 2 + 18 * n })),
)

export const museum = [
  at(9, 47, curtainCall({ id: 'roomtwo', count: 6, sets: 'six' })),
  at(4, 51, curtainCall({ id: 'windowroom', count: 12, sets: 'twelve' })),
  stands,
  at(2, 51, views()),
  at(11, 53, velvet({ dx: 4 })),
  // Secret 20.
  at(17, 53, chalkDoor({ id: 'whitedoor', sets: 'whitedoor' })),
  at(16, 53, card(labels.whiteDoor, { dx: -8, up: 22, when: '!whitedoor' })),
  // Secret 21.
  at(20, 53, audience({ id: 'plinth' })),
]
