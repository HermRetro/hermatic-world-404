import { chair } from '../../kit/parts/loads/chair.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { at } from '../../kit/place.js'
import { cuckooBird, duck, hourPlate } from '../parts/cuckoo.js'
import { fourthRoom } from '../parts/fourthroom.js'
import { signs } from '../texts.js'

// Puzzle 7, Hours Are Addresses. Nothing in the round room moves it: it goes by the clock, and each of its ways is
// open at six hours of the twelve.
export const hours = [
  at(170, 46, hourPlate({ text: signs.cuckooLeft })),
  at(188, 45, hourPlate({ text: signs.cuckooRight, dx: 8 })),
  at(184, 40, hourPlate({ text: signs.cuckooTop })),
  at(184, 58, hourPlate({ text: signs.cuckooBottom })),
  // Over the trap in the shop hang only the three hours at which it leads on.
  at(179, 32, hourPlate({ text: signs.shopGrating, dx: 36, chains: 22 })),
  at(163, 51, sign({ id: 'cuckoo-sign', text: signs.cuckooHouse, look: 'panel' })),

  at(180, 50, cuckooBird({ id: 'bird', dx: -8, dy: -10 })),
  at(183, 55, duck({ id: 'duck', free: true, dx: -4 })),

  at(192, 51, fourthRoom({ id: 'fourth', dx: -8 })),
  at(197, 51, { ...chair({ left: true }), id: 'chair-four' }),
]
