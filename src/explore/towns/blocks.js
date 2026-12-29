import { extensions } from '../expansions/index.js'

// Distances from the old eastern boundary. Keeping the bank and its final
// grade on both sides lets a whole street be added without moving a save.
// prettier-ignore
const banks = {
  harbour: {
    road:[[126,56],[292,56],[451,-18],[692,-18],[810,62],[1110,62],[1210,15],[1332,15],[1460,94],[1550,94],[1810,-24],[1920,0]],
    bridges:[[725,1178],[1372,1660]],
    walls:[['cargo',[1475,1529,54],[1529,1574,65]]],
  },
  burrows: {
    road:[[140,-56],[240,-56],[353,8],[447,8],[645,151],[775,151],[938,240],[1160,240],[1325,128],[1514,128],[1560,49],[1730,49],[1920,0]],
    walls:[['clay',[1372,1434,84],[1434,1482,96]]],
  },
  drowned: {
    road:[[131,-72],[242,-72],[414,14],[619,14],[720,61],[830,61],[994,-15],[1230,-15],[1335,43],[1596,43],[1710,-19],[1790,-19],[1920,0]],
    bridges:[[297,406],[629,983],[1241,1665]],
    walls:[['stone',[1700,1747,-58],[1747,1805,-88],[1805,1843,-45]]],
  },
  amber: {
    road:[[175,41],[370,41],[485,-26],[651,-26],[809,20],[896,20],[1062,-64],[1219,-64],[1428,29],[1510,29],[1650,83],[1776,83],[1920,0]],
    bridges:[[1548,1810]],
    walls:[['wood',[208,245,9],[245,298,-22],[298,352,12]],['clay',[1443,1497,-8]]],
  },
  clockwork: {
    road:[[120,79],[375,79],[563,-16],[712,-16],[891,98],[1231,98],[1392,6],[1510,6],[1680,-78],[1812,-78],[1920,0]],
    bridges:[[755,895],[1219,1360]],
    walls:[['cargo',[185,237,44],[237,310,7],[310,359,46]]],
  },
  'whispering-pines': {
    road:[[178,-92],[230,-92],[351,-45],[500,-45],[693,74],[852,74],[1028,150],[1135,150],[1354,15],[1416,15],[1552,-87],[1714,-87],[1920,0]],
    bridges:[[900,1221]],
    walls:[['root',[356,410,-83],[410,475,-119],[475,519,-79]]],
  },
  seam: {
    road:[[119,63],[305,63],[461,-32],[658,-32],[774,41],[945,41],[1100,-52],[1180,-52],[1420,94],[1620,94],[1768,-11],[1920,0]],
    walls:[['books',[148,209,19],[209,254,-19],[254,313,27]],['books',[1086,1150,-88]]],
  },
}

export function outskirts(id, profile, spans) {
  if (id === 'sunset-lake') return { start: 0, base: 0, extra: 0 }
  const extension = extensions[id]
  const plan = banks[id] ?? extension
  if (!plan) return
  const [start, base] = profile.at(-1)
  for (const [x, y] of plan.road) profile.push([start + x, base + y])
  if (extension) profile.push([start + 1920, base])
  for (const [a, z] of plan.bridges ?? plan.spans ?? []) spans.push([start + a, start + z])
  return { start, base, extra: profile.at(-1)[0] - start, extension, walls: plan.walls }
}

