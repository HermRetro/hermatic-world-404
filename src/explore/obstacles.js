import { box, contour } from '@hermretro/hermatic-engine/physics/collision'
import { drift } from '../lands/kit/paint/raster.js'

// A fractured outcrop has a shoulder where it meets the path. Its crown
// is an actual contour, so the traveller's feet follow every change of grade.
const natural = new Set(['rock', 'ballast', 'crystal', 'clay', 'ice', 'basalt', 'root'])
function crest(left, right, y, material) {
  if (!natural.has(material))
    return [
      [left, y],
      [right, y],
    ]
  const n = material === 'basalt' ? 3 : 7
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n
    const x = Math.round(left + (right - left) * u)
    const recess = drift(x / 17, 27) * 2 + Math.abs(u - 0.5) ** 3 * 36
    return [x, y + Math.round(recess)]
  })
}

// A wall is solid from its crest to the bank. The smaller landings can be
// approached from underneath. A miss leaves a walk back to the first one.
// Heights are in the same frame as the profiles, including on steep grades.
export function obstacles(districts) {
  function ridge(id, material, ...parts) {
    const site = districts.get(id)
    const pieces = parts.map(([a, z, y, open]) => {
      const left = site.left + a,
        right = site.left + z
      const points = crest(left, right, y, material)
      const props = { site, material, id: open ? 'foothold' : 'wall' }
      const surface = contour(points, props)
      if (open) return surface
      const floor = site.floor
      const base = Math.max(
        floor.surface(left),
        floor.surface(right),
        ...floor.points.filter(([x]) => x > left && x < right).map(([, v]) => v),
      )
      return box(left, surface.top, right, Math.ceil(base) + 1, {
        ...props,
        points,
        surface: surface.surface,
      })
    })
    site.obstacles.push({ left: pieces[0].left, right: pieces.at(-1).right, pieces })
    site.path.geometry.push(...pieces)
  }

  // The loop of film and the damaged sleeper car have a way over the top.
  ridge('blank', 'paper', [540, 632, -61])
  ridge(
    'frames',
    'film',
    [805, 857, 87, true],
    [874, 931, 51, true],
    [954, 1039, 7],
    [1065, 1112, 48, true],
    [1127, 1178, 58, true],
  )
  ridge(
    'sleeper',
    'cargo',
    [496, 560, -44],
    [560, 614, -80],
    [614, 666, -122],
    [689, 736, -84, true],
    [751, 793, -60, true],
  )
  ridge('rail', 'ballast', [361, 423, -301], [423, 545, -333], [545, 590, -292])
  ridge('frost', 'ice', [470, 527, -277], [527, 614, -319], [614, 724, -350])

  ridge(
    'thumbnail',
    'paper',
    [1104, 1168, -87],
    [1168, 1232, -127],
    [1232, 1296, -166],
    [1296, 1360, -127],
    [1360, 1424, -87],
  )
  // The broken upper boughs leave a pass under the Windpine landing.
  ridge(
    'canopy',
    'root',
    [600, 655, -30, true],
    [674, 721, -63, true],
    [739, 808, -108],
    [808, 890, -70],
  )
  ridge(
    'harbour',
    'cargo',
    [866, 940, -291],
    [940, 1017, -335],
    [1017, 1089, -379],
    [1089, 1136, -334],
    [1136, 1188, -292],
  )
  ridge('cloud', 'rock', [424, 488, -23], [488, 547, -68], [547, 641, -24])
  ridge('moonlit-heights', 'ice', [721, 790, 111], [790, 873, 69], [873, 933, 103])

  // The first split timber is low enough for a short hop. The broken
  // retaining wall farther up the shore can be passed under via the wharf.
  ridge('samehill', 'stone', [330, 403, 11], [403, 484, -29], [484, 550, -57])
  ridge('samehill', 'stone', [965, 1038, 24], [1038, 1119, -16], [1119, 1185, -44])
  ridge('marsh', 'wood', [966, 1041, 62, true], [1066, 1153, 19], [1172, 1220, 57, true])
  ridge(
    'whispering-pines',
    'root',
    [1015, 1089, -22, true],
    [1103, 1161, -65, true],
    [1182, 1257, -109],
    [1257, 1345, -126],
  )
  ridge('sunset-lake', 'wood', [947, 1034, 19])
  ridge('sunset-lake', 'stone', [1490, 1537, -77], [1537, 1608, -122], [1608, 1650, -83])
  // Jump the last point of shore before the long view, clear two broken
  // lock gates on the approach, and cross the buried foot of the abbey.
  ridge('sunset-lake', 'rock', [2047, 2115, -81])
  ridge('sunset-lake', 'wood', [3268, 3318, -43], [3318, 3371, -89], [3371, 3424, -56])
  ridge('sunset-lake', 'stone', [4634, 4726, 6])
  ridge('sunset-lake', 'stone', [5250, 5301, -41], [5301, 5352, -88], [5352, 5403, -48])
  ridge(
    'twilight-ruins',
    'brick',
    [819, 864, 0, true],
    [885, 926, -46, true],
    [945, 1019, -86],
    [1042, 1090, -42, true],
    [1108, 1162, -18, true],
  )
  ridge(
    'crystal-caverns',
    'crystal',
    [545, 610, -19],
    [610, 696, -68],
    [696, 766, -105],
    [766, 811, -79],
  )
  ridge(
    'observatory',
    'brick',
    [436, 521, -307],
    [521, 601, -349],
    [601, 704, -394],
    [704, 760, -351],
    [760, 822, -306],
  )
  ridge(
    'unfinished',
    'paper',
    [1141, 1192, -28],
    [1192, 1246, -73],
    [1246, 1326, -103],
    [1326, 1388, -69],
    [1388, 1461, -25],
  )

  // The stack is a low crossing beneath the paper glider.
  ridge('unfinished', 'paper', [2375, 2435, 90], [2435, 2486, 43], [2486, 2550, 86])
  ridge('unfinished', 'paper', [3310, 3394, -185])

  // The cellar, sluice, flooded roofs and well all have parallel passages.
  ridge('burrows', 'clay', [1186, 1249, -14], [1249, 1363, -58], [1363, 1422, -14], [1422, 1460, 31])
  ridge(
    'waterworks',
    'pipe',
    [375, 456, 19],
    [456, 542, -21],
    [550, 611, 22, true],
    [624, 679, 60, true],
  )
  ridge(
    'undercroft',
    'brick',
    [809, 866, 75, true],
    [882, 947, 33, true],
    [971, 1038, -11],
    [1038, 1119, 33],
    [1119, 1153, 62],
  )
  ridge('mines', 'crystal', [647, 696, 156, true], [721, 784, 113], [801, 851, 157, true])
  ridge(
    'clockwork',
    'metal',
    [834, 899, 131, true],
    [913, 963, 97, true],
    [985, 1032, 61, true],
    [1041, 1121, 30],
    [1138, 1195, 71, true],
    [1219, 1288, 107, true],
    [1303, 1345, 123, true],
  )
  ridge('still', 'stone', [328, 431, 22])
  ridge('root', 'root', [222, 270, 62], [270, 340, 26], [361, 413, 74, true], [437, 489, 121, true])
  ridge('root', 'root', [1170, 1234, 330, true], [1266, 1350, 283], [1378, 1452, 335, true])
  ridge(
    'overflow',
    'root',
    [911, 960, 147, true],
    [974, 1045, 106, true],
    [1073, 1134, 62],
    [1134, 1196, 103],
    [1217, 1274, 149, true],
  )
  ridge('underside', 'rock', [483, 543, 30, true], [566, 632, -11], [651, 713, 36, true])
  ridge('seam', 'books', [535, 618, 11], [618, 699, -30], [699, 764, -55])
  ridge(
    'rainwell',
    'basalt',
    [783, 848, 115, true],
    [865, 912, 72, true],
    [930, 1001, 27],
    [1001, 1070, 73],
    [1070, 1129, 116],
  )

  // The beaches leave long sightlines between the inhabited bluffs.
  ridge('coast', 'rock', [970, 1024, -163], [1024, 1107, -208], [1107, 1188, -163], [1188, 1278, -116])
  ridge(
    'drowned',
    'brick',
    [1017, 1077, 27, true],
    [1092, 1167, -6],
    [1167, 1246, -50],
    [1262, 1326, -4, true],
    [1343, 1399, 3, true],
  )
  ridge('amber', 'straw', [1306, 1379, -31], [1379, 1450, -62], [1450, 1515, -70])
  ridge('ember', 'root', [406, 450, 16], [450, 489, -25], [489, 570, -65], [570, 641, -36])
  ridge(
    'silent',
    'stone',
    [1202, 1260, -8, true],
    [1274, 1336, -53],
    [1336, 1391, -92],
    [1391, 1460, -136],
    [1460, 1530, -174],
    [1530, 1606, -145],
  )

  // A second line of broken silhouettes in the long approaches. The
  // trailing edge follows the grade on the far side of each obstruction.
  ridge('deadair', 'metal', [943, 993, -39], [993, 1060, -82], [1060, 1126, -68])
  ridge('deadair', 'pipe', [3554, 3604, -235], [3604, 3649, -277], [3649, 3696, -250])
  ridge('blank', 'paper', [1490, 1558, -82], [1558, 1614, -122], [1614, 1670, -104])
  ridge('frames', 'film', [2973, 3028, 26, true], [3048, 3115, -6], [3115, 3174, 20])
  ridge('sleeper', 'cargo', [2844, 2913, -270], [2913, 3036, -308], [3036, 3086, -265])
  ridge(
    'rail',
    'ballast',
    [1398, 1450, -303],
    [1450, 1515, -344],
    [1515, 1567, -381],
    [1567, 1621, -342],
    [1621, 1674, -335],
  )
  ridge('frost', 'ice', [3046, 3096, -436], [3096, 3166, -471], [3166, 3237, -430])
  ridge('canopy', 'root', [3187, 3231, -53], [3251, 3308, -94], [3325, 3360, -64, true])
  ridge('harbour', 'cargo', [2958, 3014, -89], [3014, 3097, -125])
  ridge('cloud', 'rock', [2780, 2840, 24], [2840, 2922, -17], [2922, 2987, 19])
  ridge('observatory', 'stone', [3715, 3775, -349], [3775, 3848, -392], [3848, 3914, -345])
  ridge('edge', 'crystal', [2154, 2221, 43], [2221, 2289, 3], [2289, 2341, 39], [2341, 2370, 65])
  ridge('edge', 'stone', [3008, 3068, 86], [3068, 3142, 131])
  ridge('marsh', 'wood', [3148, 3228, 67], [3228, 3279, 32], [3279, 3331, 75])
  ridge('twilight-ruins', 'brick', [2872, 2926, -65], [2926, 3015, -109], [3015, 3093, -118])
  ridge('crystal-caverns', 'crystal', [3054, 3113, 269])
  ridge('burrows', 'clay', [2672, 2736, 158], [2736, 2814, 175])
  ridge('waterworks', 'pipe', [3061, 3120, 24], [3120, 3176, 68], [3176, 3225, 125])
  ridge('undercroft', 'brick', [3086, 3166, 124], [3166, 3238, 83], [3238, 3284, 121])
  ridge('still', 'rock', [1793, 1849, 33], [1849, 1917, 65], [1917, 1962, 110])
  ridge('overflow', 'root', [3508, 3572, 192], [3572, 3629, 152], [3629, 3714, 188])
  ridge('seam', 'books', [1981, 2022, -9], [2022, 2053, 12])
  ridge('shore', 'wood', [1863, 1937, -22], [1937, 1992, -7])
  ridge(
    'ember',
    'basalt',
    [2858, 2908, -57],
    [2908, 2959, -98],
    [2959, 3010, -61],
    [3010, 3052, -24],
    [3052, 3105, 6],
  )
  ridge('glass', 'crystal', [1341, 1382, -273], [1382, 1419, -303])
  ridge('glass', 'ice', [2933, 3001, -106], [3001, 3053, -68], [3053, 3116, -22])
  ridge('silent', 'stone', [3191, 3253, -102], [3253, 3310, -143], [3310, 3356, -104])
  ridge('basin', 'rock', [1268, 1338, 108], [1338, 1412, 71], [1412, 1477, 28], [1477, 1549, -16])
  ridge('basin', 'crystal', [3245, 3292, -85], [3292, 3352, -117])

  for (const site of districts.values()) {
    const r = site.reach
    for (const [material, ...blocks] of r?.ridges ?? []) {
      ridge(
        site.id,
        material,
        ...blocks.map(([a, z, y, open]) => [r.left + a, r.left + z, r.y + y, open]),
      )
    }
    const town = site.town
    for (const [material, ...blocks] of town?.walls ?? [])
      ridge(
        site.id,
        material,
        ...blocks.map(([a, z, y]) => [a + town.start, z + town.start, y + town.base]),
      )
    site.obstacles.sort((a, b) => a.left - b.left)
  }
}
