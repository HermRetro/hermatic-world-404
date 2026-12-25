import { underside } from '../regions/lantern-hollow.js'

// The rock around the side trails that run below the road. The caves are
// painted from these lines, and she bumps her head against the same ones.
const S = Math.sin,
  R = Math.round

export function ceiling({ floor, left, right, route }, x) {
  const edge = Math.max(0, 50 - Math.min(x - left, right - x))
  const y = floor(x) - R(165 + 13 * S(x * 0.036) + 6 * S(x * 0.11) - edge * 1.6)
  if (route[0].key !== 'sunken-wharf:0') return y
  // The rock under the Mistway presses down on the west end of the wharf.
  return Math.max(y, R(underside(x) + 33 + 6 * S(x * 0.07) + 2 * S(x * 0.19)))
}

/** How far the cut rock at one end (-1 or 1) reaches into the cave at a height, `y` being its floor there. */
export function cutRock(side, y, v) {
  const ledge = R(2 * S(v * 0.15) + 2 * S(v * 0.38 + side))
  return Math.max(4, Math.min(65, 8 + Math.floor(Math.abs(v - y) / 13) * 3 + ledge))
}
