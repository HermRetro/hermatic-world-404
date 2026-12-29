import { linksIn } from './mechanisms.js'
import { handles } from '../nature/trials.js'
import { sanctuaries, nearbySecret } from '../nature/secrets.js'
import { byKey, cabinX, floorAt, summit } from '../trails/atlas.js'

// Decks use local coordinates. Only the doors need to know where the trail is.
// The lower floors also open onto the caves that run beneath the same building.
const deck = (id, name, level, left, right) => ({ id, name, y: level * 144, left, right })
const door = (outside, floor, x, needs = '', site = null) => ({
  outside,
  trail: site?.trail ?? '',
  altitude: site?.y ?? floorAt(outside),
  site,
  floor,
  x,
  needs,
  label: 'Leave',
})
const outlet = (site, floor, x, needs) => door(site.x, floor, x, needs, site)
const passage = (top, bottom, x, needs = '', run = 0) => ({ top, bottom, x, needs, run })
const switchAt = (floor, x, label, unlock) => ({ floor, x, label, unlock })
const lookAt = (floor, x, look) => ({ ...switchAt(floor, x, 'Look', ''), look })

const home = deck('cabin', 'Keeper’s Cabin', 0, 12, 478)
const attic = deck('attic', 'Keeper’s Attic', -1, 95, 435)
const cellar = deck('cellar', 'Root Cellar', 1, 45, 375)
const mill = deck('mill', 'Abandoned Windmill', 0, 45, 424)
const drive = deck('drive', 'Gear Loft', -1, 90, 392)
const tunnel = deck('tunnel', 'Millrace', 1, 55, 640)
const grove = deck('grove', 'Whispering Pines', 0, 12, 638)
const nest = deck('treehouse', 'Forgotten Treehouse', -1, 255, 560)
const hall = deck('hall', 'Twilight Ruins', 0, 30, 510)
const crypt = deck('crypt', 'Pendulum Chamber', 1, 76, 490)
const vault = deck('vault', 'Sun Vault', 2, 85, 435)
const lake = deck('lake', 'Crystal Caverns', 0, 10, 620)
const deep = deck('deep', 'Echo Lake', 1, 54, 570)
const lobby = deck('lobby', 'Observatory', 0, 25, 460)
const dome = deck('dome', 'Star Dome', -1, 42, 443)

export const combination = [2, 1, 0]
export const places = [
  {
    id: 'cabin',
    floors: [home, attic, cellar],
    doors: [door(cabinX, home, 204)],
    links: [passage(attic, home, 376, '', 60), passage(home, cellar, 86, 'bookcase', 80)],
    devices: [
      switchAt(home, 86, 'Pull', 'bookcase'),
      lookAt(home, 252, 'picture'),
      lookAt(cellar, 327, 'board'),
    ],
  },
  {
    id: 'mill',
    floors: [mill, drive, tunnel],
    doors: [door(1996, mill, 196), door(2585, tunnel, 600, 'millrace')],
    links: [passage(drive, mill, 350, '', -62), passage(mill, tunnel, 105, 'millrace', 80)],
    devices: [switchAt(drive, 135, 'Pull', 'millrace')],
  },
  {
    id: 'pines',
    floors: [grove, nest],
    doors: [door(-1796, grove, 60), door(-1100, grove, 598)],
    links: [passage(nest, grove, 388)],
    devices: [switchAt(nest, 504, 'Light', 'beacon')],
  },
  {
    id: 'ruins',
    floors: [hall, crypt, vault],
    doors: [door(3410, hall, 79), outlet(byKey.get('mirror-grotto:5'), vault, 407, 'weight')],
    links: [passage(hall, crypt, 460, 'dials', -92), passage(crypt, vault, 105, 'weight', 92)],
    devices: [
      ...combination.map((_, dial) => ({ ...switchAt(hall, 190 + dial * 88, 'Turn', 'dials'), dial })),
      switchAt(crypt, 254, 'Pull', 'weight'),
    ],
  },
  {
    id: 'caverns',
    floors: [lake, deep],
    doors: [door(5060, lake, 68), outlet(byKey.get('crystal-deep:4'), deep, 72)],
    links: [passage(lake, deep, 514, '', -80)],
    devices: [],
  },
  {
    id: 'observatory',
    floors: [lobby, dome],
    doors: [door(summit.x - 86, lobby, 132)],
    links: [passage(dome, lobby, 395, '', -70)],
    devices: [{ floor: dome, x: 190, label: 'Look', unlock: '' }],
  },
]

export const entrances = places.flatMap((place) => place.doors.map((gate) => ({ ...gate, place })))
export const discoveryKeys = new Set(
  [...places, ...sanctuaries].flatMap(({ floors, devices }) => [
    ...floors.map((f) => f.id),
    ...devices.map((d) => d.unlock).filter(Boolean),
  ]),
)
export const open = (g, gate) => !gate.needs || g.discoveries.has(gate.needs)

export function entrance(g) {
  const secret = nearbySecret(g)
  if (secret) return secret
  const { x, y, ground } = g.hero
  if (g.room || !ground) return
  // What stands high above a door belongs to somebody else.
  const above = ({ altitude }) => altitude - y > 50
  return entrances.find(
    (gate) => gate.trail === g.trail && Math.abs(x - gate.outside) < 28 && !above(gate) && open(g, gate),
  )
}

// Both ends of a staircase are usable, even where the steps run diagonally.
export function fixtures(g) {
  const { place, floor } = g.room
  const items = [...place.doors, ...place.devices].filter(
    (p) => p.floor === floor && (!p.unlock || !g.discoveries.has(p.unlock)),
  )
  const q = g.room.trial
  if (q && !q.ready && floor === place.floors[1]) {
    const i = items.indexOf(place.devices[0])
    if (i !== -1) items[i] = { ...items[i], label: 'Touch' }
    items.push(...handles(g.room))
  }
  for (const link of linksIn(g.room)) {
    if (!open(g, link)) continue
    const { top, bottom, x, run } = link
    if (floor === top) items.push({ x, goal: bottom, end: x + run, label: 'Down' })
    if (floor === bottom) items.push({ x: x + run, goal: top, end: x, label: 'Climb' })
  }
  return items
}
export function fixture(g) {
  if (!g.hero.ground) return
  if (g.room.scope !== null) return { label: 'Back' }
  return fixtures(g).find((p) => Math.abs(g.hero.x - p.x) < 24)
}
