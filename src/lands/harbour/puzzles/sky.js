import { at } from '../../kit/place.js'
import { skyFrame, wholeSky } from '../parts/frames.js'
import { weathers } from '../parts/flags/grammar.js'

// Puzzle 15, the sky's mast: whatever weather she brings from elsewhere can be said here, and then it is so everywhere.
export const skysMast = [
  weathers.map((sky, n) => at(211 + n, 11, skyFrame(sky))),
  at(218, 11, wholeSky({ id: 'sky', sets: 'weather', by: ['crown'] })),
].flat(2)
