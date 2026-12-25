import { curtain, crystals } from './curtain.js'
import { rocks } from './rocks.js'
import { brambles } from './brambles.js'
import { pasture } from './goat.js'
import { ice } from './ice.js'
import { handles, sequoia } from './sequoia.js'
import { sledge } from './sledge.js'
import { basket, snow, soot } from './snow.js'
import { lamp, thorns } from './thorns.js'
import { below, thread } from './thread.js'
import { toll, tollSign } from './toll.js'

// The eight places where the road is shut, each with what opens it and the thread that leads round it.
export const blocks = [
  ['rocks', 'toll', 'curtain', 'thorns', 'snow', 'ice', 'brambles', 'sequoia'].map(thread),
  below,
  rocks,
  [toll, tollSign],
  [curtain, crystals],
  [thorns, lamp],
  [snow, basket, soot],
  [ice, sledge],
  [brambles, pasture],
  [sequoia, handles],
]
