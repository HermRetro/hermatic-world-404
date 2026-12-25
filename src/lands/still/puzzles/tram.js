import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { keptSpark } from '../parts/spark.js'
import { strikes } from '../parts/lightning.js'
import { tram } from '../parts/tram.js'
import { prints } from '../texts.js'

// The 4:04. The land has power for eight tenths of a second, in the rod on the belfry's roof, and the tram has a socket
// and none. Her cable is hers, and what is in it does not get older.
const rod = socket({
  id: 'rod',
  x: 0,
  y: 0,
  on: 'belfry',
  look: 'bare',
  dx: 52,
  dy: -208,
  gives: 'power',
  when: (w) => strikes(w.lands.get('still').kept.t),
})
// It goes with the belfry through half of the land, so it may never fall asleep somewhere on the way.
rod.kind = { ...rod.kind, always: true }

export const fourPastFour = [
  tram({ east: 117, west: 9, row: 6, time: prints.tram }),
  rod,
  at(129, 10, socket({ id: 'tram-socket', look: 'plate', takes: 'power' })),
  at(131, 10, note({ id: 'page:cal-8', lies: 'pinned' })),
  keptSpark(),
]
