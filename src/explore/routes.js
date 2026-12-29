import { connectLife } from './living/index.js'
import { tiered } from './towns/bearings.js'
import { excavate } from './hollows/paths.js'
import { ridges } from './wilds/heights.js'
import { burrow } from './wilds/cuts.js'
import { hangHouses } from './journeys/inverted.js'
import { expeditions, risingWater } from './journeys/routes.js'
import { extendBank } from './journeys/land.js'
import { dig } from './journeys/below.js'
import { passages } from './towns/undercity.js'
import { settle } from './towns/errands.js'
import { outskirts } from './towns/blocks.js'
import { layStreets } from './towns/streets.js'
import { grounds } from './adventure/grounds.js'
import { extend, highPaths } from './reaches/index.js'
import { foundations, lakefront, openHalls } from './inside/rooms.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { flight, gallerySteps } from './gallery.js'
import { connectSecrets } from './life/ways.js'
import { openPlaces } from './life/places.js'
import { obstacles } from './obstacles.js'
import { routesThrough } from './traversal.js'

// Coordinates within a district. The end of one roadbed is the start of
// the next. Profiles use actual [distance, elevation] pairs, positive down.
// Short intervals let a ledge flatten out, or a bank break into terraces,
// without putting a ripple in the middle of a span or a station.
export const width = 1920
export const districts = new Map()
export const roads = []
export const crossings = []
export const ascents = []

function district(id, name, profile, spans = []) {
  const reach = extend(id, profile, spans)
  const hall = foundations(id, profile)
  const town = outskirts(id, profile, spans)
  const journey = extendBank(id, town, profile, spans)
  return {
    id,
    name,
    profile,
    spans,
    reach,
    hall,
    town,
    journey,
    buildings: [],
    stops: [],
    walks: [],
    shelves: [],
    steps: [],
    obstacles: [],
  }
}

// A monotone cubic keeps the flat ends of each landing exact and rounds
// only the changes of grade. Sample the same curve for collision and art.
function bed(site, west) {
  const knots = [[0, west], ...site.profile]
  const grades = knots.slice(1).map(([x, y], i) => (y - knots[i][1]) / (x - knots[i][0]))
  function slope(i) {
    const a = grades[i - 1],
      b = grades[i]
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  }
  const points = []
  for (let i = 1; i < knots.length; i++) {
    const [x, y] = knots[i - 1]
    const [end, high] = knots[i]
    const run = end - x
    const divisions = Math.ceil(run / 12)
    for (let j = 0; j < divisions; j++) {
      const t = j / divisions
      const rise =
        (high - y) * t * t * (3 - 2 * t) + run * t * (1 - t) * ((1 - t) * slope(i - 1) - t * slope(i))
      points.push([site.left + x + run * t, y + rise])
    }
  }
  points.push([site.right, knots.at(-1)[1]])
  return contour(points, { id: site.id, site })
}

function road(column, row, west, ...sites) {
  const shore = sites.findIndex((s) => s.id === 'sunset-lake')
  const left =
    shore < 0 ? column * width : -sites.slice(0, shore).reduce((x, s) => x + s.profile.at(-1)[0], 0)
  // A district may occupy several scenery panels. Route coordinates and
  // existing saves remain relative to the west bank of the named district.
  const path = { left, right: left, row, sites, geometry: [], stops: [] }
  for (const site of sites) {
    site.path = path
    site.left = path.right
    site.right = site.left + site.profile.at(-1)[0]
    path.right = site.right
    site.floor = bed(site, west)
    openHalls(site)
    west = site.floor.surface(site.right)
    path.geometry.push(site.floor)
    districts.set(site.id, site)
  }
  roads.push(path)
}

// The film is drawn into a deep loop between the rollers. Farther east
// the train runs on a steady grade between the two cuttings in the ice.
// prettier-ignore
road(-1, -2, 4,
  district('blank', 'Blank', [
    [156,4], [282,-78], [365,-78], [494,-18], [676,-18], [805,-18], [959,66],
    [1117,66], [1228,128], [1305,128], [1516,-46], [1620,-46], [1760,-105], [1920,33],
  ], [[846,982], [1130,1304]]),
  district('frames', 'Missing Frames', [
    [104,33], [265,-49], [362,-49], [439,-25], [542,-25], [608,-4], [723,107], [870,152],
    [1054,152], [1190,104], [1310,43], [1427,43], [1600,-72], [1718,-72], [1920,0],
  ], [[279,387], [790,1100], [1270,1449]]),
  district('deadair', 'Dead Air', [
    [102,0], [246,79], [373,79], [543,-31], [763,-31], [865,0], [1042,0], [1174,-54],
    [1330,-54], [1493,-130], [1630,-130], [1740,-114], [1920,-140],
  ], [[291,428], [977,1210], [1609,1775]]),
  district('sleeper', 'The Sleeper', [
    [139,-201], [218,-201], [306,-90], [352,-90], [494,2], [775,2], [925,-25], [1010,-25],
    [1148,-91], [1325,-91], [1490,-105], [1664,-105], [1795,-201], [1920,-155],
  ], [[109,218], [722,870], [1235,1402]]),
  district('rail', 'Great Railway', [
    [96,-155], [317,-260], [558,-260], [622,-251], [713,-183], [830,-183], [925,-214], [1075,-135], [1230,-135],
    [1420,-266], [1592,-266], [1746,-315], [1789,-315], [1920,-211],
  ], [[135,252], [662,824], [1088,1257], [1588,1670]]),
  district('frost', 'Frostveil', [
    [148,-356], [192,-356], [272,-249], [339,-249], [493,-229], [598,-229], [740,-314],
    [924,-353], [1072,-353], [1120,-354], [1413,-354], [1560,-437], [1650,-460], [1800,-460], [1920,-460],
  ], [[400,559], [1030,1490]]),
)

