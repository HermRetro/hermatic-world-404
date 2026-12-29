import { at } from '../../kit/place.js'
import { belt } from '../../kit/parts/currents/belt.js'
import { bucket } from '../../kit/parts/rides/bucket.js'
import { lever } from '../../kit/parts/switches/lever.js'
import { earthworks } from '../parts/earthworks.js'

// Puzzle 3. The belt runs the right way for the moles and the wrong way for her. Turned round, it drops its
// earth into the upper tub, and the lower one goes up with her and the foreman and his lunch.
export const works = [
  at(135, 35, bucket({ id: 'lunch', to: [0, -8], when: 'earth', concealed: true })),
  at(144, 27, belt({ id: 'round', wide: 11, speed: 45, reverse: 'round', style: 'wood' })),
  at(141, 35, lever({ sets: 'round', style: 'wood' })),
  at(145, 27, earthworks({ id: 'earthworks', runs: ['lunch', 'round', 'foreman'], sets: 'earth' })),
]
