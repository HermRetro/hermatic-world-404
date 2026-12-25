import { aqueduct, lake, redwood, windmill } from './great-west.js'
import { dome, grotto, ice, moon } from './great-east.js'

/**
 * The eight great pieces by the land they lie in. Each is eighty by eighty and cut out of a landmark
 * where the old road's own art shows it: the same courses, arches and tones.
 */
export const great = {
  overflow: lake,
  samehill: redwood,
  thumbnail: windmill,
  seam: aqueduct,
  underside: grotto,
  still: ice,
  unfinished: dome,
  deadair: moon,
}
