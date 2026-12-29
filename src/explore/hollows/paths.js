import { contour } from '@hermretro/hermatic-engine/physics/collision'

// Each cross section has its own uninterrupted coordinate system. Only
// architectural thresholds change frames. A drop always ends on a real bed.
export const sections = new Map()
export const keeps = [
  'head-water',
  'mill-impression',
  'pollen',
  'orchard-impression',
  'iris',
  'peak-impression',
  'low-bell',
  'negative-print',
  'letterpress',
  'addressed',
  'backstage',
  'lit-zero',
  'missing-star',
  'silver-fry',
  'cage-light',
  'printed-letter',
  'night-parcel',
  'fox-den',
  'feed-chick',
  'mole-run',
  'rain-barrel',
  'weather-glass',
  'kite-mail',
  'market-seen',
  'dead-letter',
  'paper-flight',
  'west-wind',
  'mill-delivery',
]
export const proofs = ['mill-impression', 'orchard-impression', 'peak-impression']
export const routeOpen = (g, w) => !w.lock || g.finds.has(w.lock)

export function excavate(sites) {
  for (const s of sites.values()) {
    s.apertures = []
    s.sectionFloors = []
  }
  function section(id, name, width) {
    const floors = [],
      doors = []
    const car = []
    const region = { id, name, width, floors, doors, car }
    sections.set(id, region)
    let site
    function door(where, at, foot, x, outer = null, needs = null) {
      site = sites.get(where)
      const outside = outer
        ? [...site.walks, ...site.highways, ...site.passages.flatMap((c) => c.steps)].find(
            (w) =>
              (w.trail === outer || w.id === outer) &&
              w.left <= site.left + at &&
              w.right >= site.left + at,
          )
        : site.floor
      if (!outside) throw Error(where + ' has no landing at ' + at)
      const gate = { id, at: site.left + at, site, outside, x, foot, needs, name }
      site.apertures.push(gate)
      doors.push(gate)
    }
    function floor(key, kind, a, z, y, end = y, lock = null) {
      const p = contour(
        [
          [a, y],
          [z, end],
        ],
        { site, id: id + '-' + key, hollow: id, trail: name, kind, lock, key },
      )
      site.sectionFloors.push(p)
      floors.push(p)
      return p
    }
    // A moving deck has one stable reference per possible height. Only
    // the occupied pose participates in collision and painting each tick.
    function lift(kind, a, z, y, distance, increment = 1) {
      for (let n = 0; n <= distance; n += increment) {
        const key = kind + n
        const w = contour(
          [
            [a, y - n],
            [z, y - n],
          ],
          { site, id: id + '-' + key, hollow: id, trail: name, kind, key, shift: n },
        )
        site.sectionFloors.push(w)
        car.push(w)
      }
    }
    function bed(points, kind) {
      // The shared street belongs to its first public approach. Restoring
      // here must not chart an as-yet undiscovered exit on the far side.
      if (id === 'bazaar' || id === 'past') site = doors[0].site
      floors.push(
        contour(points, { site, id: id + '-bed', hollow: id, trail: name, kind, key: 'bed', bed: true }),
      )
      site.sectionFloors.push(floors.at(-1))
    }
    return { door, floor, bed, lift }
  }
  {
    const { door, floor, bed, lift } = section('mill', 'The Breathing Mill', 1140)
    door('sunset-lake', 4321, 'lip', 689, 'Millrace')
    floor('lip', 'mill', 431, 811, 16)
    floor('weir', 'mill', 210, 389, -31, 1)
    floor('cup', 'mill', 36, 172, -79)
    floor('gate', 'mill', 899, 1104, 105, 169)
    door('waterworks', 4702, 'beam', 988, 'Air Lock')
    floor('beam', 'pipe', 677, 1113, 355)
    floor('teeth', 'pipe', 484, 610, 299)
    floor('belt', 'pipe', 312, 437, 245, 258)
    floor('grate', 'pipe', 93, 274, 211)
    floor('overflow', 'pipe', 511, 804, 450, 489)
    door('overflow', 752, 'bank', 1050, 'Spillway')
    floor('bank', 'pipe', 920, 1140, 810)
    floor('sill', 'pipe', 686, 890, 794, 770)
    lift('raft', 459, 636, 804, 148)
    floor('dock', 'pipe', 106, 413, 671, 656)
    floor('return', 'pipe', 51, 228, 573)
    floor('spur', 'pipe', 299, 423, 401)
    bed(
      [
        [0, 726],
        [244, 726],
        [387, 874],
        [663, 916],
        [739, 845],
        [925, 859],
        [1140, 861],
      ],
      'stone',
    )
  }
  {
    const { door, floor, bed } = section('tree', 'The Heartwood', 1260)
    door('canopy', 2837, 'loft', 1090, 'The Blind')
    floor('loft', 'bark', 842, 1244, 16)
    floor('bud3', 'flower', 660, 798, 62, 62, 'pollen')
    floor('fork', 'bark', 421, 626, 126, 105)
    floor('bud2', 'flower', 248, 376, 174, 174, 'pollen')
    floor('hive', 'bark', 10, 208, 225)
    door('whispering-pines', 4080, 'den', 119)
    floor('den', 'bark', 0, 302, 420, 395)
    floor('bud1', 'flower', 347, 466, 348, 348, 'pollen')
    floor('stem', 'bark', 513, 818, 329, 293)
    floor('eaves', 'bark', 881, 1050, 381)
    floor('tassel', 'bark', 1094, 1260, 436, 466)
    floor('balcony', 'bark', 812, 1030, 541, 501)
    door('burrows', 6045, 'store', 1141, 'Winter Stores')
    floor('store', 'bark', 924, 1260, 713)
    floor('wood', 'bark', 638, 864, 666, 606)
    floor('sprout', 'cap', 477, 589, 701)
    floor('market', 'bark', 0, 423, 727, 744)
    floor('cap', 'cap', 129, 248, 859)
    door('root', 4793, 'bed', 118, 'Grub Nursery')
    floor('lace', 'cap', 938, 1082, 832)
    floor('rind', 'cap', 730, 858, 855)
    floor('nursery', 'bark', 481, 682, 552, 509, 'mole-run')
    floor('pad', 'cap', 1170, 1260, 886)
    floor('fern', 'cap', 340, 461, 917)
    bed(
      [
        [0, 972],
        [184, 972],
        [318, 1049],
        [565, 1049],
        [786, 973],
        [996, 944],
        [1166, 941],
        [1260, 941],
      ],
      'root',
    )
  }
  {
    const { door, floor, bed, lift } = section('mount', 'The Hollow Summit', 1370)
    door('frost', 2718, 'peak', 240, 'Glacier Lip')
    floor('peak', 'ice', 0, 361, 16)
    floor('ridge', 'ice', 412, 621, 70, 56)
    floor('prism', 'ice', 654, 790, 112)
    floor('chin', 'ice', 848, 1026, 156, 178)
    floor('horn', 'ice', 1092, 1370, 225)
    door('cloud', 777, 'cloud', 1167, 'Cloud Pier')
    floor('cloud', 'ice', 996, 1370, 445, 439)
    floor('wing', 'ice', 791, 951, 394)
    floor('moon', 'crystal', 573, 725, 338, 338, 'iris')
    floor('rime', 'crystal', 390, 525, 293, 293, 'iris')
    floor('eye', 'crystal', 81, 338, 246, 246, 'iris')
    floor('notch', 'ice', 0, 329, 480, 514)
    floor('flank', 'ice', 383, 553, 574, 558)
    floor('lode', 'ore', 501, 653, 807)
    floor('pier', 'ice', 610, 772, 628)
    floor('crag', 'ice', 868, 1096, 693, 712)
    floor('pit', 'ore', 1175, 1370, 758)
    floor('chute', 'ore', 876, 1119, 857, 815)
    floor('drift', 'ore', 665, 825, 902)
    floor('belt', 'ore', 342, 608, 916, 945)
    floor('vein', 'crystal', 338, 487, 756, 758, 'cage-light')
    door('mines', 10850, 'bed', 856, 'The Bat Cathedral')
    lift('cage', 187, 304, 965, 411, 3)
    bed(
      [
        [0, 895],
        [114, 940],
        [186, 1009],
        [275, 1011],
        [547, 1080],
        [748, 1013],
        [1049, 1013],
        [1180, 913],
        [1370, 840],
      ],
      'stone',
    )
  }
  {
    const { door, floor, bed } = section('past', 'Yesterday’s Street', 1410)
    door('frames', 3292, 'bed', 56, 'Splice Loop', 'splice')
    floor('screen', 'film', 105, 326, 298)
    floor('foot', 'film', 368, 512, 243, 243, 'negative-print')
    floor('arch', 'tile', 550, 791, 202, 216, 'negative-print')
    floor('post', 'tile', 839, 983, 166, 166, 'negative-print')
    floor('tower', 'tile', 1031, 1256, 113, 113, 'negative-print')
    floor('paper', 'paper', 760, 878, 34, 34, 'letterpress')
    floor('wire', 'paper', 925, 1008, 74, 74, 'letterpress')
    door('edge', 777, 'bed', 1315, 'Last Viaduct', 'negative-print')
    floor('edge', 'paper', 1186, 1410, 275)
    bed(
      [
        [0, 351],
        [277, 351],
        [498, 436],
        [784, 436],
        [997, 353],
        [1410, 347],
      ],
      'tile',
    )
  }
  {
    const { door, floor, bed } = section('bazaar', 'The Night Exchange', 2010)
    door('silent', 7215, 'bed', 100, 'Night Laundry', 'night')
    floor('street', 'awning', 246, 497, 260, 265)
    floor('cloth', 'awning', 548, 711, 220)
    floor('lantern', 'awning', 771, 999, 165, 176)
    floor('loft', 'awning', 1050, 1210, 120)
    floor('sail', 'awning', 932, 1070, 270)
    door('harbour', 4733, 'loft', 1142, 'Undelivered', 'night-parcel')
    floor('mast', 'awning', 1286, 1434, 163, 191, 'low-bell')
    floor('alley', 'tile', 1488, 1609, 235, 245, 'low-bell')
    door('drowned', 7702, 'bed', 1906, 'deep-tide-0', 'low-bell')
    floor('press', 'iron', 1640, 1775, 284, 284, 'low-bell')
    bed(
      [
        [0, 288],
        [198, 288],
        [333, 334],
        [744, 334],
        [910, 386],
        [1210, 386],
        [1379, 424],
        [1537, 424],
        [1702, 355],
        [1804, 340],
        [2010, 340],
      ],
      'stone',
    )
  }
  {
    const { door, floor, bed } = section('sign', 'The Other Side', 1380)
    door('sunset-lake', 796, 'bed', 117, null, 'backstage')
    floor('strut', 'iron', 215, 349, 372)
    floor('foot', 'iron', 397, 537, 321)
    floor('first', 'iron', 578, 707, 264)
    floor('rim', 'iron', 754, 899, 213)
    floor('pin', 'iron', 956, 1101, 159)
    floor('cross', 'iron', 1139, 1336, 106)
    floor('top', 'iron', 791, 1084, 55, 55, 'lit-zero')
    floor('wire', 'iron', 547, 738, 21, 21, 'lit-zero')
    floor('balcony', 'iron', 132, 511, -24, -24, 'lit-zero')
    bed(
      [
        [0, 427],
        [498, 427],
        [615, 489],
        [1054, 489],
        [1194, 433],
        [1380, 433],
      ],
      'iron',
    )
  }
}