// Treetops hang over an opening through the canopy. From the airship
// landing the road crests the headland and drops to a second, lower quay.
// prettier-ignore
road(-2, -1, 120,
  district('thumbnail', 'The Thumbnail', [
    [162,120], [265,64], [366,120], [592,120], [639,165], [673,165], [720,120],
    [936,120], [1104,-48], [1464,-48], [1619,54], [1728,72], [1827,30], [1920,30],
  ], [[602,710], [1632,1754]]),
  district('canopy', 'The Canopy', [
    [162,-42], [294,-60], [466,-45], [616,28], [691,28], [809,-36], [1128,-36],
    [1271,-116], [1334,-116], [1484,-213], [1564,-213], [1720,-94], [1792,-94], [1920,-168],
  ], [[240,492], [752,1218], [1690,1804]]),
  district('harbour', 'The Harbour', [
    [91,-168], [251,-69], [375,-69], [555,-166], [712,-166], [856,-249], [1210,-249],
    [1298,-172], [1375,-172], [1472,-132], [1552,-132], [1687,-124], [1820,-124], [1920,-158],
  ], [[244,410], [552,708], [1369,1578], [1687,1806]]),
  district('cloud', 'Cloudreach', [
    [150,-55], [252,-55], [372,18], [700,18], [855,-115], [932,-125], [1040,-260],
    [1130,-335], [1255,-335], [1442,-178], [1550,-178], [1703,-42], [1817,-42], [1920,-64],
  ], [[192,365], [841,975], [1134,1267], [1698,1821]]),
  district('moonlit-heights', 'Moonlit Heights', [
    [57,-34], [385,-34], [569,65], [715,150], [930,150], [1090,63], [1298,-79],
    [1440,-141], [1764,-141], [1920,-294],
  ], [[28,402], [1030,1212], [1360,1498]]),
  district('observatory', 'Observatory', [
    [99,-294], [256,-359], [395,-268], [822,-268], [968,-194], [1069,-128], [1216,-128],
    [1354,-252], [1537,-352], [1764,-352], [1920,-334],
  ], [[95,252], [959,1276]]),
  district('edge', 'The Edge', [
    [184,-444], [300,-444], [468,-278], [621,-229], [795,-229], [1010,-101], [1120,-101],
    [1265,-24], [1360,-24], [1502,-106], [1574,-106], [1680,-169], [1749,-169], [1870,-51], [1920,-50],
  ], [[618,808], [1012,1144], [1570,1746]]),
  district('unfinished', 'The Unfinished', [
    [113,-50], [226,-100], [344,-54], [470,-54], [634,30], [725,30], [924,-54], [965,-27],
    [1102,-27], [1141,16], [1430,16], [1590,-107], [1701,-96], [1826,0], [1920,0],
    [2040,-76], [2140,-76], [2210,-37], [2335,127], [2370,133], [2570,133],
    [2680,81], [2775,81], [2855,32], [3010,32], [3150,-59], [3200,-59],
    [3294,-135], [3420,-135], [3502,-68], [3576,-70], [3690,0], [3840,0],
  ], [[493,874], [1662,1754], [2140,2335], [2596,2741], [3170,3286], [3479,3600]]),
)

// The old road. Two nearly identical hilltops bracket the valley. The
// lake opens up at the end of a descent from the high bank by the cabin.
// The dry channel below the bell tower leads into the two crystal bowls.
// prettier-ignore
road(-3, 0, -58,
  district('samehill', 'Same Hill', [
    [150,-58], [331,45], [425,45], [612,-54], [692,-72], [772,-54], [966,58], [1060,58],
    [1247,-41], [1327,-59], [1407,-41], [1601,71], [1695,71], [1824,101], [1920,76],
  ]),
  district('marsh', 'The Marsh', [
    [130,112], [355,112], [509,63], [624,6], [742,6], [874,116], [928,116], [1090,122], [1190,122],
    [1292,87], [1386,87], [1510,128], [1732,128], [1846,65], [1920,68],
  ], [[113,395], [905,1191], [1491,1670]]),
  district('whispering-pines', 'Whispering Pines', [
    [95,52], [241,-96], [334,-96], [410,-7], [504,12], [607,60], [762,117], [898,90],
    [979,40], [1117,34], [1278,-42], [1396,-101], [1576,-101], [1660,-73], [1792,4], [1920,0],
  ], [[1002,1137], [1365,1590]]),
  district('sunset-lake', 'Sunset Lake', [
    [114,-20], [272,-124], [431,-124], [524,-43], [589,-43], [689,8], [774,8], [873,34], [1042,47],
    [1161,40], [1264,19], [1374,19], [1527,-56], [1621,-56], [1796,15], [1920,0],
    // The last rocky point opens onto a long, low crossing through the reeds.
    [2028,-37], [2134,-37], [2226,14], [2310,14], [2444,67], [2505,67], [2576,71],
    [2723,58], [2850,62], [3020,17], [3104,22], [3155,22], [3204,25], [3338,-26], [3440,-26],
    // Follow the stream down to the inspection winch or climb to the sails.
    [3540,21], [3700,21], [3816,-54], [3880,-92], [4200,-92], [4350,-38],
    [4430,-38], [4600,46], [4770,46], [4902,93], [5028,93], [5186,21],
    [5320,-18], [5390,-18], [5500,31], [5652,31], [5760,0], [6770,0],[6835,0],[7515,0],[7625,-19],[7680,0],
  ], [[835,1245], [1446,1720], [2254,2940], [3060,3202]]),
  district('twilight-ruins', 'Twilight Ruins', [
    [118,29], [291,-50], [400,-67], [505,-67], [664,19], [749,19], [885,91], [1045,91],
    [1165,30], [1276,-17], [1450,-17], [1610,-113], [1727,-151], [1812,-151], [1920,-110],
  ], [[340,512], [847,1068], [1288,1438]]),
  district('crystal-caverns', 'Crystal Caverns', [
    [107,-81], [257,-8], [397,32], [549,32], [716,-47], [802,-47], [972,43], [1045,59],
    [1340,59], [1420,101], [1595,101], [1704,194], [1790,216], [1920,168],
  ], [[320,582], [993,1390], [1432,1552]]),
)

// The deep railway drops into the cut below the pumps. The long flat
// across the mine is the service deck at the bottom of the Blue Fault.
// prettier-ignore
road(-1, 1, -112,
  district('burrows', 'The Burrows', [
    [135,-112], [269,-49], [384,10], [690,10], [840,-70], [974,-70], [1082,-46],
    [1203,25], [1335,-5], [1471,73], [1544,108], [1696,108], [1830,31], [1920,38],
  ], [[310,775], [1361,1539]]),
  district('waterworks', 'The Waterworks', [
    [134,94], [268,94], [396,52], [486,52], [606,109], [829,109], [935,2], [1044,-65],
    [1188,-65], [1344,23], [1456,81], [1650,81], [1815,-4], [1920,24],
  ], [[122,300], [594,737], [994,1200], [1420,1670]]),
  district('undercroft', 'The Undercroft', [
    [130,24], [280,-59], [412,-59], [601,53], [686,53], [839,143], [1077,143],
    [1218,76], [1340,76], [1395,23], [1466,23], [1581,-55], [1627,-55], [1811,43], [1920,65],
  ], [[280,418], [785,1128], [1495,1633]]),
  district('mines', 'The Echo Mines', [
    [79,18], [337,18], [452,93], [619,198], [762,256], [894,198], [1205,198],
    [1353,127], [1489,127], [1634,224], [1758,224], [1920,248],
  ], [[102,331], [503,754], [910,1218], [1355,1467]]),
  district('clockwork', 'The Clockwork', [
    [119,248], [268,167], [367,167], [492,104], [628,104], [782,181], [851,181],
    [982,249], [1113,249], [1255,173], [1350,173], [1510,92], [1636,92], [1800,151], [1920,140],
  ], [[243,384], [486,634], [960,1134], [1496,1650]]),
  district('still', 'The Still', [
    [117,140], [302,54], [467,54], [605,123], [726,191], [1032,191], [1156,166],
    [1370,166], [1518,71], [1619,38], [1728,38], [1833,99], [1920,127],
  ], [[318,430], [714,1042], [1500,1709]]),
)

