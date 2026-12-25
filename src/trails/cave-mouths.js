import { lakeOrigin, ramp } from './atlas.js'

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

export const springs = [
  [1356, 24, 154],
  [1391, 8, 157],
  [1488, 12, 178],
]

export function crystalDepth(x) {
  return ramp(x, crystalWest, 4380) * (1 - ramp(x, 5680, crystalEast))
}

export function crystalRoof(x, y, depth = crystalDepth(x)) {
  return y - Math.round(84 + depth * 142 + 16 * Math.sin(x * 0.024) + 5 * Math.sin(x * 0.13))
}

export function spike(x) {
  return 10 + Math.round(26 * Math.abs(Math.sin(x * 3.91)))
}
