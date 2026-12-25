import { curtain, crystals } from './curtain.js'
import { rocks } from './rocks.js'
import { thread } from './thread.js'
import { toll, tollSign } from './toll.js'

// The eight places where the road is shut, each with what opens it and the thread that leads round it.
export const blocks = [
  ['rocks', 'toll', 'curtain'].map(thread),
  rocks,
  [toll, tollSign],
  [curtain, crystals],
]
