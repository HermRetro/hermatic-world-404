import { cattailBeds } from './furniture/cattails.js'
import { attic } from './furniture/attic.js'
import { cellar } from './furniture/cellar.js'
import { fairground } from './furniture/fairground.js'
import { ghosts } from './furniture/ghosts.js'
import { hill } from './furniture/hill.js'
import { mill } from './furniture/mill.js'
import { mirrors } from './furniture/mirrors.js'
import { pier } from './furniture/pier.js'
import { sleepers } from './furniture/sleepers.js'
import { trunk } from './furniture/trunk.js'
import { yard } from './furniture/yard.js'

/** All that stands, hangs and leans in the marsh since people live there who are not quite people. */
export const furniture = [
  hill,
  pier,
  yard,
  mill,
  trunk,
  cattailBeds,
  fairground,
  cellar,
  sleepers,
  ghosts,
  mirrors,
  attic,
].flat(3)
