import { load } from './load.js'
import { drawn } from './gnome.js'

const chairRows = [
  '.KKK..........',
  '.KPRK.........',
  '.KRKKKK.......',
  '.KRKYYK.......',
  '.KRKRRK.......',
  '.KRKKKK.......',
  '.KRKYYK.......',
  '.KRKRRK.......',
  '.KPKKKKKKKKKK.',
  'KKPPPPPPPPPPPK',
  'KRRRRRRRRRRRMK',
  'KKKKKKKKKKKKKK',
  '.KRK......KRK.',
  '.KRK......KRK.',
  '.KRKKKKKKKKMK.',
  '.KRRRMMMMMMMK.',
  '.KRKKKKKKKKMK.',
  '.KRK......KMK.',
  '.KMK......KMK.',
  '.KKK......KKK.',
]
const chairs = [drawn(chairRows), drawn(chairRows, true)]

/** A kitchen chair. She can jump up onto its seat. `left: true` turns its back to the right. */
export const chair = ({ left = false, ...more } = {}) =>
  load({
    name: 'chair',
    w: 14,
    h: 20,
    seat: 11,
    floats: true,
    paint: chairs,
    start: (it) => (it.pose = left ? 1 : 0),
    ...more,
  })