// The inverted road arches under the submerged hills. A narrow saddle
// separates the stacks from the mouth of the well.
// prettier-ignore
road(-1, 2, 66,
  district('root', 'Underroot', [
    [141,66], [286,147], [429,174], [762,174], [934,249], [1005,249], [1170,382],
    [1316,443], [1379,443], [1540,365], [1612,365], [1813,224], [1920,204],
  ], [[340,513], [687,823], [1190,1430]]),
  district('overflow', 'The Overflow', [
    [126,242], [211,242], [301,194], [489,194], [661,96], [762,96], [905,201],
    [1302,201], [1478,52], [1544,52], [1653,110], [1724,110], [1853,165], [1920,154],
  ], [[143,215], [258,480], [870,1296], [1331,1512]]),
  district('underside', 'The Underside', [
    [125,124], [283,39], [389,39], [554,112], [666,112], [788,56], [882,56],
    [1032,159], [1130,159], [1352,-36], [1443,-36], [1585,-153], [1698,-153], [1920,-76],
  ], [[234,423], [534,703], [1014,1155], [1530,1729]]),
  district('seam', 'The Seam', [
    [108,-76], [220,20], [334,20], [416,28], [475,56], [638,56], [789,-23], [916,-90],
    [1054,-90], [1194,-12], [1283,-12], [1467,99], [1585,99], [1740,24], [1920,24],
  ], [[468,621], [862,1080], [1464,1602], [1756,1882]]),
  district('rainwell', 'The Rainwell', [
    [168,81], [312,81], [436,49], [549,49], [702,128], [904,211], [1034,211], [1214,122],
    [1295,122], [1467,19], [1580,19], [1745,-62], [1827,-62], [1920,-24],
  ], [[164,343], [859,1080], [1441,1611]]),
)

// Across the strait the road continues at sea level, above the vaults.
// The headland stands between two entrances to the tide caves. Beyond
// it, separate roofs bridge a flooded street and the canal runs below.
// prettier-ignore
road(4, 0, -16,
  district('shore', 'Far Shore', [
    [115,31], [345,31], [439,2], [582,-112], [678,-112], [808,-72], [987,19], [1079,19],
    [1165,4], [1289,4], [1459,-69], [1590,-69], [1724,7], [1842,23], [1920,0],
  ], [[976,1294], [1686,1845]]),
  district('coast', 'Forgotten Coast', [
    [112,43], [234,36], [381,72], [510,72], [691,-33], [764,-33], [888,-115], [1144,-115],
    [1228,-80], [1312,-62], [1424,30], [1460,30], [1550,-17], [1664,-17], [1816,26], [1920,4],
  ], [[267,532], [1310,1418], [1650,1802]]),
  district('drowned', 'Drowned City', [
    [175,70], [440,70], [559,5], [700,5], [808,-25], [950,48], [1098,106], [1286,106],
    [1411,51], [1538,51], [1666,-15], [1772,-15], [1920,19],
  ], [[117,539], [707,811], [984,1328], [1644,1798]]),
  district('amber', 'Amberfield Valley', [
    [117,-41], [282,-121], [503,-121], [619,-60], [698,-60], [858,-8], [938,-8],
    [1084,93], [1168,93], [1312,8], [1435,8], [1553,-46], [1655,-46], [1792,20], [1920,37],
  ], [[973,1180]]),
  district('ember', 'Emberwood', [
    [100,37], [251,99], [417,54], [524,-4], [638,-4], [691,37], [770,37], [901,111],
    [1016,111], [1176,-8], [1278,-8], [1434,69], [1550,-18], [1668,-122], [1767,-122], [1920,-88],
  ], [[874,1041], [1298,1455]]),
  district('glass', 'Glass Desert', [
    [142,-159], [224,-159], [354,-115], [442,-115], [598,-161], [712,-161],
    [896,-57], [969,-57], [1148,-185], [1260,-185], [1416,-270], [1495,-270],
    [1640,-166], [1775,-112], [1920,-136],
  ]),
  district('silent', 'Silent City', [
    [110,-72], [237,-72], [359,-149], [483,-96], [669,-96], [782,-69],
    [971,42], [1250,42], [1380,-30], [1515,-30], [1690,-143], [1780,-143], [1920,-76],
  ], [[120,248], [536,706], [921,1264], [1692,1771]]),
  district('basin', 'Starfall Basin', [
    [96,-76], [255,-128], [399,-99], [512,-61], [654,-119], [778,-119], [873,-18],
    [952,33], [1158,148], [1226,148], [1381,96], [1541,8], [1718,-58],
    [1812,-165], [1920,-165],
  ], [[416,566], [1106,1298]]),
)

function stop(site, x, ground, kind, name) {
  const point = { site, x, y: ground.surface(x), ground, kind, name }
  site.stops.push(point)
  site.path.stops.push(point)
  return point
}

function link(a, b) {
  a.to = b
  b.to = a
  crossings.push([a, b])
}

// A side path has its own silhouette. Heights are relative to the ground
// at the west end. Leave a short, level landing inside both ends. Positive
// profiles are cut into the bank. An upper path can support the next tier.
function branch(site, name, points, support, west, east, below) {
  const deck = contour(points, {
    id: name,
    site,
    trail: name,
    below,
    inverted: site.id === 'underside',
    support,
    entrances: [west, east],
    bay: null,
    chasm: null,
  })
  // The ceiling is the underside of a street. Its upper face never
  // catches someone jumping on the valley floor.
  if (deck.inverted) {
    site.ceiling = {
      deck,
      left: deck.left + 24,
      right: deck.right - 24,
      geometry: [contour(points.map(([x, y]) => [x, -y]))],
    }
  } else site.path.geometry.push(deck)
  site.walks.push(deck)
  return deck
}

function walk(id, name, start, end, profile, west, east, tier = 0) {
  const site = districts.get(id)
  const a = site.left + start,
    b = site.left + end
  const support = tier ? site.walks[tier - 1] : site.floor
  const datum = support.surface(a)
  const below = profile[0] > 0
  const points = profile.map((v, i) => [a + 56 + ((b - a - 112) * i) / (profile.length - 1), datum + v])
  points.unshift([a, points[0][1]])
  points.push([b, points.at(-1)[1]])
  return branch(site, name, points, support, west, east, below)
}

// A quay ends at the water. The bay may be much wider than the walking
// surface. Only the inland end has a gangway or a hoist, and the bow always
// points out into the unwalkable part of the bay.
function quay(id, name, exit, bay, profile, access, second = null, tier = 0) {
  const site = districts.get(id)
  const base = tier ? site.walks[tier - 1] : site.floor
  const points = profile.map(([x, y]) => [site.left + x, y])
  const deck = branch(site, name, points, base, access, second, true)
  const x = exit > 0 ? deck.right - 44 : deck.left + 44
  deck.bay = { exit, x, left: site.left + bay[0], right: site.left + bay[1], bridges: [] }
  return deck
}

// Cut the road open over the steps and shallow parts
// of the wharf. Leave stone at the abutments and above deep water. The
// same spans determine the planks seen from above and where Down works.
function footbridges(w) {
  let start
  for (let x = w.left + 36; x <= w.right - 35; x++) {
    const open = x < w.right - 35 && w.surface(x) - w.support.surface(x) <= 225
    if (open) start ??= x
    else if (start != null) {
      w.bay.bridges.push([start, x])
      start = undefined
    }
  }
}

// Each [left, right, drop from deck] flight describes consecutive jumps.
// List the piers, branches or roofs from the top down.

