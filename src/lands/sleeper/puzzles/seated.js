import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { seat } from '../parts/seat.js'
import { throttle } from '../parts/throttle.js'
import { signs } from '../texts.js'

// Please Be Seated. The cab is locked, and the other door is at the other end: whoever stays on the platform is
// taken round, below the whole train, and comes up in front of it. But at the tail hangs a bar, and only those
// who sit fit under it.
// A door of the kit says nothing when it is opened by hand. This one is worth a lamp on the other side.
const latch = {
  step(it, w) {
    it.door ??= it.land.things.find((one) => one.name === 'cab')
    if (w.kept(it.door)) done(w, it, { x: it.door.x, y: it.y - 30 })
  },
}

export const seated = [
  at(362, 33, { kind: latch, id: 'cab-open', sets: 'cab', w: 16, h: 16, free: true }),
  at(
    300,
    16,
    seat({ id: 'halt-bench', rides: 'halt-deck', along: 167, text: signs.haltNotice, free: true }),
  ),
  // Somewhere to sit in Third Class, beside those who have always sat there.
  at(60, 33, seat({ id: 'bench-1', high: 17, sighs: true })),
  at(45, 33, seat({ id: 'bench-2', high: 17, sighs: true })),
  at(
    355,
    33,
    sign({
      look: 'panel',
      stuff: 'white',
      font: 'small',
      text: signs.cabDoor,
      width: 90,
      up: 5,
      lit: 'cab',
    }),
  ),
  at(368, 33, throttle({ dx: 8, id: 'throttle', text: signs.cabLever })),
]
