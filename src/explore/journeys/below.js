import { joinPool } from './river.js'
import { gallerySteps } from '../gallery.js'

// Tunnels belong to the same road as their roof. Across a district
// boundary use two local addresses but one continuous collision surface.
export function dig(districts, branch) {
  function tunnel(id, name, kind, points, west = 'winch', east = null, roof = null) {
    const site = districts.get(id)
    const { start, base } = id === 'whispering-pines' ? { start: 0, base: 0 } : site.journey
    const w = branch(
      site,
      name,
      points.map(([x, y]) => [site.left + start + x, base + y]),
      roof ?? site.floor,
      west,
      east,
      true,
    )
    w.excavation = kind
    w.origin = start
    return w
  }
  function ledges(w, x, side, count) {
    const end = x + w.origin
    const steps = Array.from({ length: count }, (_, i) => {
      const a = end + side * (27 + i * 80)
      return [Math.min(a, a + side * 50), Math.max(a, a + side * 50), 46 * (i + 1)]
    })
    gallerySteps(w, end, steps)
  }

  // The fish leave the reed islands and reappear between the roots.
  const fen = tunnel('marsh', 'The Root River', 'river', [
    [1350, 270],
    [1492, 270],
    [1665, 225],
    [1920, 225],
  ])
  const pine = tunnel(
    'whispering-pines',
    'The Root River',
    'river',
    [
      [0, 293],
      [119, 293],
      [201, 204],
      [439, 204],
    ],
    null,
  )
  joinPool(fen, pine)
  fen.east = pine
  pine.west = fen
  ledges(pine, 140, 1, 3)

  // Two warrens share a floor. The hanging seed pods overhead turn up
  // again as a nursery ceiling on the lower circuit.
  const den = tunnel(
    'burrows',
    'Winter Stores',
    'acorn',
    [
      [107, 151],
      [419, 164],
      [628, 302],
      [873, 347],
      [1167, 227],
      [1320, 227],
      [1540, 133],
      [1732, 192],
    ],
    null,
    'winch',
  )
  ledges(den, 165, 1, 3)
  const nursery = tunnel(
    'burrows',
    'The Hatchery',
    'husk',
    [
      [449, 510],
      [638, 545],
      [970, 486],
      [1040, 416],
      [1138, 416],
      [1372, 389],
    ],
    'winch',
    null,
    den,
  )
  ledges(nursery, 1296, -1, 3)
  const echo = tunnel(
    'samehill',
    'Between Days',
    'shadow',
    [
      [164, 256],
      [477, 256],
      [634, 170],
      [836, 291],
      [1084, 291],
      [1286, 170],
      [1493, 256],
      [1756, 256],
    ],
    null,
    'winch',
  )
  ledges(echo, 222, 1, 3)
  const crypt = tunnel('twilight-ruins', 'Choir Below', 'bells', [
    [253, 280],
    [412, 207],
    [769, 277],
    [1070, 198],
    [1312, 129],
    [1450, 276],
    [1765, 276],
  ])
  ledges(crypt, 1698, -1, 3)
  const forge = tunnel('ember', 'Coal Garden', 'coal', [
    [144, 266],
    [458, 145],
    [576, 178],
    [911, 336],
    [1237, 317],
    [1542, 276],
    [1770, 276],
  ])
  ledges(forge, 1704, -1, 3)
  const tide = tunnel(
    'shore',
    'Whale Fall',
    'bones',
    [
      [206, 245],
      [520, 245],
      [722, 384],
      [1143, 342],
      [1364, 188],
      [1643, 268],
      [1824, 268],
    ],
    null,
    'winch',
  )
  ledges(tide, 269, 1, 3)
  const crater = tunnel(
    'basin',
    'The Other Sky',
    'meteorite',
    [
      [163, 154],
      [452, 158],
      [551, 292],
      [697, 383],
      [949, 491],
      [1193, 497],
      [1399, 342],
      [1699, 167],
    ],
    null,
    'winch',
  )
  ledges(crater, 206, 1, 3)
  const drain = tunnel(
    'rainwell',
    'Below the Cistern',
    'spring',
    [
      [166, 253],
      [472, 439],
      [688, 425],
      [1100, 318],
      [1252, 124],
      [1464, 124],
      [1744, 184],
    ],
    null,
    'winch',
  )
  ledges(drain, 844, 1, 3)
  // The service drift and flooded lower cutting have different outlets.
  // Dropping from the long bank skips the broken rails on the upper road.
  const drift = tunnel('mines', 'Signal Drift', 'platform', [
    [538, 241],
    [737, 241],
    [964, 317],
    [1186, 247],
    [1444, 350],
    [1660, 350],
    [1910, 195],
    [2080, 259],
    [2429, 259],
  ])
  ledges(drift, 2346, -1, 3)
  const sump = tunnel(
    'mines',
    'The Copper Lung',
    'sump',
    [
      [826, 506],
      [996, 506],
      [1212, 604],
      [1380, 542],
      [1500, 542],
      [1713, 542],
    ],
    'winch',
    null,
    drift,
  )
  ledges(sump, 1612, -1, 3)
  const stope = tunnel(
    'mines',
    'The Bat Cathedral',
    'roost',
    [
      [2864, 176],
      [3032, 187],
      [3318, 197],
      [3461, 308],
      [3522, 308],
      [3670, 201],
    ],
    null,
    'winch',
  )
  ledges(stope, 3008, 1, 4)

  const blue = tunnel(
    'frost',
    'The Blue Hour',
    'ice',
    [
      [849, 295],
      [1211, 295],
      [1240, 230],
      [1492, 135],
      [1677, 100],
      [1880, 64],
      [2063, 84],
      [2268, 83],
    ],
    null,
    'winch',
  )
  ledges(blue, 946, 1, 3)
  blue.fracture = blue.site.left + blue.site.journey.start + 1920
  blue.mouth = blue.site.left + blue.site.journey.start + 946
  const subway = tunnel('silent', 'Last Service', 'metro', [
    [564, 195],
    [758, 195],
    [965, 261],
    [1211, 261],
    [1421, 187],
    [1638, 187],
    [1811, 233],
    [1938, 176],
    [2270, 184],
  ])
  ledges(subway, 2168, -1, 3)
  const tenement = tunnel(
    'silent',
    'Night Laundry',
    'laundry',
    [
      [932, 451],
      [1260, 451],
      [1420, 380],
      [1584, 380],
    ],
    null,
    'winch',
    subway,
  )
  ledges(tenement, 1004, 1, 3)
}

// The cave has just three entry points. Pressing down on unbroken
// ground between the winch, the fracture and the outcrop stays put.
export const fissure = 'frost-fissure'
export function crack(w, x) {
  return w?.fracture != null && Math.abs(w.fracture - x) <= 43
}
