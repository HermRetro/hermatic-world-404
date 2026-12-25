import { at } from '../../kit/place.js'
import { station } from '../parts/flags/station.js'

// The masts, each with its line and its crew. Below the clouds' upper edge the wind comes from the east, above it
// from the west, and the flags stand in it.
const masts = [
  at(24, 32, station('west', { way: -1, top: 124, line: { bare: true }, crew: null, relay: null })),
  at(
    66,
    36,
    station('row', { way: -1, crew: { seats: [21, 33, 45, 91], toyX: 71 }, relay: { crate: 71 } }),
  ),
  at(91, 55, station('lee', { line: { pinned: 11, top: 58 }, relay: null })),
  at(106, 17, station('ada', { line: { says: ['kettle', 'come'] } })),
  at(153, 21, station('bram', { line: { says: ['kettle', 'come'] } })),
  at(170, 39, station('hall', { way: -1, top: 108, line: { gap: 23, calm: '!loading' } })),
  at(218, 11, station('crown', { arm: 44, crew: { seats: [32] } })),
  at(226, 33, station('field', { way: -1, arm: 44 })),
  at(236, 51, station('dock', { way: -1, top: 92, line: { gap: 21 } })),
]

/** Puzzles 1 to 8. */
export const puzzles1 = [masts].flat(3)
