import { at } from '../kit/place.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { bell } from './parts/bell.js'
import { cage } from './parts/cage.js'

// So far only fires and lamps, enough to see every room by.
const lamps = [
  // Damp Door and the pipe, Boiler Room.
  [16, 12], [31, 12], [38, 32], [4, 33], [26, 25],
  // Baths and Half Room.
  [43, 9], [75, 9], [66, 7], [78, 14],
  // Landing, Half Floor, Table, Rain Room.
  [84, 12], [112, 12], [85, 20], [124, 10], [152, 10], [166, 11], [182, 10], [194, 10],
  // Changing Rooms, Nave, East Gate, Cubby.
  [46, 32], [58, 32], [78, 33], [85, 33], [156, 33], [170, 32], [192, 33], [163, 41],
  // Pump House, Well, Crypt, Lost Property, Laundry.
  [166, 49], [182, 51], [194, 53], [194, 63], [174, 62], [94, 69], [106, 69], [114, 70], [57, 68], [77, 71],
  [28, 67], [9, 67],
] // prettier-ignore

export const furniture = [
  at(150, 73, bell({ id: 'bell-shell' })),
  at(94, 15, campfire({ n: 1 })),
  at(180, 35, campfire({ n: 2 })),
  at(66, 73, campfire({ n: 3 })),
  ...lamps.map(([col, row]) => at(col, row, cage())),
]