// Only the second hill is hollow. Its old retaining wall climbs back
// to the familiar crest beyond the matching pair of stone barriers.
gallerySteps(
  walk('samehill', 'Echo Tunnel', 746, 1506, [179, 233, 245, 189, 173, 198], 'winch', null),
  1404,
  [
    [1314, 1372, 46],
    [1238, 1288, 91],
    [1177, 1215, 123],
  ],
)

// The centre of the wharf is open. Jump back up on the broken pilings
// or drop straight through the last gap and follow the lanterns east.
const wharf = quay(
  'sunset-lake',
  'Sunken Wharf',
  -1,
  [48, 1906],
  [
    [570, 308],
    [994, 308],
    [1112, 291],
    [1234, 247],
    [1300, 234],
    [1850, 234],
  ],
  null,
  'winch',
)
wharf.bay.bridges.push([1046, 1200])
gallerySteps(wharf, 1272, [
  [1195, 1244, 51],
  [1133, 1171, 102],
  [1064, 1113, 153],
  [983, 1042, 204],
  [897, 951, 251],
])
walk('sunset-lake', 'Lantern Hollow', 1251, 1760, [189, 227, 204, 175, 165], 'vine', null, 1)

// The western ridge ends before the broken bough. A running jump
// reaches Windpine. A shorter leap rolls into the basin at its roots.
walk('whispering-pines', 'Pine Crown', 410, 854, [-125, -125, -125, -109], null, [
  [880, 927, 48],
  [956, 1004, 107],
])
gallerySteps(
  walk('whispering-pines', 'Needle Hollow', 786, 1468, [154, 126, 88, 8, -24, -54], null, 'vine'),
  830,
  [
    [863, 921, 40],
    [945, 998, 77],
  ],
)

// Follow the glider from the western lip or climb the two rulers from
// the east. A missed jump lands on the same unbroken path back.
passage(
  'unfinished',
  'The Paper Sea',
  [
    [2450, -139],
    [2496, -139],
    [2595, -115],
    [2655, -117],
    [2740, -117],
  ],
  false,
  null,
  [
    [2777, 2840, 49],
    [2867, 2937, 99],
  ],
)

// The grain conveyor and the old watercourse both carry on through the
// ruined abbey. Each crossing has one contour per district, sharing a
// level joint for movement, drawing, charting and local save coordinates.
function passage(id, name, knots, below, west = null, east = null) {
  const site = districts.get(id)
  return branch(
    site,
    name,
    knots.map(([x, y]) => [site.left + x, y]),
    site.floor,
    west,
    east,
    below,
  )
}

function continuous(a, b) {
  a.east = b
  b.west = a
}

const chute = 'Grain Chute'
const race = 'Millrace'
// prettier-ignore
const loft = passage('sunset-lake', chute, [
  [4210,-229],[4330,-229],[4490,-196],[4675,-178],[4840,-138],[4910,-138],
], false)
// prettier-ignore
const trestle = passage('sunset-lake', 'Mill Trestle', [
  [4970,-158],[5042,-158],[5210,-216],[5310,-241],[5380,-241],[5490,-210],[5560,-210],
], false)
// prettier-ignore
const ridge = passage('sunset-lake', 'Kiln Arch', [
  [5624,-193],[5690,-193],[5760,-196],
], false)
// prettier-ignore
const abbey = passage('twilight-ruins', 'Abbey Walk', [
  [0,-196],[124,-202],[259,-240],[390,-246],[514,-201],[628,-174],[725,-174],
], false)
// The mill's belts lead over the eaves of the lodge all the way to the abbey.
// The shore road and the water below it carry on under the whole crossing.
// prettier-ignore
const roofline = passage('sunset-lake', 'Abbey Walk', [
  [6810,-281],[6860,-281],[6980,-318],[7130,-337],[7370,-309],[7450,-280],[7580,-196],[7680,-196],[7880,-214],[8100,-247],[8390,-255],[8665,-239],[8830,-194],[8980,-173],[9220,-235],[9410,-211],[9600,-196],
],false)
continuous(roofline, abbey)
// The final broken arch is also reachable from the far side of the tower.
const parapet = passage(
  'twilight-ruins',
  'Belfry Roof',
  [
    [786, -150],
    [858, -150],
    [930, -137],
    [993, -137],
  ],
  false,
)
const tower = walk('twilight-ruins', 'Bell Tower', 1067, 1286, [-220, -220, -224], null, [
  [1307, 1361, 43],
  [1384, 1438, 77],
])
// Each gap can be jumped from either side. The low road catches a miss.

// prettier-ignore
const tail = passage('sunset-lake', race, [
  [3520,212],[3710,212],[3828,180],[3970,103],[4070,81],[4230,126],[4380,126],
  [4580,205],[4700,219],[4870,295],[5082,295],[5230,242],[5380,188],[5500,184],
  [5610,207],[5760,267],[5850,288],[6730,288],[6900,131],[7500,131],[7625,207],[7680,207],[7890,272],[8150,301],[8540,353],[8750,322],[8980,238],[9190,147],[9360,194],[9510,207],[9600,207],
], true, 'winch')
// prettier-ignore
const channel = passage('twilight-ruins', race, [
  [0,207],[110,207],[247,148],[390,108],[556,118],[666,173],[722,173],
  [862,244],[1002,292],[1142,228],[1282,158],[1422,153],[1562,123],[1618,123],
], true)
continuous(tail, channel)
const mill = lakefront(tail.site, tail)
export const grainRoute = [
  loft,
  trestle,
  ridge,
  ...mill.floors.slice(1, 5),
  roofline,
  abbey,
  parapet,
  tower,
]
gallerySteps(tail, 5580, [
  [5614, 5664, 50],
  [5686, 5738, 98],
  [5752, 5792, 146],
  [5807, 5848, 201],
])
const ruins = channel.site
const chainX = ruins.left + 710
link(stop(ruins, chainX, ruins.floor, 'chain', race), stop(ruins, chainX, channel, 'chain', ruins.name))
gallerySteps(channel, 1460, [
  [1378, 1435, 48],
  [1309, 1352, 92],
  [1254, 1291, 133],
])

// Clear the Blue Fault's lip before the first crystal of Prism Falls.
gallerySteps(
  walk('crystal-caverns', 'Mirror Grotto', 120, 915, [205, 255, 264, 225, 211], null, 'winch'),
  381,
  [
    [302, 357, 43],
    [227, 278, 74],
  ],
)
walk(
  'crystal-caverns',
  'Prism Spur',
  1524,
  1895,
  [-157, -157],
  [
    [1447, 1499, 49],
    [1386, 1421, 97],
  ],
  null,
)
// Cross the snow bowl on foot, or take the long way up the east lip.
// The trail doubles back once more to reach the station above the garden.
walk('moonlit-heights', 'Sky Garden', 805, 1560, [-238, -333, -349, -377, -403, -430], null, [
  [1580, 1641, 42],
  [1668, 1734, 88],
])
walk(
  'moonlit-heights',
  'Snow Line',
  1240,
  1480,
  [-130, -130, -158, -162],
  [
    [1175, 1218, 51],
    [1100, 1155, 104],
  ],
  null,
  1,
)
// Take the long jump from the broken west tower to catch the balloon,
// or land a storey lower on the tower and descend into the valley.
walk('observatory', 'Star Rail', 766, 1580, [-166, -166, -142, -174, -217], null, [
  [1608, 1662, 42],
  [1680, 1744, 84],
])
// A missing first arch leaves an open jump from the shoulder of the ridge.
// A short hop follows the path underneath. The last pier has an updraft.
walk('edge', 'Last Viaduct', 386, 1330, [-110, -67, -5, 40, 57], null, 'wind')

