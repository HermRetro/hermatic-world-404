import { detours } from './detours.js'
import { shoal } from './river.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'

// Each expedition has its own origin on an existing road. Short walks
// are one-way from beneath. Taking the upper exit always takes a jump.
export function expeditions(site) {
  const j = site.journey
  if (!j) return
  const left = site.left + j.start
  j.left = left
  function ledge(name, skin, a, y, z, end = y) {
    const w = contour(
      [
        [left + a, j.base + y],
        [left + z, j.base + end],
      ],
      {
        id: 'walk-' + name,
        trail: name,
        site,
        skin,
        support: site.floor,
        fascia: Infinity,
        secret: null,
        opens: null,
      },
    )
    site.path.geometry.push(w)
    j.decks.push(w)
    return w
  }
  // A return route exists only after landing at its far end. Revealed
  // edges are real contours, so both jumping and dropping remain possible.
  function open(source, ...edges) {
    const key = 'link-' + site.id + '-' + source.trail
    j.keys.push(key)
    source.opens = key
    for (const edge of edges) edge.secret = key
  }
  function ride(name, kind, x, y, u, v, r, seconds, bow = 0) {
    const index = j.rides.length
    j.rides.push({
      name,
      kind,
      site,
      index,
      x: left + x,
      y: j.base + y,
      u: left + u,
      v: j.base + v,
      r,
      seconds,
      bow,
    })
  }
  function animal(ground, at, kind, radius) {
    site.habitats.push({ ground, at: j.start + at, kind, radius })
  }
  function local(ground, a, z, who, holds, text) {
    site.locals.push({
      ground,
      start: left + a,
      end: left + z,
      who,
      holds,
      text,
      key: 'out-' + site.id + '-' + a,
    })
  }

  switch (site.id) {
    default:
      return detours(site, { ledge, open, ride, animal, local })
    case 'canopy': {
      // A pod pulls free, swings around the nurse tree and lodges in
      // the fork. The next climb reverses twice inside a hollow trunk.
      ride('Seed Boat', 'pod', 221, -2, 500, -99, 47, 3.3, 38)
      const fork = ledge('Nurse Tree', 'bark', 575, -141, 827, -165)
      ledge('Honeycomb', 'bark', 858, -207, 962, -207)
      ledge('Inner Ring', 'bark', 729, -253, 841)
      ride('Wing Seed', 'wing', 658, -291, 975, -379, 44, 3.9, -61)
      ledge('Crown Steps', 'bark', 1044, -414, 1204, -438)
      ledge('Split Twig', 'bark', 1236, -482, 1326)
      const nest = ledge('The Long Nest', 'bark', 953, -526, 1205)
      const village = ledge('High Hives', 'bark', 595, -471, 911, -495)
      open(
        nest,
        ledge('Bee Line', 'silk', 462, -437, 570),
        ledge('Lower Comb', 'bark', 295, -384, 379),
        ledge('Bark Window', 'bark', 392, -336, 546),
        ledge('Heartwood', 'bark', 552, -290, 601),
      )
      animal(village, 760, 'squirrel', 79)
      local(fork, 610, 782, 'beekeeper', null, 'The big one leaves a feather every spring.')
      break
    }
    case 'marsh': {
      ledge('The Creel', 'reed', 161, 1, 285)
      ride('Cut Loose', 'basket', 364, -53, 637, -53, 41, 3.6, -10)
      const hide = ledge('Empty Nets', 'timber', 708, -83, 892, -93)
      ledge('Bittern Post', 'reed', 936, -136, 1027)
      const rook = ledge('Stilt House', 'timber', 1064, -173, 1290)
      open(
        rook,
        ledge('The Reed Curtain', 'reed', 1331, -127, 1410),
        ledge('Fish Ladder', 'reed', 1434, -81, 1504),
        ledge('Reef Knot', 'rope', 1537, -35, 1629),
      )
      animal(hide, 788, 'sandpiper', 46)
      break
    }
    case 'mines': {
      ride('Ore Skip', 'skip', 669, -75, 885, -172, 39, 3.1, -12)
      ledge('West Brake', 'iron', 954, -212, 1117)
      const crib = ledge('Cage Tender', 'timber', 1153, -253, 1418, -224)
      ride('Bucket Chain', 'chain', 1496, -184, 1496, -362, 42, 2.9)
      ledge('Roof Bolt', 'iron', 1296, -407, 1425)
      const lantern = ledge('Blind Seam', 'basalt', 975, -449, 1255, -451)
      open(
        lantern,
        ledge('Cable Drum', 'iron', 786, -402, 931),
        ledge('The Old Incline', 'iron', 511, -274, 754, -362),
      )
      local(
        crib,
        1172,
        1344,
        'ash',
        'crate',
        'Under the tracks there’s a second shift. They have wings.',
      )
      break
    }
    case 'silent': {
      const stoop = ledge('Tenement Stoops', 'stone', 225, 19, 376)
      ledge('The Arcade', 'cloth', 410, -30, 467)
      ledge('Marquee', 'tile', 500, -77, 724, -84)
      ride('Window Washers', 'sling', 799, -111, 799, -312, 42, 3.9)
      ledge('The Conservatory', 'glass', 430, -352, 723)
      ledge('Open Window', 'stone', 331, -395, 398)
      const watch = ledge('Pigeon Loft', 'tile', 131, -437, 298)
      const high = ledge('Radio Row', 'tile', 873, -349, 1219, -297)
      ledge('Gargoyle', 'stone', 1257, -338, 1343)
      const roof = ledge('Clockless Tower', 'stone', 1370, -381, 1575)
      open(
        roof,
        ledge('Laundry Day', 'rope', 1611, -340, 1855, -237),
        ledge('The Viaduct', 'iron', 1891, -194, 2048, -158),
        ledge('Late Editions', 'cloth', 2080, -113, 2169),
        ledge('Back Stoop', 'stone', 2204, -66, 2280),
      )
      animal(high, 1112, 'cat', 85)
      animal(watch, 231, 'owl', 27)
      local(stoop, 254, 347, 'luz', null, 'We hang the washing below the trains.')
      ride('Parcel Belt', 'belt', 2948, -67, 3273, -228, 47, 4.4, -27)
      ledge('The Sorting Loft', 'tile', 3354, -272, 3576)
      break
    }
    case 'frost': {
      const spur = ledge('Moraine', 'ice', 566, 154, 744)
      ledge('Wind Crust', 'ice', 776, 112, 858, 88)
      ledge('Switchback', 'ice', 477, 25, 742, 61)
      ledge('Goat Track', 'ice', 363, -19, 438)
      const run = ledge('Blue Run', 'glide', 478, -66, 748, -100)
      ride('Snow Eddy', 'floe', 815, -133, 1129, -278, 38, 4.8, -54)
      ledge('Cloud Shelf', 'ice', 1192, -315, 1405, -347)
      ledge('Snow Blind', 'ice', 1443, -385, 1562)
      const peak = ledge('White Silence', 'ice', 1599, -424, 1900, -455)
      open(
        peak,
        ledge('First Descent', 'glide', 1930, -413, 2174, -276),
        ledge('Needle', 'ice', 2208, -232, 2304),
        ledge('Second Descent', 'glide', 2334, -188, 2622, -91),
      )
      animal(run, 578, 'goat', 61)
      animal(spur, 689, 'hare', 24)
      break
    }
    case 'rail': {
      ride('Shunting Engine', 'wagon', 579, -18, 838, -18, 62, 3.7)
      ledge('Signal Gantry', 'iron', 916, -18, 993, -29)
      const yard = ledge('Turntable', 'iron', 1026, -76, 1150)
      // Reverse the direction of travel on the overhead return line.
      ride('Overhead Return', 'crane', 945, -121, 520, -121, 49, 4.7)
      const signal = ledge('All Clear', 'iron', 213, -166, 441)
      open(signal, ledge('Sidetrack', 'iron', 105, -117, 180), ledge('Buffer', 'iron', 189, -71, 247))
      const key = 'east-points'
      j.points = { ground: yard, key, x: left + 1119, y: j.base - 76 }
      j.keys.push(key)
      const crossing = ledge('East Points', 'truss', 1186, -123, 1468, -183)
      crossing.secret = key
      const summit = ledge('The Night Mail', 'iron', 1513, -226, 1742)
      animal(summit, 1630, 'owl', 32)
      local(signal, 247, 361, 'mender', 'case', 'That yellow car runs backwards, even on Sundays.')
      break
    }
    case 'harbour': {
      ride('Ballast', 'load', 581, 4, 581, -155, 47, 4.1)
      ledge('Bowsprit', 'hull', 666, -193, 922, -228)
      ledge('Foremast', 'timber', 956, -269, 1037)
      const rig = ledge('Double Reef', 'rope', 611, -325, 924, -311)
      const crow = ledge('Crow’s Nest', 'timber', 431, -366, 576)
      open(
        crow,
        ledge('Slack Halyard', 'rope', 188, -231, 398, -322),
        ledge('Capstan', 'iron', 98, -185, 162),
      )
      animal(rig, 779, 'owl', 34)
      break
    }
    case 'amber': {
      ledge('First Cut', 'hay', 205, -6, 321)
      ride('Sheaf Elevator', 'hay', 404, -43, 534, -171, 50, 3.1)
      const hay = ledge('Chaff House', 'hay', 616, -212, 907)
      ledge('Vane', 'timber', 942, -254, 1011)
      const mill = ledge('Grindstone', 'timber', 1039, -296, 1222)
      open(
        mill,
        ledge('Flour Run', 'rope', 1265, -254, 1490, -203),
        ledge('Straw Bale', 'hay', 1526, -154, 1622),
        ledge('Barley Stoop', 'hay', 1665, -108, 1742),
      )
      animal(hay, 697, 'mouse', 39)
      break
    }
    case 'waterworks': {
      ride('Pressure Tank', 'float', 688, -2, 688, -211, 59, 4.7)
      const valve = ledge('Waste Weir', 'iron', 376, -248, 590)
      ledge('Header Pipe', 'iron', 782, -251, 963)
      const vane = ledge('Water Hammer', 'brass', 997, -298, 1112)
      open(vane, ledge('Bypass', 'iron', 605, -329, 956))
      animal(valve, 499, 'newt', 57)
      break
    }
    case 'drowned': {
      ride('Sunken Belfry', 'bell', 694, 11, 694, -110, 43, 3.4)
      const eaves = ledge('Rain Tiles', 'tile', 328, -165, 618, -151)
      ledge('Gutter', 'stone', 228, -207, 291)
      const bell = ledge('The Dry Bell', 'brass', 327, -256, 494)
      open(
        bell,
        ledge('Flood Mark', 'rope', 532, -245, 866, -182),
        ledge('Breakwater', 'stone', 913, -136, 1001),
        ledge('Tide Gauge', 'stone', 1029, -90, 1121),
        ledge('Stoop', 'stone', 1146, -45, 1203),
      )
      animal(eaves, 481, 'crab', 68)
      break
    }
    case 'root': {
      ride('Sapling', 'fungus', 232, -6, 232, -121, 40, 3.7)
      const gill = ledge('Violet Gill', 'cap', 304, -158, 466)
      ride('Toadstool', 'cap', 545, -202, 545, -318, 44, 2.7)
      const lace = ledge('Mycelium', 'cap', 618, -362, 809)
      ledge('Bonnets', 'cap', 846, -319, 922)
      const crown = ledge('Spore Print', 'cap', 959, -273, 1173, -256)
      open(
        lace,
        ledge('Ring of Ink', 'cap', 1216, -211, 1322),
        ledge('Cup', 'cap', 1350, -182, 1410, -188),
      )
      animal(gill, 386, 'snail', 29)
      animal(crown, 1038, 'bat', 39)
      break
    }
    case 'crystal-caverns': {
      const one = ledge('First Note', 'quartz', 477, -1, 609)
      const two = ledge('Fifth', 'quartz', 652, -44, 722)
      const three = ledge('Octave', 'quartz', 770, -87, 855)
      const hall = ledge('Singing Gallery', 'quartz', 889, -135, 1138, -177)
      open(one, two)
      open(two, three)
      open(three, hall)
      open(
        hall,
        ledge('Harmonic', 'quartz', 609, -186, 854),
        ledge('Standing Wave', 'quartz', 340, -155, 560),
      )
      break
    }
    case 'glass': {
      const sun = ledge('Sun Catcher', 'glass', 458, -7, 577)
      const mirage = ledge('Refraction', 'glass', 620, -52, 842, -101)
      const ray = ledge('Light Well', 'glass', 881, -145, 1004)
      const mirror = ledge('Second Sun', 'glass', 1047, -191, 1283)
      open(sun, mirage, ray)
      open(ray, mirror)
      open(
        mirror,
        ledge('Parhelion', 'glass', 727, -237, 1002),
        ledge('Afterimage', 'glass', 440, -203, 692),
      )
      break
    }
    case 'unfinished': {
      ledge('Wet Ink', 'ink', 257, 17, 443)
      // Independent of the traveller. The pen completes the entire span
      // before its ink can bear weight. Dry ink is permanent.
      const bridge = ledge('The Author’s Crossing', 'ink', 481, -28, 829)
      bridge.secret = 'ink-bridge'
      j.keys.push(bridge.secret)
      const margin = ledge('Far Margin', 'paper', 866, -71, 1124)
      const fin = ledge('Finis', 'paper', 1160, -116, 1288)
      open(fin, ledge('Postscript', 'ink', 525, -188, 1129, -166))
      animal(margin, 1022, 'mouse', 71)
      break
    }
    case 'frames': {
      const torn = ledge('Torn Print', 'film', 251, 58, 330)
      const car = ledge('Car Seven', 'film', 375, 9, 444)
      const splice = ledge('Splice', 'film', 483, -35, 629, -61)
      const lost = ledge('Station Before', 'iron', 670, -106, 864)
      open(torn, car, splice)
      open(splice, lost)
      ride('Negative', 'negative', 949, -146, 1184, -146, 50, 3.5)
      const now = ledge('Station After', 'film', 1268, -191, 1464)
      open(now, ledge('Return Print', 'film', 668, -239, 1223))
      break
    }
    case 'thumbnail': {
      ledge('Picture Rail', 'brass', 235, -70, 391)
      ledge('Inside Edge', 'brass', 435, -115, 529)
      ride('Magnifier', 'lens', 610, -159, 850, -232, 44, 4.4, 36)
      const model = ledge('Little Houses', 'block', 931, -270, 1224)
      ledge('Weathercock', 'block', 1253, -313, 1326)
      const sky = ledge('Top of the Frame', 'brass', 480, -401, 1211, -357)
      open(sky, ledge('Outside Edge', 'brass', 259, -261, 445, -355))
      animal(model, 1132, 'mouse', 27)
      break
    }
    case 'blank': {
      const tip = ledge('Ink Blot', 'ink', 197, 39, 294)
      const field = ledge('Hatching', 'paper', 337, -6, 406, -18)
      const leaf = ledge('Lit Paper', 'paper', 445, -59, 642, -85)
      const hop = ledge('Quick Sketch', 'ink', 683, -132, 795)
      const wind = ledge('Paper Wind', 'paper', 834, -175, 1053, -207)
      open(tip, field, leaf)
      open(leaf, hop)
      open(hop, wind)
      open(
        wind,
        ledge('Rabbit Ears', 'ink', 564, -222, 791),
        ledge('Long Shadow', 'ink', 277, -179, 530),
      )
      break
    }
  }
}

// A second crossing, revealed by following the shoal below the jetty.
// Its two halves share the rim at the boundary but keep local save IDs.
export function risingWater(districts) {
  const pine = districts.get('whispering-pines')
  const fen = districts.get('marsh')
  const seam = pine.left
  function run(site, name, points) {
    const w = contour(
      points.map(([x, y]) => [seam + x, y]),
      {
        site,
        trail: name,
        id: 'drift-' + name,
        skin: 'drift',
        west: null,
        east: null,
        support: site.floor,
        secret: shoal,
      },
    )
    site.path.geometry.push(w)
    return w
  }
  const west = run(fen, 'Return Current', [
    [-589, -149],
    [-430, -126],
    [-263, -138],
  ])
  const a = run(fen, 'River in the Sky', [
    [-224, -156],
    [-86, -177],
    [0, -161],
  ])
  const b = run(pine, 'River in the Sky', [
    [0, -161],
    [73, -148],
  ])
  a.east = b
  b.west = a
  const start = run(pine, 'Springhead', [
    [111, -183],
    [243, -166],
    [371, -177],
  ])
  fen.journey.decks.push(west, a)
  pine.journey.decks.unshift(b, start)
}
