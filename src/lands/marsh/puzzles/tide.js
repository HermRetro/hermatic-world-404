import { at } from '../../kit/place.js'
import { fairLights, stove, yardLantern } from '../parts/fairlights.js'
import { lampPost } from '../parts/lampposts.js'
import { mound } from '../parts/mound.js'
import { audience, ebb, stand } from '../parts/tide.js'
import { lowTide } from './frogs.js'

// Puzzle 12. Seven lamps from the hill homeward are a song, if one looks at them in the water. Sung in Frog
// Hall it sends the lake away for three minutes: the only way to carry a flame to the stove at its bottom.
/** @type {[number, string, string?][]} */
const lamps = [
  [20, 'middle'],
  [25, 'low'],
  [30, 'high', 'false'],
  [35, 'high'],
  [40, 'high'],
  [45, 'low', 'dark'],
  [50, 'middle'],
  [55, 'low'],
]
let voice=0
const posts = lamps.map(([col, height, nature]) => {
  const place=nature==='false' ? null : voice++
  return at(col,27,lampPost({height,nature,place}))
})

export const tide = [
  posts,
  ebb,
  at(310, 29, audience({ song: lowTide, heads: [-118, 66, -28, 118, -66] })),
  at(320, 27, stand({ song: lowTide })),
  at(246, 24, yardLantern),
  mound({ col: 207, at: 57 }),
  at(219, 53, stove),
  fairLights({ col: 219, at: 54 }),
]
