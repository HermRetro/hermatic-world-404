import { at } from '../kit/place.js'
import { papers } from './papers.js'
import { blot } from './parts/blots.js'
import { bulb } from './parts/bulb.js'
import { crane } from './parts/crane.js'
import { crumple } from './parts/crumple.js'
import { dolls } from './parts/dolls.js'
import { drawer } from './parts/drawers.js'
import { fishes } from './parts/fishes.js'
import { knocker } from './parts/knocker.js'
import { pinwheel } from './parts/pinwheel.js'
import { popup } from './parts/popup.js'
import { sag } from './parts/sag.js'
import { shape } from './parts/shapes.js'
import { level, punch, sharpener, stapler, sticky, tape } from './parts/tools.js'
import { labels } from './texts.js'

// What lies about here, what lives between it, and what each of them does when somebody touches it. None of it is
// needed for anything.
const { shop, water, moons, corridor, angry, ladders, weather, horse, ending, snake, tomorrow } = papers
const [string, other, sandwich, last] = labels.drawers

export const life = [
  // A few sheets are screwed up together. A second look opens the next one.
  // The two large balls are still landings. Leave the throw below the rope clear.
  at(16, 55, crumple({ sheet: moons, inside: [water, shop], r: 14, seed: 3 })),
  at(20, 55, crumple({ sheet: { ...angry, text: 'no' }, inside: [corridor], r: 16, dx: -6, seed: 5 })),
  at(26, 55, crumple({ sheet: horse, inside: [weather, ladders], r: 8, range: 6, seed: 8 })),
  at(30, 53, crumple({ sheet: ending, inside: [snake], r: 7, range: 12, seed: 9 })),
  at(38, 53, crumple({ sheet: tomorrow, r: 6, range: 8, seed: 11 })),
  at(5, 52, sticky()),
  at(36, 53, crane({ tone: 'blue', spots: [-6, 2] })),

  // The Margin.
  at(10, 33, sharpener()),
  at(34, 30, pinwheel({})),
  at(38, 30, fishes({ many: 5, range: 80 })),
  at(40, 30, crane({ spots: [-14, -7] })),

  // The great sheet, on its upper side.
  at(31, 8, crane({ spots: [12, 20] })),
  at(47, 8, dolls({ many: 2, id: 'dolls-high' })),

  // First Things. Nothing here is louder than a sleeve.
  at(78, 35, shape({ look: 'square' })),
  at(82, 35, shape({ look: 'roof' })),
  at(89, 34, shape({ look: 'star' })),
  at(64, 33, crane({ tone: 'rose', spots: [12, 17] })),
  at(80, 35, fishes({ many: 3, range: 60 })),

  // The Ink Room.
  at(67, 53, drawer({ holds: 0, text: string, dy: -18, grip: -12 })),
  at(67, 53, drawer({ holds: 1, text: other, grip: 11 })),
  at(72, 53, drawer({ holds: 2, text: sandwich, dx: 4, reach: 6 })),
  at(75, 53, drawer({ holds: 3, text: last, dx: 4, reach: 6 })),
  at(65, 47, stapler()),
  at(71, 50, tape({ way: 1 })),
  at(74, 50, level()),

  // The floor of the Hall: whoever worked here has only gone for a moment.
  at(93, 34, punch()),
  at(115, 35, dolls({ many: 3, id: 'dolls', dx: 6 })),
  at(126, 35, popup({ first: 0 })),
  at(133, 35, crane({ spots: [-24, 6] })),
  at(140, 35, tape({ way: -1 })),

  // Dog Room and Rounds.
  at(111, 52, sticky()),
  at(91, 53, fishes({ many: 3, range: 50 })),
  at(118, 53, punch()),
  at(131, 53, crane({ tone: 'rose', spots: [-12, -5] })),

  // The Street. Everybody is at home, only that home is as thick as a sheet of paper.
  at(143, 35, pinwheel({})),
  at(176, 35, knocker({ dx: 14 })),
  at(187, 33, knocker({ dx: -7 })),
  at(191, 33, fishes({ many: 3, range: 60 })),

  // The Cellar.
  at(166, 47, blot()),
  at(174, 47, blot({ range: 60 })),
  at(162, 47, bulb({ high: 112 })),
  at(164, 47, sticky()),

  // The Last Line.
  at(200, 33, sharpener()),
  at(231, 37, sag({})),
]
