import { floorplans } from './floorplans.js'
import { excavate } from './buried.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'

// A door is a change of depth. Its inside and outside sills always occupy
// exactly the same world coordinates, including any door onto the eaves.
/** @type {[string,number,string,string,string,string,string][]} */
const addresses = [
  // site, front step, name, trade, roof, plan, keepsake
  ['sunset-lake', 536, 'Last Light Bakery', 'bread', 'cabin', 'kiln', 'Warm loaf'],
  ['whispering-pines', 2900, 'The Woodcutters’ Rest', 'inn', 'pine', 'lodge', 'Pinecone'],
  ['marsh', 2112, 'Reed House', 'nets', 'stilt', 'fishtrap', 'Silk float'],
  ['sunset-lake', 2790, 'Minnow & Son', 'nets', 'boat', 'pond', 'Skipping stone'],
  ['twilight-ruins', 1756, 'The Map Room', 'maps', 'stone', 'archive', 'Tracing paper'],
  ['burrows', 923, 'Underhill Market', 'market', 'mushroom', 'bazaar', 'Spore jar'],
  ['waterworks', 2692, 'Pump No. 9', 'pumps', 'pump', 'well', 'Blue valve'],
  ['clockwork', 1895, 'Mott’s Repair Shop', 'clock', 'clock', 'loft', 'Wind-up mouse'],
  ['root', 1908, 'Glowcap Farm', 'garden', 'mushroom', 'mycelium', 'Moon seed'],
  ['seam', 1852, 'Library of Missing Ends', 'books', 'books', 'stacks', 'Last page'],
  ['rainwell', 2824, 'The Warm Spring', 'bath', 'stilt', 'steam', 'Rain pearl'],
  ['harbour', 2126, 'Airmail Exchange', 'post', 'port', 'sorting', 'Brass stamp'],
  ['moonlit-heights', 2850, 'The Snow Lantern', 'inn', 'pine', 'chimney', 'Wool scarf'],
  ['unfinished', 1876, 'The Eraser’s Studio', 'paint', 'paper', 'rubber', 'White crayon'],
  ['rail', 2872, 'Terminus 0', 'train', 'clock', 'gantry', 'Unpunched ticket'],
  ['frames', 1654, 'House of Second Takes', 'paint', 'paper', 'negative', 'Lost frame'],
  ['coast', 1639, 'The Last Lighthouse', 'lens', 'lamp', 'tower', 'Green lens'],
  ['drowned', 305, 'The Hull', 'wreck', 'boat', 'keel', 'Shell compass'],
  ['amber', 1877, 'Honeysuckle Kitchen', 'honey', 'pine', 'garden', 'Honeycomb'],
  ['glass', 1847, 'Mirage Conservatory', 'garden', 'glass', 'terrarium', 'Glass seed'],
  ['silent', 2062, 'House of Hush', 'music', 'stone', 'organ', 'Silver tuning fork'],
]

