import { boards, rail } from './boards.js'
import { cones, edges, foot, hanging, seams, sward, twigs } from './growth.js'
import { materials } from './ground.js'
import { town } from './houses.js'
import { foliage, ruffle } from './leaves.js'
import { behindBoards, inFront } from './limbs.js'
import { walls } from './walls.js'

export const look = {
  materials,
  back: walls,
  passes: [
    ...behindBoards,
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
    rail,
    boards,
    sward,
  ],
}
