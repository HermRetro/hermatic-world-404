import { sites } from './north-sites.js'
import { fence, garland } from './north/buildings.js'
import { raceOffice, seal, loft, spring, glasshouse, tea, fold, wheel } from './north/village.js'
import { windsock, depot, motor, freight, bell, cable } from './north/tram.js'
import { sand, kiln, scope, orrery, portico } from './north/stars.js'

const artists = {
  'north-race': raceOffice,
  'north-press': seal,
  'north-loft': loft,
  'north-pump': spring,
  'north-saffron': glasshouse,
  'north-tea': tea,
  'north-fleece': fold,
  'north-yarn': wheel,
  'north-sock': windsock,
  'north-ticket': depot,
  'north-motor': motor,
  'north-tram': bell,
  'north-sand': sand,
  'north-glass': kiln,
  'north-scope': scope,
  'north-orbit': orrery,
}
const stop = sites.find((s) => s.id === 'north-tram').x
const motorX = sites.find((s) => s.id === 'north-motor').x
const places = [
  { x: 8250, r: 40, draw: freight },
  ...sites.map(({ x, id }) => ({ x, r: 90, draw: artists[id] })),
  { x: 9539, r: 122, draw: portico },
]
const fences = [
  [6254, 6314],
  [6699, 6759],
  [7040, 7080],
  [7139, 7179],
  [7340, 7440],
  [7676, 7716],
  [7784, 7844],
  [8556, 8616],
  [8692, 8732],
  [8803, 8843],
  [9090, 9150],
  [9252, 9312],
]

export function paint(b, f) {
  if (f.layer === 'land') {
    for (const [a, z] of fences) if (a <= f.right + 4 && z >= f.left - 4) fence(b, f, a, z)
  }
  garland(b, f, 6284, 30, false)
  garland(b, f, 7814, 30, false)
  garland(b, f, 8586, 30, true)
  garland(b, f, 9201, 51, true)
  cable(b, f, motorX, stop)
  for (const { x, r, draw } of places) {
    if (x + r < f.left || x - r > f.right) continue
    const y = f.ground(x)
    if (y + 52 >= f.top && y - 236 <= f.bottom) draw(b, f, x, y)
  }
}
