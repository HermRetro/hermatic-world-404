import { contour } from '@hermretro/hermatic-engine/physics/collision'

// The high paths join existing destinations. Heights refer to the actual
// lip of each landing. A bowed pole can be loaded by jumping with Up held.
export function ridges(districts) {
  for (const s of districts.values()) {
    s.highways = []
    s.breezes = []
    s.ropes = []
  }
  function weather(id, x, top, r, needs = null) {
    const s = districts.get(id)
    s.breezes.push({ id, x, top, bottom: s.floor.surface(x + s.left), r, needs })
  }
  function rig(id, at, feet, r, needs = null) {
    const s = districts.get(id)
    s.ropes.push({ x: s.left + at, y: feet - r - 31, r, needs })
  }
  function path(id, name, style, points, secret = null) {
    const site = districts.get(id)
    for (const [a, z, y, end = y, spring = 0] of points) {
      const mid = (a + z) / 2
      const sag = style === 'net' ? 9 : spring ? 5 : 0
      site.highways.push(
        contour(
          [
            [a + site.left, y],
            [mid + site.left, (y + end) / 2 + sag],
            [z + site.left, end],
          ],
          {
            id: 'ridge-' + a,
            trail: name,
            site,
            style,
            secret,
            spring,
            support: site.floor,
          },
        ),
      )
    }
  }

  // From Pine Crown to the watchtower. A fork at the split pine offers
  // a rope across the cut or a gentler descent through the hollow tree.
  path('whispering-pines', 'Fox Track', 'fir', [
    [889, 1049, -165, -174],
    [1082, 1318, -215, -229],
    [1357, 1552, -266, -239],
    [1744, 1991, -239, -291],
    [2028, 2161, -328, -327],
    [2194, 2422, -286, -262],
    [2450, 2527, -219, -218],
    [2556, 2772, -184, -179],
    [2811, 2964, -138, -138, 1],
    [2763, 2862, -84, -84],
    [3007, 3120, -230, -225],
    [3157, 3386, -262, -255],
    [3428, 3540, -305, -308, 1],
    [3577, 3790, -396, -356],
    [3831, 3985, -316, -313],
    [4013, 4143, -271, -263],
    [4188, 4412, -228, -198],
    [5409, 5560, -183, -163],
    [5602, 5720, -205, -215],
    [5750, 5980, -250, -221],
    [6021, 6238, -266, -241],
    [6274, 6416, -204, -191],
    [7086, 7255, -119, -141],
    [7286, 7402, -181, -180, 1],
    [7444, 7702, -268, -282],
    [7746, 7955, -319, -310],
    [8697, 8809, -345, -311],
    [8846, 8945, -268, -237],
    [8980, 9259, -191, -168],
    [9292, 9453, -131, -110],
    [9486, 9576, -73, -71],
  ])
  path('whispering-pines', 'Above the Lanterns', 'fir', [
    [3811, 4018, -435, -449],
    [4059, 4265, -482, -478],
    [4307, 4520, -513, -460],
    [4550, 4691, -418, -402],
    [4734, 4902, -363, -347],
    [4950, 5066, -320, -312],
  ])
  const pines = districts.get('whispering-pines')
  pines.foxBranch = pines.highways.find((w) => w.id === 'ridge-1357')
  rig('whispering-pines', 1648, -221, 122)
  weather('whispering-pines', 3689, -539, 49)
  weather('whispering-pines', 9391, -190, 38)

  // The great bird leaves a wake along the old reed crossing.
  weather('marsh', 769, -225, 65, 'bird')
  path(
    'marsh',
    'Wingspan',
    'reed',
    [
      [812, 1025, -174, -184],
      [1072, 1187, -227, -214, 1],
      [1252, 1530, -294, -251],
      [1567, 1768, -208, -154],
      [1809, 1984, -117, -78],
    ],
    'bird',
  )
  path('marsh', 'Backwater', 'reed', [
    [2858, 3098, 39, 12],
    [3140, 3341, -32, -54],
    [3384, 3498, -91, -91, 1],
    [3542, 3791, -179, -167],
    [3831, 3943, -122, -109],
    [3976, 4213, -70, -53],
  ])
  path(
    'marsh',
    'The Tortoise',
    'shell',
    [
      [5696, 5785, -28, -59],
      [5785, 5862, -59, -56],
      [5862, 5950, -56, -16],
    ],
    'imprint-rookery',
  )

  // Rain picks out the missing building's roof before light gives it
  // substance. Balconies zigzag between its two fire walls.
  path(
    'silent',
    'The Missing House',
    'brick',
    [
      [5273, 5530, -192, -204],
      [5608, 5672, -168],
      [5620, 5802, -210],
      [5832, 5908, -247],
      [5685, 5797, -290],
      [5543, 5651, -332],
      [5704, 5875, -376],
      [5547, 5666, -421],
      [5703, 5854, -469],
    ],
    'house',
  )
  path(
    'silent',
    'Night Service',
    'net',
    [
      [1364, 1570, -278, -261],
      [1611, 1740, -225, -225, 1],
      [1780, 1971, -302, -285],
      [2150, 2353, -298, -285],
    ],
    'imprint-hush',
  )
  path(
    'silent',
    'The Fourth Light',
    'brick',
    [
      [8513, 8654, -135],
      [8691, 8790, -182],
      [8821, 8936, -226],
      [8981, 9074, -274],
      [8898, 9011, -318],
    ],
    'zero',
  )
  weather('silent', 5828, -529, 36, 'house')

  // Paper birds take wing on the same drying cycle as the author's bridge.
  path(
    'unfinished',
    'Concertina',
    'paper',
    [
      [5393, 5544, -234, -204],
      [5583, 5673, -162, -162, 1],
      [5730, 5857, -256, -271],
      [5891, 5959, -227, -213],
      [6002, 6190, -172, -113],
      [6226, 6314, -79, -79],
    ],
    'ink-bridge',
  )
  path(
    'unfinished',
    'Carbon Copy',
    'paper',
    [
      [2747, 2924, -161, -134],
      [2967, 3106, -93, -95, 1],
      [3145, 3251, -189, -209],
      [3286, 3444, -248, -249],
      [3477, 3623, -202, -166],
    ],
    'imprint-margin',
  )
  weather('unfinished', 5644, -336, 48, 'ink-bridge')
  // The beam fixes the missing exposure into a permanent negative.
  path(
    'frames',
    'The Lost Exposure',
    'film',
    [
      [2496, 2628, -105],
      [2661, 2808, -149],
      [2840, 2897, -187],
      [2944, 3110, -234],
      [3143, 3210, -274],
    ],
    'splice',
  )

  path('frost', 'The White Traverse', 'snow', [
    [2968, 3165, -656, -605],
    [3206, 3389, -645, -661],
    [3425, 3616, -709, -691],
    [3650, 3755, -645, -642],
    [3797, 4036, -598, -472],
    [4075, 4265, -448, -422],
  ])
  weather('frost', 3446, -804, 41)
  path('cloud', 'A Sea Above', 'isle', [
    [1410, 1678, -428, -434],
    [1824, 1977, -373, -380],
    [2187, 2305, -313, -313, 1],
    [2377, 2586, -409, -427],
    [2776, 2960, -511, -507],
    [3075, 3301, -458, -418],
    [3499, 3633, -351, -312],
    [3738, 3991, -259, -221],
  ])
  weather('cloud', 1556, -543, 62)
  weather('cloud', 2233, -518, 48)
  weather('cloud', 2705, -611, 81)
  weather('cloud', 3465, -474, 54)
  path(
    'mines',
    'The Governor',
    'iron',
    [
      [1857, 2049, 93, 47],
      [2090, 2210, 6],
      [2412, 2517, 3],
      [2561, 2744, 42, 63],
      [2779, 2853, 97],
    ],
    'imprint-lung',
  )
  rig('mines', 2311, 18, 120, 'imprint-lung')
  weather('mines', 1983, -64, 46, 'imprint-lung')
  path(
    'ember',
    'Lantern Bloom',
    'orchard',
    [
      [928, 1132, -170, -201],
      [1169, 1288, -239, -239, 1],
      [1343, 1609, -326, -291],
      [1648, 1778, -252, -237],
      [1820, 2026, -168, -165, 1],
    ],
    'imprint-orchard',
  )
  path(
    'coast',
    'The Long Sound',
    'net',
    [
      [1753, 1930, -197, -181],
      [1974, 2076, -141, -141, 1],
      [2120, 2271, -232, -246],
      [2307, 2422, -272, -260],
    ],
    'imprint-whale',
  )
  path(
    'burrows',
    'The First Leaves',
    'leaf',
    [
      [2040, 2198, -54, -64],
      [2236, 2321, -107, -107, 1],
      [2368, 2546, -194, -164],
      [2587, 2665, -170, -178],
    ],
    'imprint-nursery',
  )
  weather('burrows', 2146, -199, 49, 'imprint-nursery')
  weather('waterworks', 3184, -221, 46, 'imprint-nursery')
  weather('edge', 3165, -337, 40, 'imprint-margin')
  weather('basin', 534, -293, 43, 'zero')
  weather('amber', 2580, -277, 55, 'imprint-orchard')
  weather('drowned', 2922, -310, 38, 'empty-tide')
  weather('rainwell', 3230, -274, 51, 'imprint-weft')
  weather('clockwork', 3019, -301, 47, 'imprint-lung')

  // Consequences travel farther than the player. The old viaduct and
  // its sleeper cars share a timetable. The city's missing lights are
  // visible in the observatory, where the stars can be walked upon.
  path(
    'rail',
    'Postal Viaduct',
    'iron',
    [
      [991, 1240, -403, -420],
      [1276, 1590, -463, -417],
      [1792, 2021, -414, -425],
      [2060, 2362, -464, -452],
    ],
    'imprint-hush',
  )
  rig('rail', 1691, -400, 147, 'imprint-hush')
  path(
    'sleeper',
    'Quiet Car',
    'velvet',
    [
      [1530, 1823, -283],
      [1861, 1997, -326, -326, 1],
      [2057, 2279, -426, -409],
      [2314, 2497, -364, -367],
      [2537, 2645, -320],
      [2688, 2906, -344, -361],
      [2950, 3186, -392, -365],
    ],
    'zero',
  )
  path(
    'observatory',
    'The Lamplighter',
    'star',
    [
      [1623, 1690, -526],
      [1744, 1844, -564],
      [1900, 1992, -595],
      [2032, 2134, -637],
      [2197, 2287, -598],
      [2335, 2415, -587],
      [2469, 2579, -562],
    ],
    'zero',
  )
  path('moonlit-heights', 'Back of the Moon', 'isle', [
    [1532, 1747, -424, -436],
    [1899, 2011, -496],
    [2205, 2490, -538, -548],
    [2735, 2960, -611, -608],
    [2999, 3097, -640, -623],
  ])
  weather('moonlit-heights', 1840, -587, 63)
  weather('moonlit-heights', 2642, -714, 76)
  path('harbour', 'Little Dipper', 'net', [
    [1576, 1804, -331, -308],
    [1844, 1955, -267, -267, 1],
    [2023, 2241, -366, -361],
    [2285, 2344, -314],
    [2388, 2585, -268, -302],
  ])
  weather('harbour', 1817, -431, 47)
  path(
    'canopy',
    'Firefly Orchard',
    'leaf',
    [
      [1255, 1574, -675, -651],
      [1611, 1755, -611, -605],
      [1792, 1931, -562, -533],
      [1975, 2220, -510, -514],
      [2269, 2393, -525, -521],
    ],
    'imprint-nursery',
  )
  weather('canopy', 2171, -613, 48, 'imprint-nursery')
  path(
    'root',
    'The Cotyledon',
    'leaf',
    [
      [2053, 2211, 16, 27],
      [2257, 2373, -13, -13, 1],
      [2424, 2573, -105, -94],
      [2612, 2781, -57, -35],
      [2814, 3037, 9, 47],
    ],
    'imprint-nursery',
  )
  weather('root', 2152, -79, 39, 'imprint-nursery')
  path(
    'glass',
    'Afterglow',
    'glass',
    [
      [1571, 1694, -445],
      [1735, 1841, -483],
      [1892, 2047, -519],
      [2098, 2176, -478],
      [2223, 2369, -432],
    ],
    'seal-choir',
  )
  path(
    'blank',
    'The Margin Notes',
    'paper',
    [
      [2204, 2282, -130, -130, 1],
      [2321, 2470, -141, -154],
      [2524, 2653, -197],
      [2706, 2843, -230],
      [2887, 3023, -180, -184],
    ],
    'seal-margin',
  )
  path(
    'thumbnail',
    'Beyond the Crop',
    'film',
    [
      [2874, 2986, -43],
      [3021, 3096, -89],
      [3136, 3324, -134],
      [3374, 3632, -171],
      [3687, 3850, -129],
    ],
    'splice',
  )
  path(
    'deadair',
    'Carrier Pigeons',
    'star',
    [
      [1211, 1305, -539],
      [1352, 1577, -581, -538],
      [1628, 1775, -495, -482],
      [1822, 1919, -437, -443],
      [1964, 2208, -395, -364],
      [2251, 2366, -327],
      [2415, 2669, -370, -362],
    ],
    'splice',
  )
  weather('deadair', 1880, -538, 54, 'splice')
  // Water, steam and warm air open different approaches to the old
  // drying lofts. Leave the towpaths bare for a stretch.
  weather('overflow', 2770, -237, 65, 'empty-tide')
  weather('still', 2878, -128, 37, 'imprint-weft')
  // Second visits. Keep the old roads intact beneath these optional crossings.
  path(
    'crystal-caverns',
    'The Split Ray',
    'glass',
    [
      [3355, 3491, 135, 186],
      [3531, 3672, 153, 161],
      [3706, 3853, 120, 110],
      [3602, 3688, 62],
      [3411, 3556, 16],
      [3230, 3369, -32],
    ],
    'weather-glass',
  )
  weather('crystal-caverns', 3310, -115, 40, 'weather-glass')
  path(
    'canopy',
    'The Pollen Drift',
    'leaf',
    [
      [2446, 2564, -474, -460],
      [2604, 2690, -433, -420],
    ],
    'pollen',
  )
  path(
    'marsh',
    'Floodwood',
    'reed',
    [
      [2020, 2156, -99, -83],
      [2191, 2357, -79, -52],
      [2391, 2459, -26, -23],
    ],
    'head-water',
  )
  weather('marsh', 2100, -177, 41, 'head-water')
  path(
    'cloud',
    'The Post Wind',
    'isle',
    [
      [2573, 2729, -606, -606],
      [2385, 2525, -651, -681],
      [2139, 2347, -722, -709],
    ],
    'kite-mail',
  )
  weather('cloud', 2153, -818, 48, 'kite-mail')
  path(
    'edge',
    'Behind the Hills',
    'iron',
    [
      [3067, 3243, -235, -256],
      [3299, 3429, -300],
      [3483, 3664, -343, -318],
      [3702, 3904, -264, -264],
    ],
    'negative-print',
  )
  weather('edge', 3143, -332, 60, 'negative-print')
  path(
    'frost',
    'The Lee',
    'snow',
    [
      [4314, 4512, -749, -786],
      [4562, 4734, -829, -841],
      [4778, 4874, -888, -886],
    ],
    'west-wind',
  )
  weather('frost', 4684, -923, 53, 'west-wind')
  weather('silent', 7051, -507, 41, 'rain-barrel')
  weather('burrows', 6564, -245, 54, 'mole-run')
  weather('sunset-lake', 4309, -318, 39, 'head-water')
  weather('mines', 3104, -106, 52, 'iris')
  weather('undercroft', 801, -326, 41, 'imprint-lung')
}

