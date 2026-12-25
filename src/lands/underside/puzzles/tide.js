import { at } from '../../kit/place.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { square } from '../../kit/parts/squares/square.js'
import { tides } from '../parts/tides.js'

// High water. A cave in the stack stands four squares over the night water, and she reaches two. The water comes to
// whoever asks it with its own tune, and to whoever has raised the moon.
const cave = {
  left: 1200 + 131 * 16,
  right: 1200 + 138 * 16,
  top: 2564 + 44 * 16,
  bottom: 2564 + 49 * 16,
}
const inCave = ({ hero: h }) =>
  h.x > cave.left && h.x < cave.right && h.y > cave.top && h.y < cave.bottom

export const tide = [
  at(
    124,
    50,
    listener({ id: 'shell', tune: 'tide', look: 'shell', sets: 'called', keep: false, seconds: 14 }),
  ),
  tides({ water: 'night', when: 'called', sets: 'tide', x: 1200 + 124 * 16, y: 2564 + 50 * 16 }),
  // From the rock outside it hears her sit, and does not come: she has to come to it.
  at(135, 47, square({ art: 'underside-2', trust: (w) => inCave(w), roam: 20 })),
]
