import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { sun } from './parts/sun.js'
import { arches, window } from './parts/timbers.js'

// The simplest light: a head-lamp yellow where somebody comes by, crystal light where nobody does.
const yellow = 0xffcc87
const [violet, cyan, rose] = [0x8f62b8, 0x4fb8c9, 0xe8a2c8]
const hung = (cord = 20, radius = 60) => lamp({ look: 'lantern', color: yellow, radius, cord })
const ore = (color, radius = 60) => lamp({ look: 'crystal', color, radius })

const fires = [
  at(10, 15, campfire({ n: 1 })),
  at(136, 35, campfire({ n: 2 })),
  at(122, 67, campfire({ n: 3 })),
]

const lamps = [
  // The Lamp Room
  at(44, 10, hung(12)),
  at(56, 5, hung(40, 70)),
  at(77, 7, hung(14)),
  // The Whistling Shaft and the Night Watch
  at(100, 4, hung(40, 70)),
  at(150, 7, hung(14, 70)),
  // The Points
  at(143, 25, hung(60, 70)),
  at(121, 32, hung(4, 50)),
]

const grown = [
  at(24, 34, ore(cyan)),
  at(2, 35, ore(violet, 50)),
  at(47, 37, ore(rose, 50)),
  at(58, 55, ore(violet)),
  at(82, 55, ore(cyan, 50)),
  at(35, 55, ore(violet)),
  at(14, 55, ore(rose, 50)),
  at(20, 64, lamp({ look: 'moss', radius: 60 })),
  at(32, 65, lamp({ look: 'moss', radius: 60 })),
  at(122, 45, ore(violet)),
  at(134, 73, ore(violet)),
  // The Long Quiet, above and below, and the bed
  at(41, 67, ore(violet, 70)),
  at(67, 67, ore(violet, 80)),
  at(94, 67, ore(rose, 70)),
  at(116, 67, ore(violet, 70)),
  at(6, 73, ore(rose, 70)),
  at(32, 73, ore(violet, 70)),
  at(56, 73, ore(cyan, 70)),
  at(81, 73, ore(violet, 70)),
  at(107, 73, ore(cyan, 70)),
]

const pieces = [
  at(61, 13, arches({ id: 'arches', dx: 8 })),
  at(155, 11, window({ id: 'window', dy: 8, free: true })),
  at(70, 26, sun({ id: 'sun', long: 8 })),
]

export const furniture = [fires, lamps, grown, pieces]
