import { at } from '../../kit/place.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { loose } from '../parts/case.js'
import { four, rack } from '../parts/four.js'

// Compartment 4: what listens beside its stair, the room, and the rack that waits for the case that belongs to
// nobody on board.
const mine = (one) => one.what === 'case' && loose(one.land) === 'n'

const shelf = rest({ id: 'rack', takes: mine, sets: 'racked', keep: true, back: true, look: 'shelf' })

function open(it) {
  const room=it.compartment??=it.land.things.find(one=>one.name==='compartment')
  return room.aside>=1
}

export const compartment = [
  at(
    269,
    33,
    listener({
      id: 'cone',
      tune: 'homeward',
      sets: 'four',
      look: 'cone',
      faces: -1,
      free: true,
      dy: -18,
    }),
  ),
  at(267, 27, four({})),
  at(269, 27, {
    ...shelf,
    dy: -48,
    dx: -4,
    era:'now',
    kind: { ...shelf.kind, layer:1,
      prompt: it=>open(it)?shelf.kind.prompt(it):null,
      wants: (it,w,one)=>open(it)?shelf.kind.wants(it,w,one):null,
      paint(it,b) {
        if (open(it)) rack(b,Math.round(it.x),Math.round(it.y))
      } },
  }),
]
