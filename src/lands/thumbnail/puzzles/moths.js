import { at } from '../../kit/place.js'
import { moths } from '../parts/moths.js'
import { passed } from '../parts/crossing.js'

// Puzzle 6: the lamp with a coat. It burns, and forty moths wear its light. Nothing drives them away, but they
// like any lantern better that is carried past, and a lamp that is out not at all.
export const coat = [
  // They belong into the square of their lamp.
  at(105, 41, moths),
  at(107, 45, passed({ id: 'shaft', gap: [107, 42, 108, 48], upright: true })),
]
