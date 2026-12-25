import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { square } from '../../kit/parts/squares/square.js'
import { horn, ironCupboard, stapled } from '../parts/wire.js'
import { signs } from '../texts.js'

// Always a touch late. The middle stone is twenty squares west of the one with two halves, the stump eight
// squares east of it, and she is never there in time. Over her cable the last eight squares take no time at all.
const inside = (w, it) => {
  const box = it.land.things.find((one) => one.name === 'cupboard')
  return [box.x, box.y - 8]
}
export const points = [
  at(149, 35, horn({ id: 'horn-stone', beside: 'twin-wire', dx: 14 })),
  at(155, 35, horn({ id: 'horn-stump', beside: 'twin-wire', dx: -14 })),
  at(150, 32, stapled({ dx: 8 })),
  at(147, 35, sign({ id: 'late', text: signs.wire, look: 'panel', up: 58, width: 120, dx: 6 })),
  at(152, 35, ironCupboard({ id: 'cupboard', when: 'wire' })),
  at(152, 35, square({ art: 'mines-4', roam: 0, trust: 'wire', place: inside })),
]