// Each district is drawn in section. The stairs, door on the upper street,
// and sill inside the building all refer to the same deck.
export const blocks = {
  'sunset-lake'({ span, house, worker, pet, hoist, secret }) {
    span('Drying Green', 'linen', [
      [2238, -34],
      [2320, -34],
      [2412, -34],
    ])
    span('Net Lane', 'pier', [
      [2435, -84],
      [2602, -84],
      [2685, -69],
    ])
    span('Gull Step', 'tile', [
      [2912, -60],
      [3030, -60],
    ])
    span('Sailmakers’ Row', 'cloth', [
      [3055, -106],
      [3160, -106],
      [3265, -139],
      [3394, -139],
    ])
    span('Lookout', 'tile', [
      [3326, -189],
      [3418, -189],
    ])
    house('dye', 'Blue Dyeworks', 2475, 'Net Lane', 88, 'ship', -162, -48)
    house('sail', 'Seven Sails', 3131, 'Sailmakers’ Row', -39, 'ramp', 172, 60)
    worker('Net Lane', 2475, 2618, 'luz', 'tray', 'Leave the blue ends out for the swallows.')
    worker('Sailmakers’ Row', 3170, 3338, 'ash', 'crate', 'Our spare sail reaches the lookout.')
    pet('Drying Green', 2311, 'cat', 43)
    pet('Lookout', 3344, 'sandpiper', 11)
    secret('Lookout', 3382, 'Loose the pennant', 'The sails catch the evening wind.', 'silk', [
      [2786, -177],
      [2891, -162],
      [3006, -162],
      [3094, -193],
      [3232, -193],
    ])
    span('Flour Walk', 'timber', [
      [3700, -138],
      [3848, -178],
      [3980, -178],
      [4148, -194],
      [4191, -194],
    ])
    hoist(3735, 'Flour Walk')
    worker('Flour Walk', 3824, 4133, 'postman', 'parcel', 'Two sacks for the bakery. One for the mice.')
    pet('Flour Walk', 4173, 'mouse', 13)
  },
  harbour({ span, house, worker, pet, hoist, secret }) {
    span('Parcel Pier', 'iron', [
      [166, -100],
      [327, -100],
      [494, -146],
      [688, -146],
    ])
    span('Silk Rigging', 'rope', [
      [739, -163],
      [834, -143],
      [945, -171],
    ])
    span('Envelope Yard', 'cloth', [
      [986, -192],
      [1111, -192],
      [1240, -156],
      [1340, -156],
    ])
    span('Ballast', 'iron', [
      [1331, -100],
      [1392, -100],
    ])
    span('Bow Sprit', 'pier', [
      [1413, -47],
      [1492, -47],
    ])
    span('Anchor', 'iron', [
      [1512, 2],
      [1575, 2],
    ])
    hoist(216, 'Parcel Pier')
    house('dispatch', 'Night Dispatch', 561, 'Parcel Pier', 60, 'iron', -168, -53)
    house('hangar', 'Cloudtail Loft', 1088, 'Envelope Yard', -45, 'cage', -177, -177)
    worker('Parcel Pier', 254, 520, 'postman', 'parcel', 'A gull took the blue envelope again.')
    worker('Envelope Yard', 1107, 1298, 'mender', 'case', 'The weather vane runs our return line.')
    pet('Silk Rigging', 865, 'sandpiper', 57)
    secret('Ballast', 1365, 'Turn the vane', 'The wind carries the mail west again.', 'rope', [
      [575, -241],
      [766, -213],
      [900, -230],
      [1096, -279],
    ])
  },
  burrows({ span, house, worker, pet, hoist, secret }) {
    span('Potting Shed', 'cap', [
      [285, -91],
      [394, -91],
    ])
    span('Root Terrace', 'root', [
      [422, -135],
      [510, -135],
      [613, -122],
      [811, -122],
    ])
    span('Basket Landing', 'timber', [
      [671, 12],
      [837, 12],
      [924, 39],
      [1143, 39],
    ])
    span('Spore Row', 'cap', [
      [1001, -91],
      [1146, -91],
      [1240, -100],
      [1375, -100],
    ])
    span('Lamp Fungus', 'cap', [
      [1385, -50],
      [1478, -50],
    ])
    span('Spores', 'cap', [
      [1503, -1],
      [1574, -1],
    ])
    span('Old Taproot', 'root', [
      [846, -163],
      [975, -138],
    ])
    span('Honey Shelf', 'cap', [
      [934, -192],
      [1065, -192],
    ])
    house('seed', 'Seed Exchange', 711, 'Basket Landing', 79, 'library', -151, -33)
    house('pit', 'Eight Fathoms', 1041, 'Basket Landing', -52, 'cage', -178, -178)
    hoist(1092, 'Spore Row', 'Basket Landing')
    worker('Spore Row', 1169, 1334, 'beekeeper', null, 'The roots drink from the ceiling.')
    worker('Basket Landing', 832, 1022, 'ash', 'crate', 'We send empty baskets up. Mostly empty.')
    pet('Root Terrace', 685, 'hare', 95)
    pet('Basket Landing', 719, 'mouse', 39)
    pet('Honey Shelf', 975, 'snail', 24)
    secret('Honey Shelf', 1042, 'Water the root', 'A curled root unfurls below the hives.', 'root', [
      [557, -181],
      [689, -205],
      [876, -211],
    ])
  },
  drowned({ span, house, worker, pet, secret }) {
    span('Breakwater', 'stone', [
      [215, -119],
      [312, -112],
    ])
    span('High Water Street', 'tile', [
      [343, -148],
      [468, -128],
      [659, -128],
    ])
    span('Bell Rope', 'rope', [
      [698, -116],
      [766, -92],
      [820, -101],
    ])
    span('Salt Court', 'stone', [
      [857, -141],
      [1017, -175],
      [1219, -175],
    ])
    span('Port Rail', 'pier', [
      [1262, -130],
      [1371, -130],
    ])
    span('Skiff', 'hull', [
      [1390, -82],
      [1512, -82],
    ])
    span('Rowlock', 'pier', [
      [1556, -37],
      [1644, -37],
    ])
    span('Roof Garden', 'tile', [
      [970, -222],
      [1077, -222],
    ])
    house('cistern', 'Rain Collector', 545, 'High Water Street', 55, 'stone', -169, -48)
    house('belfry', 'The Tide Bell', 1122, 'Salt Court', -31, 'spiral', 159, 52)
    worker('High Water Street', 399, 544, 'fen', null, 'The tide got as high as the blue tiles.')
    worker('Salt Court', 988, 1035, 'netboy', null, 'We moved the gardens upstairs.')
    pet('Skiff', 1445, 'crab', 39)
    pet('Bell Rope', 745, 'sandpiper', 31)
    secret(
      'Roof Garden',
      1048,
      'Ring the tide bell',
      'The old lifeboat swings into its davits.',
      'hull',
      [
        [561, -201],
        [675, -186],
        [777, -179],
        [907, -208],
      ],
    )
  },
  amber({ span, house, worker, pet, secret }) {
    span('Haycart', 'hay', [
      [356, -39],
      [426, -39],
    ])
    span('Threshing Floor', 'timber', [
      [468, -90],
      [620, -101],
      [749, -110],
    ])
    span('Bee Pasture', 'hay', [
      [798, -125],
      [904, -125],
    ])
    span('Hayrack', 'timber', [
      [930, -175],
      [1088, -184],
      [1207, -184],
    ])
    span('Stile', 'timber', [
      [1234, -132],
      [1290, -132],
    ])
    span('Pear Bough', 'root', [
      [1309, -82],
      [1383, -82],
    ])
    house('wool', 'The Fleece Press', 1129, 'Hayrack', -17, 'ship', -163, -62)
    worker('Threshing Floor', 510, 704, 'ash', 'crate', 'We stack the last load under the pears.')
    worker(null, 695, 845, 'una', null, 'The mice go under the field by the stile.')
    pet(null, 514, 'sheep', 23)
    pet(null, 650, 'sheep', 16)
    pet('Hayrack', 999, 'cat', 45)
    secret('Pear Bough', 1361, 'Pull the hay rope', 'A load of straw settles on the rack.', 'hay', [
      [1413, -75],
      [1524, -44],
      [1627, -44],
    ])
  },
  clockwork({ span, house, worker, pet, hoist, secret }) {
    span('Shift Bridge', 'iron', [
      [319, -92],
      [490, -130],
      [708, -130],
    ])
    span('Balance Weight', 'brass', [
      [735, -175],
      [814, -175],
    ])
    span('Hour Hand', 'brass', [
      [846, -215],
      [944, -234],
      [1116, -234],
    ])
    span('Flywheel', 'iron', [
      [1022, -107],
      [1222, -107],
      [1351, -98],
    ])
    span('Clock Face', 'brass', [
      [1386, -135],
      [1532, -135],
    ])
    span('Stop Dog', 'iron', [
      [1555, -100],
      [1618, -100],
    ])
    house('foundry', 'Second Shift', 625, 'Shift Bridge', -64, 'iron', 149, 50)
    house('winder', 'Spring Hospital', 1119, 'Flywheel', -17, 'cage', -168, -168)
    hoist(1054, 'Hour Hand', 'Flywheel')
    worker('Shift Bridge', 395, 518, 'mender', 'case', 'At closing time we put the stars back.')
    worker('Flywheel', 1148, 1308, 'mott', null, 'My apprentice winds the sky by hand.')
    pet('Hour Hand', 940, 'mouse', 56)
    secret('Hour Hand', 874, 'Wind the sky', 'The escapement catches. Little stars rise.', 'brass', [
      [466, -217],
      [576, -234],
      [763, -236],
    ])
  },
  'whispering-pines'({ span, house, worker, pet, secret }) {
    span('Sawhorse', 'timber', [
      [575, -68],
      [617, -68],
    ])
    span('Flume', 'timber', [
      [638, -113],
      [775, -48],
      [904, -48],
    ])
    span('Split Cedar', 'root', [
      [943, -89],
      [1076, -83],
      [1161, -118],
    ])
    span('Snag', 'root', [
      [1197, -71],
      [1290, -71],
    ])
    span('Crow’s Nest', 'root', [
      [1080, -171],
      [1190, -171],
    ])
    house('charcoal', 'Charcoal Lodge', 820, 'Flume', 38, 'ship', -161, -40)
    worker('Flume', 662, 793, 'hiker', null, 'The tree rings stop at the old burn.')
    pet('Split Cedar', 1064, 'squirrel', 80)
    pet(null, 1651, 'deer', 93)
    secret('Crow’s Nest', 1164, 'Free the log jam', 'The old flume carries timber again.', 'timber', [
      [702, -137],
      [812, -154],
      [1018, -155],
    ])
  },
  seam({ span, house, worker, pet, secret }) {
    span('Footnote', 'paper', [
      [426, -81],
      [531, -81],
    ])
    span('Street No. Zero', 'paper', [
      [569, -123],
      [738, -151],
      [892, -151],
    ])
    span('Fold', 'paper', [
      [921, -197],
      [1014, -197],
    ])
    span('Wrong Address', 'paper', [
      [1057, -240],
      [1222, -240],
      [1339, -186],
      [1492, -186],
    ])
    span('Dog Ear', 'paper', [
      [1531, -136],
      [1616, -136],
    ])
    span('Bookmark', 'paper', [
      [1644, -82],
      [1722, -82],
    ])
    span('Erratum', 'paper', [
      [1744, -58],
      [1833, -58],
    ])
    house('fold', 'The Returning House', 829, 'Street No. Zero', -43, 'library', 159, 53)
    house('binding', 'Bindery of Lost Streets', 1508, 'Wrong Address', -61, 'cage', -168, -168)
    worker('Wrong Address', 1129, 1336, 'postman', 'parcel', 'No one lives here until yesterday.')
    pet('Street No. Zero', 668, 'mouse', 82)
    pet('Dog Ear', 1578, 'cat', 22)
    secret('Fold', 989, 'Unfold the address', 'The missing line joins the two pages.', 'paper', [
      [516, -185],
      [680, -242],
      [864, -241],
    ])
  },
}
