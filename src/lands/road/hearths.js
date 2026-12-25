import { fires } from '../fires.js'

// The fires of the old road light and save by the rules of the old road. For the lands each of them is
// one more place to rest at.
const kind = {
  rests: (it, w) => w.found.has(it.fire),
}
const own = fires.filter(({ land }) => land === 'road')

export const hearths = own.map(({ name, x, y }) => ({ kind, id: name, fire: name, x, y, w: 40, h: 24 }))

/** Every fire of the old road she has rested at gets its name. `lit` holds the places of the lit ones. */
export function nameFires(w, lit) {
  for (const { x, name } of own) if (lit.some((fire) => fire.x === x)) w.found.add(name)
}
