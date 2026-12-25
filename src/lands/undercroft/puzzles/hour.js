import { at } from '../../kit/place.js'

// The old page knows two hours. It is market there until a bell rings, then it is supper, and the next bell
// makes it market again. Whoever is only there at one of them says `when: 'supper'` or `when: '!supper'`.

// The little ones on cords and levers are for the house and not for the street, and notes of a tune are no bell.
const smallest = 240
const deaf = 1.5

const hour = {
  always: true,
  start: (it) => (it.turned = -9),
  hear(it, w, call) {
    if (call.name !== 'bell' || call.note !== undefined) return
    if (call.range < smallest || w.time - it.turned < deaf) return
    if (w.plane.landAt(call.x, call.y) !== it.land) return
    it.turned = w.time
    w.set(it.land, 'supper', !w.on(it.land, 'supper'), true)
    w.save()
  },
}

/** It hears every bell of the land, however far away that hangs. */
export const hours = [at(60, 40, { kind: hour, id: 'hour', keen: 3200, w: 1, h: 1, free: true })]
