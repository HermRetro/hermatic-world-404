import { contour } from '@hermretro/hermatic-engine/physics/collision'

export const jetty = -235
export const width = 1440
export const puzzleStops = [580, 720, 860]

// The long road loops back to the lighthouse. Each pair of signal towers
// also carries a short route across the interior once the local lamp is lit.
function route(id, name, shortcut, points, ride = '') {
  const terrain = contour(points, { id })
  return { id, name, shortcut, terrain, ground: terrain.surface, geometry: [terrain], ride }
}
export const routes = [
  route(
    'coast',
    'Forgotten Coast',
    'rail',
    [
      [0, 231],
      [170, 231],
      [275, 239],
      [1060, 239],
      [1110, 225],
      [1180, 225],
      [1300, 242],
      [1440, 242],
    ],
    'boat',
  ),
  route('shore', 'Far Shore', 'frost', [
    [0, 238],
    [220, 238],
    [350, 249],
    [455, 249],
    [560, 224],
    [740, 224],
    [940, 248],
    [1080, 230],
    [1180, 230],
    [1340, 242],
    [1440, 242],
  ]),
  route('drowned', 'Drowned City', 'cloud', [
    [0, 215],
    [185, 228],
    [280, 241],
    [365, 241],
    [470, 263],
    [710, 263],
    [840, 245],
    [970, 265],
    [1110, 238],
    [1240, 238],
    [1440, 208],
  ]),
  route('amber', 'Amberfield Valley', 'glass', [
    [0, 254],
    [150, 233],
    [265, 233],
    [440, 251],
    [580, 222],
    [660, 222],
    [860, 250],
    [1040, 230],
    [1150, 230],
    [1320, 260],
    [1440, 247],
  ]),
  route(
    'ember',
    'Emberwood',
    'silent',
    [
      [0, 225],
      [200, 245],
      [280, 245],
      [440, 223],
      [570, 228],
      [635, 266],
      [805, 266],
      [870, 228],
      [990, 236],
      [1100, 222],
      [1170, 222],
      [1330, 246],
      [1440, 243],
    ],
    'rope',
  ),
  route('root', 'Underroot', 'basin', [
    [0, 220],
    [180, 246],
    [320, 246],
    [450, 261],
    [590, 247],
    [700, 247],
    [800, 218],
    [920, 218],
    [1010, 254],
    [1180, 254],
    [1330, 215],
    [1440, 215],
  ]),
  route(
    'rail',
    'Great Railway',
    'coast',
    [
      [0, 221],
      [185, 221],
      [314, 239],
      [1210, 239],
      [1380, 225],
      [1440, 225],
    ],
    'train',
  ),
  route('frost', 'Frostveil', 'shore', [
    [0, 236],
    [126, 215],
    [245, 215],
    [440, 252],
    [540, 252],
    [712, 229],
    [790, 229],
    [925, 250],
    [1090, 211],
    [1190, 211],
    [1345, 232],
    [1440, 232],
  ]),
  route(
    'cloud',
    'Cloudreach',
    'drowned',
    [
      [0, 243],
      [140, 220],
      [220, 220],
      [360, 190],
      [455, 190],
      [600, 254],
      [860, 254],
      [1060, 224],
      [1170, 224],
      [1330, 238],
      [1440, 238],
    ],
    'glider',
  ),
  route('glass', 'Glass Desert', 'amber', [
    [0, 231],
    [115, 246],
    [240, 246],
    [367, 212],
    [530, 244],
    [715, 257],
    [850, 229],
    [956, 229],
    [1080, 242],
    [1200, 242],
    [1370, 219],
    [1440, 227],
  ]),
  route('silent', 'Silent City', 'ember', [
    [0, 243],
    [280, 243],
    [380, 222],
    [470, 222],
    [557, 248],
    [809, 248],
    [890, 233],
    [970, 233],
    [1080, 211],
    [1210, 211],
    [1360, 235],
    [1440, 235],
  ]),
  route('basin', 'Starfall Basin', 'root', [
    [0, 216],
    [235, 216],
    [340, 245],
    [510, 245],
    [662, 266],
    [813, 266],
    [1020, 229],
    [1180, 229],
    [1260, 244],
    [1440, 244],
  ]),
]
export const byId = new Map(routes.map((zone) => [zone.id, zone]))
export function neighbor(zone, dir) {
  return routes[(routes.indexOf(zone) + dir + routes.length) % routes.length]
}

export function markers(zone) {
  const sites = [
    [32, 'west'],
    [103, 'home'],
    [310, 'gather'],
    [1120, 'repair'],
    [1292, 'rest'],
    [1350, 'cross'],
    [1410, 'east'],
  ]
  if (!zone.ride) puzzleStops.forEach((x, i) => sites.push([x, 'puzzle', i]))
  if (zone.ride === 'boat' || zone.ride === 'train') sites.push([394, 'board'], [1036, 'board'])
  if (zone.ride === 'glider') sites.push([422, 'board'])
  if (zone.ride === 'rope') sites.push([720, 'board'])
  return sites.map(([x, kind, index]) => ({ x, kind, index }))
}