walk('marsh', 'Reed Walk', 855, 1482, [-198, -185, -163, -170, -193], null, [
  [1500, 1546, 43],
  [1565, 1599, 84],
  [1613, 1654, 122],
  [1671, 1714, 154],
])
// Three oversized pixels bridge the dip. Missing the jump leaves
// a walk through the miniature landscape at the bottom.
walk('thumbnail', 'Pixel Ridge', 592, 720, [-104, -104], [[472, 556, 52]], [[756, 840, 52]])
walk(
  'canopy',
  'Bough Walk',
  397,
  1810,
  [-198, -215, -249, -282, -290, -290, -269],
  [
    [324, 375, 41],
    [266, 306, 80],
    [199, 243, 121],
    [128, 177, 167],
  ],
  null,
)
walk(
  'canopy',
  'Crown Crossing',
  776,
  1478,
  [-161, -161, -205, -215, -199],
  null,
  [
    [1500, 1550, 42],
    [1573, 1621, 74],
    [1643, 1701, 105],
  ],
  1,
)
walk(
  'canopy',
  'Treetop Landing',
  1018,
  1216,
  [-175, -175, -175, -180],
  [
    [962, 999, 43],
    [906, 947, 87],
    [855, 895, 134],
  ],
  null,
  2,
)
// Wind lifts the player out of the western hollow. The eastern lip is
// a running jump back across open air to the end of the pier.
walk('cloud', 'Cloud Pier', 160, 1040, [-153, -126, -171, -227, -305, -315], 'wind', null)

// The projector skips a frame. The missing section lands over a reel
// near the bottom of the loop and the eastern winch brings the player back.
walk(
  'frames',
  'Opening Reel',
  608,
  866,
  [-178, -178, -153],
  [
    [523, 572, 52],
    [441, 492, 103],
  ],
  null,
)
walk('frames', 'Projection Bridge', 944, 1366, [-338, -310, -314, -292], null, 'winch')

// The maintenance arms turn back over the mast. The return winch is
// outside the last jump, with a level walk back to the Harbour lift.
walk(
  'deadair',
  'Relay Mast',
  865,
  1487,
  [-215, -245, -310, -310, -310],
  [
    [783, 826, 43],
    [704, 747, 87],
    [614, 667, 131],
  ],
  'winch',
)
walk(
  'deadair',
  'Aerial',
  973,
  1167,
  [-270, -270],
  null,
  [
    [1198, 1249, 44],
    [1271, 1320, 90],
    [1352, 1407, 137],
  ],
  1,
)

// Each break in the track is an actual gap between carriages. The
// western ridge and the east luggage stacks lead onto opposite ends.
walk('sleeper', 'Night Coach', 306, 540, [-145, -145], null, null)
walk('sleeper', 'Carriage Roofs', 616, 1068, [-268, -268], null, null)
walk('sleeper', 'Mail Coach', 1148, 1478, [-150, -150], null, [
  [1505, 1552, 42],
  [1580, 1633, 86],
])

// The ballast crest is the takeoff for the express siding. The main
// railway drops away below it before the station's first trestle.
walk('rail', 'Signal Box', 622, 950, [-114, -114], null, null)

// Enter from the western cornice or climb out of the sheltered basin
// by the Jetstream. Turn back on the ice to reach the summit train.
walk('frost', 'Ice Shelf', 272, 962, [-141, -141, -143, -161, -214, -244, -247], null, [
  [992, 1034, 48],
  [1052, 1108, 93],
])
walk(
  'frost',
  'Glass Summit',
  519,
  756,
  [-143, -157, -173, -185, -205],
  [
    [440, 484, 46],
    [377, 424, 93],
  ],
  null,
  1,
)

// The two cuts emerge east of the clay wall and pipe collars. Leave
// enough open ceiling to drop straight past the shelves on the return.
gallerySteps(walk('burrows', 'Root Hollow', 1050, 1760, [181, 239, 277, 319, 309], 'vine', null), 1670, [
  [1579, 1632, 52],
  [1497, 1554, 94],
])
gallerySteps(
  walk('waterworks', 'Pump Gallery', 148, 876, [154, 154, 169, 160, 159], 'ladder', null),
  812,
  [
    [728, 780, 52],
    [641, 702, 94],
  ],
)
quay(
  'waterworks',
  'Lockside',
  -1,
  [895, 1915],
  [
    [1300, 380],
    [1670, 380],
    [1750, 343],
    [1870, 343],
  ],
  null,
  'winch',
)
walk(
  'undercroft',
  'Chimney Row',
  397,
  1278,
  [-132, -132, -91, -91, -84, -58],
  [
    [328, 372, 43],
    [265, 308, 78],
  ],
  [
    [1305, 1359, 46],
    [1390, 1451, 87],
  ],
)
// Two prints hang above the flat darkroom floor. Light comes in over
// the entrance shelves and the old film lift at the opposite end.
gallerySteps(walk('still', 'The Darkroom', 1138, 1660, [147, 151, 154, 121, 79], null, 'winch'), 1196, [
  [1226, 1269, 54],
  [1290, 1340, 99],
])
// The high platform stands apart from the haul line. Below the track
// the second gallery bends back towards the lake and its waiting cart.
gallerySteps(
  walk('mines', 'Crystal Deep', 432, 1784, [209, 324, 296, 263, 287, 335], 'winch', null),
  1710,
  [
    [1622, 1679, 51],
    [1533, 1597, 98],
  ],
)
walk('mines', 'Echo Fault', 612, 1520, [175, 197, 168, 168, 197], 'chain', 'winch', 1)
// A long chasm opens west of the last walking surface. The track carries
// on over the water, but there is no path across the lake.
const grotto = districts.get('mines')
const basin = grotto.walks[1]
const shore = branch(
  grotto,
  'Resonance Lake',
  [
    [909, 830],
    [1080, 830],
    [1175, 807],
    [1304, 750],
    [1361, 750],
  ].map(([x, y]) => [grotto.left + x, y]),
  basin,
  null,
  'chain',
  true,
)
shore.chasm = grotto.left + 30
walk('mines', 'Ore Siding', 79, 207, [-134, -134], null, [
  [226, 265, 42],
  [285, 326, 80],
])
// The train heads out over the broken colonnade. On the other side
// the choir stalls lean down towards the top of the retaining wall.
walk(
  'silent',
  'Choir Loft',
  782,
  1326,
  [-238, -238, -181, -113, -94],
  [
    [691, 750, 43],
    [609, 663, 84],
    [532, 578, 126],
    [476, 519, 161],
  ],
  null,
)
walk(
  'clockwork',
  'Balance Beam',
  493,
  1718,
  [-151, -151, -178, -219, -219],
  [
    [415, 466, 40],
    [360, 399, 82],
    [303, 344, 124],
    [240, 288, 162],
  ],
  null,
)
walk(
  'clockwork',
  'Escapement',
  806,
  1541,
  [-174, -174, -202, -202],
  null,
  [
    [1551, 1587, 43],
    [1596, 1642, 80],
  ],
  1,
)
walk('clockwork', 'Crown Wheel', 922, 1370, [-178, -178], 'winch', null, 2)
// The tunnel itself bends down through the taproot. Across the valley,
// a hoist occupies the sheltered end of the wharf. The open run beside
// it lets a traveller drop straight onto the approach to the boat.
const spillway = quay(
  'overflow',
  'Spillway',
  1,
  [96, 1510],
  [
    [132, 524],
    [241, 524],
    [399, 592],
    [490, 592],
    [597, 563],
    [728, 579],
    [1038, 579],
  ],
  'winch',
)
spillway.bay.bridges.push([spillway.site.left + 168, spillway.site.left + 480])

