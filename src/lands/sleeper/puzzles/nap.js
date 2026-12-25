import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { socket } from '../../kit/parts/sockets/socket.js'

// A nap for the Inspector. An owl sleeps in the light, and the lamp over his desk has been dead for years. Any
// lantern on the hook beside it will do, or a cable from the stove.
const burns = (it) => it.land.things.some((one) => one.name === 'desk-hook' && one.has?.lit)

const light = {
  always: true,
  fast: true,
  start: (it) => (it.shone = false),
  step(it, w) {
    const { land } = it
    const shines = burns(it) || !!w.on(land, 'desk-wired')
    if (shines === it.shone) return
    it.shone = shines
    w.set(land, 'nap', shines)
  },
}

export const nap = [
  at(190, 33, lantern({ id: 'porch-lantern' })),
  at(27, 27, rest({ id: 'desk-hook', takes: 'lantern', sets: 'hung', style: 'hook', dy: -36 })),
  at(
    24,
    22,
    lamp({ look: 'lantern', cord: 12, hang: true, free: true, when: 'desk-wired', radius: 110 }),
  ),
  at(28, 27, socket({ id: 'desk-socket', look: 'plate', takes: 'power', sets: 'desk-wired', dy: -24 })),
  at(21, 32, socket({ id: 'stove-socket', look: 'plate', gives: 'power', dy: -22 })),
  at(25, 27, { id: 'desk-light', kind: light, w: 16, h: 16, free: true }),
]
