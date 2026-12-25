import { at } from '../../kit/place.js'
import { belt } from '../../kit/parts/currents/belt.js'
import { person } from '../../kit/parts/people.js'
import { bucket } from '../../kit/parts/rides/bucket.js'
import { lever } from '../../kit/parts/switches/lever.js'
import { earthworks } from '../parts/earthworks.js'
import { people } from '../texts.js'

// Puzzle 3. The belt runs the right way for the moles and the wrong way for her. Turned round, it drops its
// earth into the upper tub, and the lower one goes up with her and the foreman and his lunch.
const { foreman } = people
const inside = (w) => w.hero.ground?.name === 'lunch' || w.hero.ride?.ride?.name === 'lunch'
const goes = (w, it) => it.land.things.find((one) => one.name === 'lunch')?.trip != null

const says = [
  { say: foreman.rise, hail: true, once: true, when: 'earth', test: goes },
  { say: foreman.bucket, hail: true, once: true, when: '!earth', test: inside },
  { say: foreman.first, first: true },
  { say: foreman.stone, carrying: 'stone' },
  { say: foreman.hatch, when: 'hatch', once: true },
  { say: foreman.giant, when: 'giant', once: true },
  { say: foreman.bath, when: 'waterworks/main', once: true },
  { say: foreman.return, first: false },
  { say: foreman.night, hour: [22, 6] },
  ...foreman.later,
]

export const works = [
  at(135, 35, bucket({ id: 'lunch', to: [0, -8], when: 'earth' })),
  at(135, 35, person({ id: 'foreman', look: 'foreman', dy: -5, dx: -5, free: true, says })),
  at(144, 27, belt({ id: 'round', wide: 11, speed: 45, back: 'round', style: 'wood' })),
  at(141, 35, lever({ sets: 'round', style: 'wood' })),
  at(145, 27, earthworks({ id: 'earthworks', runs: ['lunch', 'round', 'foreman'], sets: 'earth' })),
]
