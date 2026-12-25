import { at } from '../../kit/place.js'
import { oldLamps } from '../parts/oldlamps.js'

// Puzzle 10. The five lights that burn far below in the empty sky stand exactly under five lamps of the old road.
// Whoever lets go of the handheld there falls straight, as everything does, and lands beside a lamp.
export const thirdLamp = [
  at(152, 33, oldLamps({ from: 108, to: 196, bright: [176, 180, 184, 188, 192] })),
]
