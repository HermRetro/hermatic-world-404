import { load } from './load.js'
import { drawn } from './gnome.js'

const loafRows = [
  '....KKKKKKKK....',
  '..KKPPPCPPPPKK..',
  '.KPPYPPPYPPPYPK.',
  'KPPYPPPYPPPYPPRK',
  'KYPPPYPPPYPPPYRK',
  'KRYYYYYYYYYYYRMK',
  'KMRRRRRRRRRRRMMK',
  '.KWMMMMMMMMMMWK.',
  '..KKKKKKKKKKKK..',
]
const loafPicture = drawn(loafRows)

/** A loaf of bread. Light, floats, and somebody somewhere is hungry. */
export const loaf = (more = {}) =>
  load({ name: 'loaf', w: 16, h: 9, weight: 0.5, floats: true, paint: loafPicture, ...more })
