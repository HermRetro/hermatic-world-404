import { bells } from './atlas.js'

// The long cord at the mill crosses the line between two pieces of road.
// Both the clapper and the handle ring it, even on the first visit.
export const bellAt = (x, trail) => bells.find((p) => {
  if (p.trail !== trail) return false
  const dx = x - p.x
  return p.bell === 1 ? dx >= -80 && dx <= 32 : dx >= -32 && dx <= 41
})

export const bellRope = ({ bell, x, y }, hand) => {
  if (bell !== 1) return { x: x + 26, y: y - 38 }
  return hand < x - 46 ? { x: x - 66, y: y - 12 } : { x: x - 27, y: y - 9 }
}
