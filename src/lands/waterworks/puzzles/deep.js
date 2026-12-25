import { at } from '../../kit/place.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { depth, leadBoots, places } from '../parts/dive.js'

// 11, The Eye. It lifts out whoever dives into it, and all the harder she tries. Ren's ballast lies in a row beside
// it, and one is missing: a hole as wide as a stone. With one on her head she cannot hop, so the rest is no wall.
export const deep = [
  at(143, 73, places([0, 1, 2, 3])),
  [143, 144, 146].map((col, n) => at(col, 73, stone({ id: 'ballast-' + (n + 1), solid: false }))),
  at(138, 79, depth({ id: 'eye-floor', wide: 6, dx: 8, sets: 'ren-down' })),
  at(134, 73, leadBoots({ id: 'lead-boots', when: (w, it) => w.on(it.land, 'ren-down') || w.on(it.land, 'sent:ren') })), // prettier-ignore
]
