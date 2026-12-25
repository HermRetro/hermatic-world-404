import { camps, left, right, shafts } from '../atlas.js'
import { entrances } from '../../interiors/places.js'
import { jetty } from '../../frontier/routes.js'
import { sites } from '../districts/play.js'

// Mark only public approaches. A gap in the trees would give a hidden door away.
// The same strip guides both the painted hills and the moving foreground.
const clear = new Uint8Array(right - left + 1)
function leave(x, radius) {
  clear.fill(1, Math.max(0, x - radius - left), x + radius - left + 1)
}
for (const gate of entrances) if (!gate.trail) leave(gate.outside, 48)
for (const shaft of shafts) leave(shaft.x, shaft.kind === 'lift' ? 49 : 33)
for (const site of sites) if (!site.trail) leave(site.x, 28)
for (const camp of camps) leave(camp.fire.x, 32)
leave(jetty, 30)

export const approach = (x) => !!clear[Math.round(x) - left]