export const awake = (g, w) => !w.needs || g.finds.has(w.needs)
const direction = (input) => Number(!!input.right) - Number(!!input.left)
export function knot(g) {
  if (g.room || g.under || g.hero.dropping || g.trip || g.climb || g.cable) return
  return g.site.ropes.find(
    (p) => awake(g, p) && Math.abs(p.x - g.hero.x) < 20 && Math.abs(p.y + p.r + 31 - g.hero.y) < 76,
  )
}
export function swing(g, input, dt) {
  const h = g.hero
  if (!g.swing) {
    if (!input.up || g.time < g.offRope) return false
    const p = knot(g)
    if (!p) return false
    const length = Math.max(49, h.y - p.y - 31)
    g.swing = { p, length, angle: Math.asin((h.x - p.x) / length), speed: h.vx / length }
    h.ground = null
    h.buffer = h.coyote = h.vy = h.vx = 0
  }
  const s = g.swing
  const d = direction(input)
  if (d) h.dir = d
  s.speed += dt * (d * 7 - 10 * Math.sin(s.angle) - s.speed * 0.73)
  s.angle += s.speed * dt
  if (Math.abs(s.angle) > 1.15) {
    s.angle = Math.sign(s.angle) * 1.15
    s.speed *= -0.4
  }
  h.x = s.p.x + Math.sin(s.angle) * s.length
  h.y = h.lastFloor = s.p.y + 31 + Math.cos(s.angle) * s.length
  if (input.jump || input.drop || !input.up) {
    g.offRope = g.time + 0.26
    g.swing = null
    h.vx = s.length * s.speed * Math.cos(s.angle)
    h.vy = input.drop ? 0 : -Math.max(320, 315 + s.length * s.speed * Math.sin(s.angle))
    if (input.jump) g.launch = true
  }
  return true
}

