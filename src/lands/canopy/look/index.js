import { boards, rail } from './boards.js'
import { cones, edges, foot, hanging, seams, sward, twigs } from './growth.js'
import { materials } from './ground.js'
import { town } from './houses.js'
import { foliage, ruffle } from './leaves.js'
import { behindBoards, inFront } from './limbs.js'
import { stovepipe } from './stovepipe.js'
import { orchard, stories } from './stories.js'
import { walls } from './walls.js'

export const look = {
  materials,
  // The evening behind the trees does not end at the first of them.
  beyond: { right: 640 },
  back: walls,
  passes: [
    ...behindBoards,
    stories,
    foot,
    foliage,
    town,
    seams,
    cones,
    twigs,
    ruffle,
    hanging,
    edges,
    ...inFront,
    orchard,
    stovepipe,
    rail,
    boards,
    sward,
  ],
}
