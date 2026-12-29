import { camps, ledges, left, right, shafts } from '../atlas.js'
import { places } from '../../lands/road/blocks/places.js'
import { entrances } from '../../interiors/places.js'
import { jetty } from '../../frontier/routes.js'
import { sites } from '../districts/play.js'

// Mark only public approaches. A gap in the trees would give a hidden door away.
// The same strip guides both the painted hills and the moving foreground.
const clear = new Uint8Array(right - left + 1)
function leave(x, radius) {
  clear.fill(1, Math.max(0, x - radius - left), x + radius - left + 1)
}
for (const gate of entrances) if (!gate.trail) leave(gate.outside, 58)
for (const p of ledges) {
  if (p.trail) continue
  if (p.bell) leave(p.x, p.bell === 1 ? 91 : 50)
  if (p.door !== null) leave(p.x, 68)
}
// A cut, a lifting hook and a pair of handles need clear ground on both
// sides. Keep it clear after opening the way as well.
for (const p of Object.values(places)) leave((p.left + p.right) / 2, (p.right - p.left) / 2 + 36)
for (const [x, radius] of [
  [-2170, 40], // nest
  [-2085, 54], // table cut from the tree
  [-1375, 100], // owl, glade and goat's tether
  [-1000, 50], // the mole cart
  [-488, 44], // jay and the old snag
  [4056, 61], // crystal cords and the singing wall
  [8356, 83], // sledge, chock, ballast and pulley
]) leave(x, radius)
for (const shaft of shafts) leave(shaft.x, shaft.kind === 'lift' ? 49 : 33)
for (const site of sites) if (!site.trail) leave(site.x, 28)
for (const camp of camps) leave(camp.fire.x, 32)
leave(jetty, 30)

export const approach = (x) => !!clear[Math.round(x) - left]
