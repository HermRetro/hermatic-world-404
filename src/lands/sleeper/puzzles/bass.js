import { at } from '../../kit/place.js'
import { bass } from '../parts/bass.js'
import { hat } from '../parts/hats.js'
import { leak } from '../parts/leak.js'
import { isAway } from '../parts/leaves.js'
import { prints, talks } from '../texts.js'

// Mind the Bass. It has paid for the whole aisle. Over the racks there is a way past it, and three hats; and
// when the Water comes by, whoever holds it gets up for a leak he is fond of.
const thanks = Object.fromEntries(talks.hats)
const burlOf = (land) => land.things.find((one) => one.name === 'burl')

export const mind = [
  at(
    62,
    33,
    bass({
      id: 'bass',
      dx: 8,
      when: '!moved',
      alone: (it) => isAway((it.owner ??= burlOf(it.land))),
      ticket: prints.bassTicket,
    }),
  ),
  at(54, 25, leak({ id: 'leak', dy: -8, long: 8.5, room: 1 })),
  at(49, 27, hat({ who: 'sheep', look: 'tall', thanks: thanks.sheep, at: [1, 26], low: 9 })),
  at(57, 27, hat({ who: 'burl', look: 'boater', thanks: thanks.burl, at: [-1, 35], own: true })),
  at(75, 27, hat({ who: 'pipkin', look: 'flower', thanks: thanks.pipkin, at: [1, 17], low: 5 })),
]
