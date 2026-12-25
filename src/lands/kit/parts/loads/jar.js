import { ink, peach, cream } from '../../../../art/brush.js'
import { load } from './load.js'

const fillings = {
  jam: ['#be5152', '#d97a63'],
  moss: ['#4d7a5e', '#84ad75'],
  honey: ['#d2854d', '#ffcc87'],
  dusk: ['#6b4a7c', '#9a6fa0'],
}

/**
 * A glass jar. Thrown or dropped from high up it breaks, and `holds` (any thing) comes out.
 * `filled` is 'jam', 'moss', 'honey' or 'dusk'.
 */
export function jar({ filled = 'jam', holds = null, ...more } = {}) {
  const [deep, light] = fillings[filled]
  return load({
    name: 'jar',
    w: 12,
    h: 14,
    weight: 0.5,
    breaks: true,
    slides: 'glass-slide',
    shards: ['#a5d8d8', '#65818b', cream, light],
    holds,
    paint: paints.get(filled) ?? remember(paints, filled, (b) => paintJar(b, deep, light)),
    ...more,
  })
}
const paints = new Map()
const remember = (map, key, value) => (map.set(key, value), value)

function paintJar({ d }, deep, light) {
  d(ink, 0, 4, 12, 10)
  d(ink, 1, 3, 10, 1)
  d('#65818b', 1, 4, 10, 9)
  d(deep, 2, 7, 8, 6)
  d(light, 2, 7, 8)
  d(light, 3, 9, 1, 3)
  d('#e6bb87', 5, 9, 4, 3)
  d('#8b534d', 6, 10, 2)
  d('#dff7ee', 2, 5, 1, 3)
  d('#a5d8d8', 9, 5)
  d(ink, 1, 0, 10, 4)
  d('#8b534d', 2, 1, 8, 2)
  d(peach, 2, 1, 7)
}
