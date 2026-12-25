import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { plot } from './pictures.js'
import { load } from './load.js'
import { wood } from './crate.js'

export const tones = {
  K: ink,
  P: peach,
  C: cream,
  E: red,
  F: '#cf6a5d',
  R: rose,
  T: '#2f6f7d',
  L: '#4d9a9d',
  W: wood.deep,
  M: wood.mid,
  D: plum,
  V: violet,
  Y: '#e8a95e',
  S: '#e89a7a',
}
export const drawn = (rows, mirrored = false) => {
  return (b) => plot(b, rows, tones, 0, 0, mirrored)
}

const gnomeRows = [
  '....KK......',
  '...KPEK.....',
  '...KFEEK....',
  '...KFEEEK...',
  '..KFFEEEK...',
  '..KFEEEEEK..',
  '.KPFFEEEEEK.',
  '.KKKKKKKKKK.',
  '..KSSSSSSK..',
  '..KKSKSSSK..',
  '.KYYSSSRRCK.',
  '.KCCRRRCCCK.',
  '.KCCCCCCCCK.',
  '.KCCCCCCCTK.',
  '.KLCCCCCTTK.',
  '.KLLCCCTTTK.',
  '.KKKKPKKKKK.',
  '.KLLTTTTTTK.',
  '.KMMMKKMMWK.',
  '.KKKKKKKKKK.',
]
const gnomes = [drawn(gnomeRows), drawn(gnomeRows, true)]

/** A garden gnome. It never moves while she looks, but it always ends up looking at her. */
export const gnome = (more = {}) =>
  load({
    name: 'gnome',
    w: 12,
    h: 20,
    paint: gnomes,
    step(it, w) {
      const h = w.hero
      const watched = (it.x - h.x) * h.dir > 0
      if (w.carried !== it && !watched) it.pose = h.x < it.x ? 0 : 1
    },
    ...more,
  })
