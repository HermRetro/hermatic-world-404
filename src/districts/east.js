import { terraces } from './east/terraces.js'
import { sites } from './east-sites.js'
import { hearth, ruins } from './east/ruins.js'
import { caverns } from './east/caverns.js'
import { pass } from './east/pass.js'

// Keep the painters attached to their interaction coordinates. Allow for
// overhangs and actors crossing a page boundary, including the goat pen.
const painters = { ...ruins, ...caverns, ...pass }
const reach = { 'east-call': 115, 'east-break': 196, 'east-berries': 84, 'east-sluice': 160 }
const scenes = [
  { x: 2666, r: 26, draw: hearth },
  ...sites.map(({ id, x }) => ({
    x,
    r: reach[id] ?? 68,
    draw: painters[id],
  })),
]
export function paint(b, f) {
  terraces(b, f)
  for (const { x, r, draw } of scenes) {
    if (x + r < f.left || x - r >= f.right) continue
    const y = f.ground(x)
    if (y + 48 < f.top || y - 215 > f.bottom) continue
    draw(b, f, x, y)
  }
}
