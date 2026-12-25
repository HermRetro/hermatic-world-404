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
import { flick, level, punch, sharpener, stapler, sticky, tape, top } from './parts/tools.js'
import { labels } from './texts.js'

// What lies about here, what lives between it, and what each of them does when somebody touches it. None of it is
// needed for anything.
const { shop, water, moons, corridor, angry, ladders, weather, horse, ending, snake, tomorrow } = papers
const [string, other, sandwich, last] = labels.drawers

export const life = [
  // The Curl: what was not good enough. The large ones throw her. One has its words in the drawing already.
  at(3, 52, crumple({ sheet: shop, r: 7, range: 24, seed: 1 })),
  at(14, 55, crumple({ sheet: water, r: 8, range: 14, seed: 2 })),
  at(16, 55, crumple({ sheet: moons, r: 14, range: 10, seed: 3 })),
  at(18, 55, crumple({ sheet: corridor, r: 7, range: 12, seed: 4 })),
  at(20, 55, crumple({ sheet: { ...angry, text: 'no' }, r: 16, range: 8, seed: 5 })),
  at(22, 55, crumple({ sheet: ladders, r: 8, range: 14, seed: 6 })),
  at(24, 55, crumple({ sheet: weather, r: 7, range: 14, seed: 7 })),
  at(26, 55, crumple({ sheet: horse, r: 9, range: 10, seed: 8 })),
  at(29, 53, crumple({ sheet: ending, r: 7, range: 16, seed: 9 })),
  at(31, 53, crumple({ sheet: snake, r: 8, range: 10, seed: 10 })),
  at(38, 53, crumple({ sheet: tomorrow, r: 6, range: 20, seed: 11 })),
  at(5, 52, sticky()),
  at(36, 53, crane({ tone: 'blue', spots: [-6, 2] })),

  // The Margin.
  at(10, 33, sharpener()),
  at(14, 33, flick({ way: 1 })),
  at(34, 30, pinwheel({})),
  at(38, 30, fishes({ many: 5, range: 80 })),
  at(40, 30, crane({ spots: [-14, -7] })),

  // The great sheet, on its upper side.
  at(31, 8, crane({ spots: [12, 20] })),
  at(44, 8, dolls({ many: 5, id: 'dolls-high' })),

  // First Things. Nothing here is louder than a sleeve.
  at(75, 34, shape({ look: 'round' })),
  at(78, 34, shape({ look: 'square' })),
  at(81, 34, shape({ look: 'roof' })),
  at(90, 34, shape({ look: 'star' })),
  at(64, 33, crane({ tone: 'rose', spots: [12, 17] })),
  at(80, 35, fishes({ many: 3, range: 60 })),

  // The Ink Room.
  at(67, 53, drawer({ holds: 0, text: string, dy: -18 })),
  at(67, 53, drawer({ holds: 1, text: other })),
  at(72, 53, drawer({ holds: 2, text: sandwich, dx: 4 })),
  at(74, 53, drawer({ holds: 3, text: last, dx: 10 })),
  at(65, 47, stapler()),
  at(71, 50, tape({ way: 1 })),
  at(74, 50, level()),

  // The Nest.
  at(84, 5, crane({ tone: 'blue', spots: [-12, 4] })),
  at(88, 5, flick({ way: 1, long: 26 })),

  // The floor of the Hall: whoever worked here has only gone for a moment.
  at(91, 35, punch()),
  at(94, 35, top()),
  at(117, 35, dolls({ many: 4, id: 'dolls' })),
  at(126, 35, popup({ first: 0 })),
  at(131, 35, stapler()),
  at(133, 35, crane({ spots: [-24, 6] })),
  at(140, 35, tape({ way: -1 })),

  // Dog Room and Rounds.
  at(111, 52, sticky()),
  at(91, 53, fishes({ many: 3, range: 50 })),
  at(118, 53, punch()),
  at(122, 53, top()),
  at(131, 53, crane({ tone: 'rose', spots: [-12, -5] })),

  // The Street. Everybody is at home, only that home is as thick as a sheet of paper.
  at(147, 35, pinwheel({})),
  at(170, 35, knocker()),
  at(176, 35, knocker({ dx: 14 })),
  at(187, 33, knocker()),
  at(191, 33, fishes({ many: 3, range: 60 })),

  // The Cellar.
  at(166, 47, blot()),
  at(174, 47, blot({ range: 60 })),
  at(162, 47, bulb({ high: 112 })),
  at(164, 47, sticky()),
  at(177, 41, flick({ way: 1, long: 26 })),

  // The Last Line.
  at(200, 33, sharpener()),
  at(203, 33, crane({ spots: [8, 16] })),
  at(231, 37, sag({})),
]
