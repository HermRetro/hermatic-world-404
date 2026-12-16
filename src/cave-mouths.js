import { lakeOrigin } from './atlas.js'

// The original lake sketch is in local pixels. Weather and the other hillsides
// use world pixels, including the approaches on either side of the cave biome.
export const lakeWest = 1003,
  lakeEast = 1860,
  crystalWest = 3790,
  crystalEast = 6200

export function sheltered(left, right = left) {
  return (
    (right >= lakeOrigin + lakeWest && left < lakeOrigin + lakeEast) ||
    (right >= crystalWest && left < crystalEast)
  )
}
