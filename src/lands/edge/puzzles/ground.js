import { at } from '../../kit/place.js'
import { chalkstone, flint } from '../parts/chalkstone.js'

// What lies on the ground of the first half of the land for more than one of its riddles.

/**
 * Once the block of chalk with this `letter` hangs in the stranger's rope, a lump of flint lies in its place:
 * the guest room and the letterbox go on needing something heavy.
 */
const spare = (letter, id) => ({
  id: 'spare-' + id,
  w: 16,
  h: 14,
  kind: {
    always: true,
    start: (it) => (it.lies = false),
    step(it, w) {
      if (it.lies || w.ticks % 30 || !(it.land.kept.hung ?? '').includes(letter)) return
      it.lies = true
      w.add(it.land, { ...flint({ id: 'flint-' + id }), x: it.x, y: it.y })
    },
  },
})

export const ground = [
  at(63, 33, chalkstone({ id: 'stone-horn' }), spare('h', 'horn')),
  at(68, 72, chalkstone({ id: 'stone-keys' })),
  at(87, 55, chalkstone({ id: 'stone-porch' }), spare('p', 'porch')),
]