// An easy first stretch upside down gives way to a pair of arches
// echoing the valley. The inverted route remains walkable end to end.
walk(
  'underside',
  'Ceiling Road',
  270,
  1650,
  [-172, -172, -212, -270, -270, -190, -157, -238, -350, -393, -393],
  'wind',
  'chain',
)
walk(
  'seam',
  'Upper Stacks',
  416,
  1222,
  [-151, -151, -235, -296, -296, -229, -229],
  [
    [334, 398, 45],
    [248, 307, 93],
  ],
  [
    [1240, 1285, 49],
    [1302, 1340, 101],
    [1352, 1402, 150],
    [1428, 1464, 200],
    [1480, 1542, 250],
  ],
)

// Follow the water east across the intake, ride the hoist down and
// double back through the pools. The last fall opens onto the ferry.
gallerySteps(
  walk('rainwell', 'The Intake', 185, 1730, [182, 182, 247, 300, 300, 205, 156, 156], null, 'chain'),
  237,
  [
    [276, 327, 45],
    [352, 409, 90],
    [431, 491, 136],
  ],
)
walk('rainwell', 'Basalt Pools', 372, 1490, [173, 173, 224, 268, 268, 212, 157], null, 'winch', 1)
const spring = quay(
  'rainwell',
  'The Spring',
  1,
  [404, 1620],
  [
    [446, 742],
    [563, 742],
    [734, 811],
    [1236, 811],
  ],
  'chain',
  null,
  2,
)
spring.bay.bridges.push([spring.site.left + 482, spring.site.left + 810])
// The ferry faces open water. Inland, the broken stacks climb past
// the headland to a second opening beyond the rocks.
const tide = quay(
  'coast',
  'Tide Caves',
  1,
  [366, 1896],
  [
    [429, 249],
    [628, 269],
    [852, 306],
    [1086, 355],
    [1478, 355],
  ],
  'chain',
)
tide.bay.bridges.push([tide.site.left + 1288, tide.site.left + 1443])
gallerySteps(tide, 1430, [
  [1317, 1380, 43],
  [1221, 1285, 84],
  [1127, 1192, 116],
  [1044, 1095, 151],
  [955, 1018, 189],
  [873, 931, 231],
])

const bells = quay(
  'drowned',
  'Bell Quay',
  -1,
  [65, 1610],
  [
    [524, 403],
    [1054, 403],
    [1228, 363],
    [1414, 294],
    [1550, 294],
  ],
  null,
)
bells.bay.bridges.push([bells.site.left + 1412, bells.site.left + 1515])
gallerySteps(bells, 1490, [
  [1407, 1458, 49],
  [1336, 1388, 98],
  [1263, 1318, 146],
  [1177, 1234, 194],
  [1080, 1150, 241],
  [991, 1053, 294],
])
walk(
  'amber',
  'Mill Loft',
  469,
  819,
  [-154, -154, -152, -149, -146],
  [
    [402, 446, 31],
    [339, 380, 71],
    [283, 323, 103],
  ],
  null,
)
// The old high street survives as a single bridge over the flooded
// square. Only the broken roofs on either side reach its ends.
walk(
  'drowned',
  'Old Waterline',
  950,
  1418,
  [-235, -235],
  [
    [855, 918, 38],
    [750, 822, 82],
    [643, 716, 103],
    [554, 611, 139],
  ],
  [
    [1452, 1514, 39],
    [1549, 1627, 76],
    [1662, 1728, 119],
  ],
)
walk(
  'ember',
  'Cinder Ridge',
  188,
  880,
  [-186, -243, -264, -227, -204],
  [
    [139, 176, 48],
    [91, 126, 98],
  ],
  null,
)

// The low sand curls under a broken seam of glass. The two wider
// crystals give the player a pause before the last jump to the cart.
walk(
  'glass',
  'Kiln Siding',
  1260,
  1530,
  [-228, -228],
  [
    [1174, 1226, 39],
    [1061, 1146, 78],
    [966, 1019, 101],
    [872, 926, 145],
    [758, 841, 162],
    [650, 720, 201],
  ],
  null,
)
// Both lips of the crater are launch points. The path carries a missed
// jump down into the bowl and winds back up behind the balloon.
walk('basin', 'Meteor Rim', 863, 1718, [-118, -150, -176, -164, -156], null, null)

// The mooring line ends on the upper loading dock. The three cargo
// stacks offer a return from the east without having to cross the line.
walk('harbour', 'High Dock', 1298, 1540, [-125, -125], null, [
  [1568, 1624, 43],
  [1650, 1708, 87],
  [1734, 1796, 127],
])

// The Still's lift comes up through the bed of an intertidal cave.
// Its blowhole reaches the underside of the boardwalk.
walk('shore', 'Salt Cove', 72, 452, [165, 165, 184, 184, 153], null, null)

// A station has a level centre and meets the original contour again
// before the next decision. Both drawing and collision use these points.
function level(ground, center, flat) {
  const anchor = ground.surface(center)
  const original = new Map(ground.points)
  if (
    ground.surface(center - flat) === anchor &&
    ground.surface(center + flat) === anchor &&
    ground.points.every(([x, y]) => Math.abs(x - center) > flat || y === anchor)
  )
    return
  const xs = [...new Set([...original.keys(), center - flat, center + flat])]
  const berth = xs
    .sort((u, v) => u - v)
    .map((u) => {
      const distance = Math.abs(u - center)
      const shoulder = u < center ? center - ground.points[1][0] : ground.points.at(-2)[0] - center
      const weight = Math.min(
        1,
        Math.max(0, (distance - flat) / Math.max(1, Math.min(86, shoulder - flat))),
      )
      // Keep untouched contour knots exact, especially the two joints
      // shared with neighbouring districts.
      const y = original.get(u) ?? ground.surface(u)
      return [u, weight === 1 ? y : anchor + (y - anchor) * weight]
    })
  ground.points.splice(0, original.size, ...berth)
  const heights = berth.map(([, y]) => y)
  ground.top = Math.min(...heights)
  ground.bottom = Math.max(...heights)
}