export function stride(g, input, move, dt) {
  const h = g.hero,
    w = h.ground,
    d = direction(input)
  if (g.room) return move
  if (w) g.launch = false
  if (w?.spring && input.up && input.jump) {
    g.flex = { w, at: g.time }
    g.launch = true
    return { ...move, jumpSpeed: 480 }
  }
  const turf = ['whispering-pines', 'amber', 'marsh', 'samehill', 'ember', 'frost'].includes(g.site.id)
  const incline = w?.surface ? (w.surface(h.x + d * 8) - h.y) / 8 : 0
  if (d && ((input.down && turf && w === g.site.floor) || w?.style === 'snow') && incline > 0.08)
    g.coast = Math.min(322, Math.max(196, Math.abs(h.vx)) + dt * (154 + 260 * incline))
  else if (!d || (w && !input.jump)) g.coast = 0
  if (h.vy >= 0 && !w) g.launch = false
  return g.coast ? { ...move, speed: g.coast } : move
}

// Hold Up near a lip for a short pull, only on a descending arc and
// only if the traveller has actually reached the edge with her hands.
export function grip(g, input, geometry) {
  const h = g.hero,
    d = direction(input)
  if (!d || !input.up || h.ground || h.dropping || h.vy < 0 || g.flying) return
  const w = geometry.find((w) => {
    if (!w.style || w.site !== g.site || !g.site.highways.includes(w)) return false
    const x = d > 0 ? w.left : w.right
    return (x - h.x) * d >= 0 && (x - h.x) * d < 11 && h.y > w.surface(x) && h.y - w.surface(x) < 20
  })
  if (w) {
    h.x = d > 0 ? w.left : w.right
    h.y = h.lastFloor = w.surface(h.x)
    h.ground = w
    h.vy = 0
  }
}
