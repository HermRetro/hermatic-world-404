import { landNamed, landsNear } from '../../src/lands/places.js'

// Match the game's loading radius. Keep a single stable neighborhood for all
// pictures in a land, including a narrow strip at its border. Free cameras
// beyond the land use the actual point. Only the current neighborhood lives.
export function neighborhood({ group, x, y }) {
  const land = landNamed(group)
  if (land && x >= land.left && x < land.right && y >= land.top && y < land.bottom) {
    const { left, right, top, bottom } = land
    return landsNear(
      (left + right) / 2,
      (top + bottom) / 2,
      (right - left) / 2 + 1500,
      (bottom - top) / 2 + 1000,
    )
  }
  return landsNear(x, y, 1500, 1000)
}

// A source edit cannot affect a camera that never raises that land.
// Interiors, voyages and walking districts have independent painters.
export function needsLand(frame, group) {
  if (frame.walk || frame.floor || frame.zone) return false
  return neighborhood(frame).some(({ id }) => id === group)
}