// A side stop uses the second path itself as the boarding surface.
function crossing(kind, vista, from, a, to, b, ...branches) {
  const station = (id, x, destination) => {
    const site = districts.get(id)
    const ground = branches.includes(id)
      ? site.walks.at(-1)
      : (site.walks.find((w) => branches.includes(w.trail)) ?? site.floor)
    const center = site.left + x
    level(ground, center, 44)
    const endpoint = stop(site, center, ground, kind, districts.get(destination).name)
    endpoint.vista = vista
    return endpoint
  }
  const west = station(from, a, to)
  const east = station(to, b, from)
  // The exposed end of a pier or railway determines the direction of
  // travel. A deeper district can be reached by sailing east or west.
  west.exit = 1
  east.exit = -1
  link(west, east)
}

function ferry(vista, from, to) {
  function moor(id, destination) {
    const site = districts.get(id)
    const deck = site.walks.find((w) => w.bay)
    const point = stop(site, deck.bay.x, deck, 'ferry', districts.get(destination).name)
    point.vista = vista
    point.exit = deck.bay.exit
    return point
  }
  link(moor(from, to), moor(to, from))
}

// Long rides cross stretches that cannot be walked. Each road also has
// quiet stretches where the only way forward is to follow the landscape.
crossing('balloon', 'mills', 'samehill', 72, 'thumbnail', 72)
crossing('lift', 'hearths', 'whispering-pines', 1520, 'burrows', 72)
crossing('balloon', 'airship', 'sunset-lake', 360, 'harbour', 660)
ferry('wreck', 'sunset-lake', 'coast')
crossing('lift', 'millrace', 'sunset-lake', 1422, 'waterworks', 1111, 'Lantern Hollow')
crossing('cart', 'ore', 'glass', 1486, 'mines', 123, 'Kiln Siding', 'Ore Siding')
crossing('train', 'trestle', 'rail', 906, 'moonlit-heights', 1364, 'Signal Box', 'Snow Line')
crossing('lift', 'wheels', 'shore', 184, 'still', 776, 'Salt Cove')
crossing('train', 'plans', 'unfinished', 3778, 'frost', 563, 'Glass Summit')
crossing('balloon', 'paper', 'canopy', 1130, 'blank', 72, 'canopy')
crossing('lift', 'signal', 'harbour', 1460, 'deadair', 1692, 'High Dock')
crossing('lift', 'roots', 'marsh', 1818, 'root', 72)
ferry('falls', 'waterworks', 'overflow')
crossing('cart', 'archive', 'seam', 1178, 'mines', 953, 'Upper Stacks', 'Resonance Lake')
crossing('train', 'beacon', 'clockwork', 1326, 'silent', 826, 'Crown Wheel', 'Choir Loft')
ferry('bells', 'rainwell', 'drowned')
crossing('balloon', 'constellation', 'basin', 1644, 'observatory', 970, 'Meteor Rim', 'Star Rail')

// These are continuous playable spaces between roads. All coordinates in a
// climb use the lower road's frame, including the upper bridge. One surface
// spans the whole trunk every few jumps, catching a missed landing. In
// between, the branches follow the light and the rock follows the fault.
function ascent(kind, name, foot, lip, spur, terraces, forks = []) {
  const [base, x, branch] = foot,
    [peak, u] = lip
  const low = districts.get(base),
    high = districts.get(peak)
  const deck = branch ? low.walks.find((w) => w.trail === branch) : low.floor
  const bottom = stop(low, low.left + x, deck, kind, high.name)
  const top = stop(high, high.left + u, high.floor, kind, low.name)
  // The gap in the railing and the drop through the deck share an edge.
  top.opening = 92
  level(deck, bottom.x, 143)
  level(high.floor, top.x, 143)
  const route = { kind, name, bottom, top, ledges: [], left: bottom.x - 136, right: bottom.x + 136 }
  bottom.climb = top.climb = route
  bottom.to = top
  top.to = bottom
  function perch(y, center = 0, radius = 140) {
    const x = bottom.x + center
    return contour(
      [
        [x - radius, y],
        [x + radius, y],
      ],
      {
        id: 'perch',
        site: low,
        trail: name,
        climb: route,
        wide: center === 0,
        rest: route.perches.length,
      },
    )
  }
  // Each row charts the rise, offset from the shaft and half-width of a
  // foothold. A single number spans the shaft. Only wind and living caps
  // can lift the traveller higher than a normal jump.
  route.perches = []
  let y = bottom.y
  for (const [rise, center, radius] of terraces) {
    if (rise > 64) route.ledges.at(-1).lift = rise
    y -= rise
    const shelf = perch(y, center, radius)
    route.ledges.push(shelf)
    route.perches.push(shelf)
  }
  // The second line on the other wall rejoins the next broad landing.
  // Number it after the direct route, keeping the same rest IDs both ways.
  const landings = route.ledges.filter((s) => s.wide)
  for (const [index, ...steps] of forks) {
    let level = landings[index].top
    for (const [rise, center, radius] of steps) {
      level -= rise
      route.perches.push(perch(level, center, radius))
    }
  }
  route.cap = contour(
    [
      [route.left - 8, y - 50],
      [route.right + 8, y - 50],
    ],
    { id: 'lip', site: high },
  )
  route.height = bottom.y - route.cap.top
  route.dx = top.x - bottom.x
  route.dy = top.y - route.cap.top
  // A resting shelf opens onto a walk across the face of the climb.
  // Both contours meet exactly, including when returning from the vista.
  const [side, index, ...profile] = spur
  const rest = landings[index]
  const start = side < 0 ? rest.left : rest.right
  const points = profile.map((dy, i) => [start + side * i * 64, rest.top + dy])
  const end = points.at(-1)[0]
  route.lookout = contour(side < 0 ? points.reverse() : points, {
    id: 'lookout',
    site: low,
    trail: name,
    climb: route,
    side,
    resting: rest,
    end,
  })
  route.reach = {
    left: side < 0 ? end + 9 : route.left,
    right: side > 0 ? end - 9 : route.right,
  }
  route.geometry = [deck, ...route.perches, route.lookout, route.cap]
  // The first ledge can be reached by an ordinary jump on the road.
  low.path.geometry.push(route.ledges[0])
  ascents.push(route)
}

// Windpine spirals out along one arm, then back across the trunk. The
// lowest and highest whorls are broad. Small forks carry the middle run.
// prettier-ignore
ascent(
  'vineway',
  'Windpine',
  ['whispering-pines', 613, 'Pine Crown'],
  ['canopy', 1042],
  [-1, 2, 0, -6, -22, -29, -22, -14, -14],
  [
    [50, 35, 63], [47, 97, 37], [54, 29, 40], [46, -65, 47], [53],
    [54, -83, 47], [49, -13, 36], [48, 78, 45], [53],
    [49, 96, 36], [53, 20, 32], [52, -58, 33], [47, -103, 29], [54],
    [51, 76, 46], [49, -19, 37], [53, -95, 34], [51],
    [52, -70, 46], [49, 21, 34], [49, 101, 31], [53],
    [54, 43, 60], [48, -54, 54], [53],
  ],
)

