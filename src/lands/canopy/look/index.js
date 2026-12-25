import { boards, rail } from './boards.js'
import { breeze } from './breeze.js'
import { cones, edges, foot, hanging, seams, sward, twigs } from './growth.js'
import { giantCones, inkcaps } from './cones.js'
import { materials } from './ground.js'
import { town } from './houses.js'
import { foliage, ruffle } from './leaves.js'
import { behindBoards, inFront } from './limbs.js'
import { stovepipe } from './stovepipe.js'
import { orchard, stories } from './stories.js'
import { larder, lost, swallowed } from './swallowed.js'
import { walls } from './walls.js'

export const look = {
  materials,
  // The evening behind the trees does not end at the first of them.
  beyond: { right: 640 },
  back: walls,
  life: breeze,
  passes: [
    ...behindBoards,
    stories,
    swallowed,
    larder,
    giantCones,
    foot,
    foliage,
    town,
    seams,
    cones,
    lost,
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
    inkcaps,
  ],
}
