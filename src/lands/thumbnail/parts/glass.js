// Poured glass has nothing to hold on to. In the dark it is a stair, and stairs hold.
const glass = 2
const slippery = { grip: 0, slide: 250 }
// Both slopes rise to the right. Whoever jumps off the glass goes on down.
const down = -170

/** How the ground holds whoever stands there, for `grip` of the land. */
export const gripOf = (x, y, w) =>
  w.plane.stuffAt(x, y) === glass && w.plane.pageAt(x, y) === 'now' ? slippery : null

/** Without this she would hop up the glass, turning round in the air. */
export function skid(land, w) {
  const h = w.hero
  if (h.sliding) land.state.skids = true
  else if (h.ground || h.hold || h.ride || h.swimming) land.state.skids = false
  if (land.state.skids && !h.ground) h.vx = Math.min(h.vx, down)
}