// The wall, opening and projecting edge have to agree with the floor
// on the other side of the door. All offsets are from the street sill.
export const eaves = {
  // loft door, west lip, east lip
  kiln: [23, -16, 70],
  lodge: [-21, -65, 49],
  fishtrap: [22, -40, 70],
  pond: [46, -46, 89],
  archive: [-39, -88, 6],
  bazaar: [32, -67, 94],
  well: [41, -45, 79],
  loft: [-36, -77, 66],
  mycelium: [49, -8, 91],
  stacks: [26, -79, 86],
  steam: [2, -43, 42],
  sorting: [22, -70, 95],
  chimney: [-9, -68, 64],
  rubber: [40, -33, 104],
  gantry: [28, -47, 94],
  negative: [1, -86, 88],
  tower: [16, -38, 69],
  keel: [-13, -85, 55],
  garden: [-40, -85, 22],
  terrarium: [-19, -93, 86],
  organ: [-3, -52, 48],
}
// The plan includes its working space and cellar hatch. Coordinates here
// limit the feet; the door jambs and wall thickness sit outside them.
const spans = {
  tower: [252, 252],
  pond: [320, 307],
  bazaar: [306, 346],
  loft: [314, 357],
  keel: [282, 371],
  well: [305, 382],
  archive: [369, 336],
  chimney: [327, 366],
  lodge: [349, 387],
  negative: [367, 316],
  garden: [382, 307],
  stacks: [377, 328],
  sorting: [382, 376],
  fishtrap: [355, 376],
  terrarium: [341, 376],
  steam: [354, 394],
  mycelium: [394, 346],
  rubber: [355, 381],
  gantry: [378, 394],
  organ: [371, 390],
  kiln: [386, 386],
}
export const dwellings = []
export const roomKey = (p) => 'parcel-' + p.id
export function openPlaces(districts) {
  for (const [region, at, name, trade, roof, plan, prize] of addresses) {
    const site = districts.get(region)
    const x = site.left + at
    const y = site.floor.surface(x)
    const id = region + '-' + trade
    const [westWall, eastWall] = spans[plan]
    const { keeper, errand, station, roofline, levels, find, screen } = floorplans[plan]
    const place = {
      keeper,
      errand,
      levels,
      screen,
      station,
      roofline,
      id,
      site,
      x,
      y,
      name,
      trade,
      roof,
      plan,
      prize,
      front: true,
      left: Math.max(site.left + 16, x - westWall),
      right: Math.min(site.right - 16, x + eastWall),
      floors: [],
      doors: [],
    }
    const plank = (a, z, v, foot, extra) =>
      contour(
        [
          [x + a, y - v],
          [x + z, y - v],
        ],
        { site, id: foot, ...extra },
      )
    const add = (a, z, v, construction = 'foundation') => {
      const w = plank(a, z, v, id + '-' + place.floors.length, {
        house: place,
        trail: name,
        y: y - v,
        construction,
      })
      place.floors.push(w)
      return w
    }
    const base = add(place.left - x, place.right - x, 0)
    for (const { left, right, rise, kind } of levels) add(left, right, rise, kind)
    place.findFloor = place.floors[find[0]]
    place.findX = find[1]
    place.ceiling = y - Math.max(...roofline.map(([, h]) => h))
    const [upper, west, east] = eaves[plan]
    const landing = place.floors.find(
      (w) => w.top === y - 144 && w.left <= x + upper - 17 && w.right >= x + upper + 17,
    )
    const open = (a, z, v, n) => {
      const w = plank(a, z, v, id + n, { porch: place, trail: name + ' · Roof', support: site.floor })
      site.path.geometry.push(w)
      return w
    }
    const balcony = open(west, east, 144, '-roof')
    place.balcony = balcony
    // A covered stall or woodshed forms the short route up the outside.
    // This only belongs on broad, clear approaches.
    if (
      [
        'marsh',
        'harbour',
        'amber',
        'burrows',
        'clockwork',
        'glass',
        'whispering-pines',
        'rail',
        'root',
      ].includes(region)
    ) {
      const u = site.floor.surface(x - 164) - y
      if (Math.abs(u) < 22) {
        place.stoop = [
          open(-188, -135, Math.round(48 - u * 0.65), '-bench'),
          open(-117, -62, Math.round(96 - u * 0.32), '-eaves'),
        ]
      }
    }
    for (const [floor, road, u] of [
      [base, site.floor, x],
      [landing, balcony, x + upper],
    ]) {
      if (!floor && !levels.length) continue
      if (!floor) throw Error('Missing threshold in ' + name)
      place.doors.push({ place, floor, road, x: u, outside: u, altitude: floor.y })
    }
    site.homes ??= []
    site.homes.push(place)
    dwellings.push(place)
  }
  excavate(dwellings)
}

export function thresholdAt(g) {
  const { hero: h, room } = g
  if (room?.flight || !h.ground || g.trip || g.climb || g.cable || g.doorTime > 0) return
  const homes = room ? [room.place] : (g.site.homes ?? [])
  for (const p of homes)
    for (const door of p.doors) {
      if (h.ground === (room ? door.floor : door.road) && Math.abs(h.x - door.x) <= 19) return door
    }
}
export function doorstep(site, save, x) {
  for (const p of site?.homes ?? []) {
    const surfaces =
      save.house === p.id
        ? p.cave && Array.isArray(save.finds) && save.finds.includes(p.cave.open)
          ? [...p.floors, ...p.cave.geometry]
          : p.floors
        : p.town
          ? []
          : [p.balcony, ...(p.stoop ?? [])]
    const floor = surfaces.find(
      (w) => save.foot === w.id && save.trail === w.trail && x >= w.left && x <= w.right,
    )
    if (floor) return floor
    // Older save slots may refer to a loft that was shortened or moved.
    if (save.house === p.id && save.trail === p.name && x >= p.left && x <= p.right) return p.floors[0]
  }
}

export function enter(g, gate) {
  const { hero: h } = g
  const goingIn = !g.room
  if (g.room) g.room.floor = gate.floor
  g.room = goingIn ? { place: gate.place, outside: gate.outside, floor: gate.floor } : null
  h.x = gate.x
  h.ground = goingIn ? gate.floor : gate.road
  h.y = h.lastFloor = h.ground.surface(h.x)
  h.vy = h.vx = h.coyote = h.buffer = 0
  h.dropping = false
  g.doorTime = g.reduced ? 0 : 0.72
  g.warp++
  return goingIn ? 'enter' : 'leave'
}
