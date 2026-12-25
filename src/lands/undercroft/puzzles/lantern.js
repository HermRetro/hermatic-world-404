import { socket } from '../../kit/parts/sockets/socket.js'
import { at } from '../../kit/place.js'
import { deadLantern } from '../parts/deadlantern.js'
import { outline, shoePrints, statue } from '../parts/statue.js'

// 12. Somebody with a lantern. Between the socket of the Round Room and the mouth of the lantern lie four squares
// of rock today. On the old page there is only a sleeve, and she walks along it with the other end of the cable.

export const lantern = [
  // With a short reach: one step beside the plug E is the small screen again.
  at(
    60,
    16,
    socket({ id: 'dial-socket', look: 'plate', gives: 'power', when: 'sundial', reach: 3, free: true }),
  ),
  at(
    56,
    22,
    socket({
      id: 'lantern-mouth',
      look: 'bare',
      takes: 'power',
      sets: 'statue',
      keeps: true,
      dy: -2,
      reach: 20,
      free: true,
    }),
  ),
  at(56, 25, deadLantern({ id: 'dead-lantern', when: 'statue' })),
  at(63, 31, statue(), outline({ when: 'statue' })).map((it) => ({ ...it, dx: 8, dy: 0 })),
  at(65, 39, { ...shoePrints(), dx: 8 }),
]