// Three plumes carry jumps through clear air. Cloud banks beneath the
// ice are close enough to steer away and come back before committing.
// prettier-ignore
ascent(
  'draft',
  'The Jetstream',
  ['cloud', 697, 'Cloud Pier'],
  ['frost', 1265],
  [1, 2, 0, 8, 19, 9, -9, -23, -23],
  [
    [50, -40, 68], [47, 53, 54], [151],
    [51, 85, 43], [46, -9, 46], [53, -86, 41], [51],
    [54, -66, 54], [188],
    [48, -95, 37], [52, -22, 39], [49, 73, 46], [52],
    [52, 86, 42], [46, -10, 55], [161],
    [53, -72, 49], [47, 26, 34], [52, 98, 32], [50],
  ],
)

// Two ore chutes divide at the first and fifth transfer decks. The
// maintenance ledges take four lower jumps beside three taller ones.
// prettier-ignore
ascent(
  'haul',
  'The Blue Fault',
  ['mines', 1060],
  ['crystal-caverns', 1190],
  [1, 3, 0, 0, 0, 12, 24, 24],
  [
    [51, 31, 59], [50, -58, 46], [54],
    [55, -54, 34], [55, -101, 28], [55, -45, 31], [55],
    [47, 97, 33], [51, 12, 31], [49, -81, 41], [48, 10, 37], [53],
    [50, -47, 37], [47, 51, 32], [46, -49, 32], [47, 47, 37], [54],
    [52, -80, 52], [46, 19, 34], [53, 92, 39], [52],
    [55, 81, 32], [55, 41, 29], [55, 99, 30], [55],
    [46, -95, 32], [50, -12, 46], [46, 85, 43], [50, 3, 32], [52],
  ],
  [
    [0, [43, 95, 36], [45, 53, 35], [43, 97, 33], [44, 51, 38]],
    [4, [43, -57, 39], [44, -96, 36], [45, -52, 37], [44, -91, 39]],
  ],
)

// The first mushroom teaches the spring above a broad catch. Later
// caps throw you diagonally to the opposite root before the next rest.
// prettier-ignore
ascent(
  'taproot',
  'Rootfall',
  ['root', 608],
  ['burrows', 539],
  [-1, 2, 0, 10, 34, 51, 58, 58],
  [
    [52, -39, 67], [49, 51, 47], [119],
    [52, -81, 46], [49, 9, 45], [51, 91, 39], [53],
    [51, 65, 49], [135, -56, 54], [52],
    [48, 92, 38], [49, -2, 47], [108, -92, 41], [50],
    [53, -77, 51], [129, 55, 56], [50],
    [50, 59, 56], [48, -38, 45], [52, -95, 35], [52],
  ],
)

// Cut between two banks of falls. The sheltered way stays against the
// rock. Isolated crystals on the other bank climb in longer bounds.
// prettier-ignore
ascent(
  'prism',
  'Prism Falls',
  ['crystal-caverns', 1691, 'Prism Spur'],
  ['moonlit-heights', 200],
  [-1, 2, 0, -11, -12, -7, 3, 5, 5],
  [
    [51, -40, 68], [53, -97, 34], [48, -9, 48], [51, 75, 48], [53],
    [53, 54, 38], [54, 93, 36], [51, 43, 31], [52],
    [49, -91, 41], [52, -14, 33], [51, 73, 36], [50],
    [52, 93, 37], [53, 17, 38], [49, -76, 40], [54],
    [52, -87, 44], [53, -45, 32], [52, -101, 29], [53],
    [48, 93, 38], [50, 2, 39], [48, -89, 41], [54],
  ],
  [
    [0, [52, -98, 35], [52, -48, 35], [52, -88, 43]],
    [3, [53, 51, 37], [52, 97, 35], [53, 54, 38]],
  ],
)

// A full jump rises 62 pixels. Size each optional outcrop from the highest
// point under its lip, leaving room for a walker and an unbroken low route.
// Both outside ledges are within jumping height from the approach.
function shelves(id, ...sections) {
  const site = districts.get(id)
  for (const [from, to, headroom] of sections) {
    const left = site.left + from,
      right = site.left + to
    const floor = site.floor
    const highest = Math.min(
      floor.surface(left - 10),
      floor.surface(right + 10),
      ...floor.points.filter(([x]) => x >= left - 10 && x <= right + 10).map(([, y]) => y),
    )
    const top = highest - headroom
    const shelf = contour(
      [
        [left, top],
        [right, top],
      ],
      { site, id: 'shelf' },
    )
    site.shelves.push(shelf)
    site.path.geometry.push(shelf)
  }
}

shelves('blank', [408, 486, 51], [552, 617, 99], [684, 758, 51])
shelves(
  'unfinished',
  [357, 456, 52],
  [502, 577, 83],
  [620, 682, 182],
  [739, 810, 144],
  [862, 918, 78],
  [973, 1074, 52],
)
shelves('shore', [985, 1061, 52], [1101, 1165, 73], [1199, 1264, 52])

// One-way platforms and deliberate crossings leave the supporting path
// continuous. No change of route is triggered by walking past an entrance.
function entrance(site, deck, type, side) {
  if (type === null) return
  const ground = deck.support
  if (Array.isArray(type)) return flight(site, { deck, side }, ground, type)
  const x = side < 0 ? deck.left + 44 : deck.right - 44
  link(stop(site, x, ground, type, deck.trail), stop(site, x, deck, type, ground.trail ?? site.name))
}

dig(districts, branch)

// A hoist needs a level sill at both ends before placing the boarding points.
for (const site of districts.values()) {
  highPaths(site, branch)
  function prepareWalk(w) {
    for (const [i, kind] of w.entrances.entries()) {
      if (kind !== 'winch') continue
      const x = i === 0 ? w.left + 44 : w.right - 44
      level(w.support, x, 26)
      level(w, x, 26)
    }
  }
  function connectWalk(deck) {
    entrance(site, deck, deck.entrances[0], -1)
    entrance(site, deck, deck.entrances[1], 1)
    if (deck.bay) footbridges(deck)
  }
  site.walks.forEach(prepareWalk)
  site.walks.forEach(connectWalk)
  // Append a new descent after the older landings on the same road.
  passages(site, branch)
  if (site.town?.below) {
    prepareWalk(site.town.below)
    connectWalk(site.town.below)
  }
  site.depth = Math.ceil(Math.max(site.floor.bottom, ...site.walks.map((w) => w.bottom))) + 250
}

obstacles(districts)
routesThrough(districts)
grounds(districts)
openPlaces(districts)
connectSecrets(districts)
for (const site of districts.values()) {
  layStreets(site, (s, x, low, high) => {
    level(low, x, 24)
    level(high, x, 24)
    const bottom = stop(s, x, low, 'winch', high.trail)
    const top = stop(s, x, high, 'winch', low.trail ?? s.name)
    bottom.to = top
    top.to = bottom
  })
}

settle(districts)
hangHouses(districts.get('underside'))
for (const site of districts.values()) expeditions(site)
risingWater(districts)
burrow(districts)
ridges(districts)
excavate(districts)
connectLife(districts)
for (const { town, journey, floor } of districts.values()) {
  town.layers = tiered(town.decks, floor)
  journey.layers = tiered(journey.decks, floor)
}

export const lake = districts.get('sunset-lake')
// Leave open sky between the bakery eaves and the first digit of the title.
export const spawn = 802

export function districtAt(path, x) {
  return path.sites.find((site) => x < site.right) ?? path.sites.at(-1)
}
