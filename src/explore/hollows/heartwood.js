import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { bag } from '../life/craft.js'

const { sin, round } = Math

function shelf({ disk, d }, x, y, r, c) {
  disk(c.ink, x, y + 2, r, 3)
  disk(c.grain, x, y, r, 3)
  disk(c.wood, x, y - 2, r, 3)
  d(c.rope, x - r + 3, y - 4, r - 2)
}

// The path curls out of sight behind the nearer root. Its wide end is
// level with the road, even on the branch on the far side of the den.
function footpath(b, c, ground) {
  const bend = blend(c.dark, c.shade, 0.46)
  for (let i = 0; i < 18; i++) {
    const u = i / 17,
      half = Math.round(17 - 14 * u),
      center = Math.round(7 * Math.sin(u * 4.2))
    const soil = i < 4 ? c.shade : i < 11 ? bend : c.dark
    for (let x = center - half; x <= center + half; x++) b.d(soil, x, ground(x) - i - 1)
  }
  b.d(c.wood, 7, -7, 4)
  b.d(c.grain, -5, -2, 3)
  b.d(c.wood, 2, -4, 3)
  b.d(c.wood, 0, -10, 2)
}

// Run the bark back to the fork above the den. In the stores a split
// in the same tree has been shored up with salvaged boards.
function fork(b, c) {
  const { line, disk } = b
  hull(b, '#251a30', [
    [-99, 5],
    [-50, -33],
    [-32, -81],
    [-47, -113],
    [-83, -146],
    [-90, -177],
    [-64, -182],
    [-8, -147],
    [12, -119],
    [22, -75],
    [19, -52],
    [41, -16],
    [79, 6],
  ])
  hull(b, '#462738', [
    [-92, 5],
    [-49, -37],
    [-29, -86],
    [-51, -122],
    [-77, -148],
    [-89, -178],
    [-69, -179],
    [-32, -129],
    [-15, -91],
    [-27, -56],
    [-41, -15],
    [-57, 5],
  ])
  hull(b, '#392239', [
    [-63, -173],
    [-11, -141],
    [8, -112],
    [18, -66],
    [15, -46],
    [25, -30],
    [11, -40],
    [5, -88],
    [-16, -134],
  ])
  hull(b, '#5c3240', [
    [-80, 4],
    [-45, -38],
    [-31, -79],
    [-36, -47],
    [-51, -16],
  ])
  line('#694039', -74, -143, -49, -119, 2)
  for (let i = 0; i < 4; i++) {
    const x = -63 + 6 * i,
      y = -4 - i * 5
    disk('#233139', x, y, 12, 6)
    disk(c.pine, x, y - 2, 10, 4)
  }
}

// The existing Fox Track trunk widens at ground level. Let the grain run
// around the split, losing the outline where the wood meets itself.
function pine(b, c, ground, inside) {
  const { d, line, disk } = b
  const moss = blend(c.iron, c.pine, 0.52)
  if (inside) fork(b, c)
  hull(b, c.ink, [
    [-62, 6],
    [-44, -7],
    [-36, -22],
    [-27, -70],
    [-21, -88],
    [5, -93],
    [16, -61],
    [25, -24],
    [34, -10],
    [55, 6],
  ])
  hull(b, c.dark, [
    [-60, 7],
    [-42, -6],
    [-33, -22],
    [-25, -77],
    [-19, -92],
    [-10, -110],
    [2, -95],
    [14, -60],
    [23, -23],
    [33, -8],
    [52, 6],
  ])
  hull(b, c.shade, [
    [-60, 7],
    [-39, -6],
    [-31, -23],
    [-23, -80],
    [-22, -61],
    [-15, -88],
    [-19, -56],
    [-27, -20],
    [-33, -6],
    [-49, 7],
  ])
  hull(b, c.ink, [
    [-30, 7],
    [-18, -15],
    [-17, -31],
    [-12, -42],
    [-4, -48],
    [0, -60],
    [2, -49],
    [10, -43],
    [15, -36],
    [18, -19],
    [25, 6],
  ])
  hull(b, '#0b1021', [
    [-20, 4],
    [-14, -21],
    [-14, -31],
    [-10, -39],
    [0, -45],
    [10, -37],
    [14, -15],
    [20, 5],
  ])
  hull(b, c.shade, [
    [-40, 7],
    [-24, -10],
    [-18, -36],
    [-20, -13],
    [-24, -4],
    [-31, 7],
  ])
  hull(b, c.shade, [
    [16, -36],
    [21, -20],
    [40, 6],
    [27, 4],
    [19, -11],
  ])
  line(c.shade, -15, -50, -6, -61)
  line(c.shade, 6, -50, 11, -46)
  line(c.ink, -9, -82, -12, -57)
  for (const [x, y, r] of [
    [-27, -45, 6],
    [-24, -39, 4],
    [21, -21, 5],
  ])
    shelf(b, x, y, r, c)
  for (const [x, y, r] of [
    [-46, -4, 8],
    [-36, -8, 6],
    [-33, -13, 4],
    [30, -5, 5],
    [37, -3, 7],
  ]) {
    disk(moss, x, y, r, 4)
    disk(c.pine, x - 1, y - 2, r - 1, 3)
    d(c.sage, x - r + 2, y - 5, r - 1)
  }
  if (inside) {
    const horizon = blend(c.iron, c.rope, c.night ? 0.18 : 0.41)
    hull(b, horizon, [
      [-11, -24],
      [-9, -33],
      [-1, -40],
      [7, -36],
      [12, -19],
      [10, -10],
      [-11, -12],
    ])
    b.pine(-5, -10, 23, c.dark)
    b.pine(7, -10, 19, c.dark)
  }
  footpath(b, c, ground)
}

// Follow a lateral root from the nursery ceiling to the dark gap in
// the bank. Its little bracket fungi follow the same bend as the bark.
function nursery(b, c, ground, roof) {
  const { line } = b
  const shadow = blend(c.ink, c.iron, 0.45)
  const bark = blend(c.dark, c.pine, 0.38)
  const vein = blend(c.iron, c.pine, 0.68)
  hull(b, shadow, [
    [-60, 7],
    [-36, -13],
    [-21, -39],
    [14, -80],
    [29, roof],
    [69, roof],
    [69, 8],
  ])
  hull(b, c.ink, [
    [-24, 4],
    [-17, -26],
    [3, -47],
    [17, -50],
    [22, -36],
    [18, -13],
    [24, 6],
  ])
  hull(b, bark, [
    [-58, 7],
    [-37, -8],
    [-12, -48],
    [24, -83],
    [37, roof],
    [54, roof],
    [30, -80],
    [23, -55],
    [-8, -37],
    [-22, -9],
    [-38, 7],
  ])
  hull(b, vein, [
    [-47, 2],
    [-14, -43],
    [25, -81],
    [38, roof],
    [28, -81],
    [-10, -42],
  ])
  hull(b, c.ink, [
    [38, roof],
    [52, -94],
    [33, -44],
    [36, -15],
    [59, 5],
    [69, 6],
    [45, -21],
    [41, -43],
    [62, -96],
    [43, roof],
  ])
  for (let j = 0; j < 5; j++) {
    const x = 5 * j - 9,
      y = -36 - j * 3
    line(bark, x, y, x + 1, y + 6 + ((j * 7) % 10))
  }
  const fungus = { ...c, wood: c.pine, grain: c.sage, rope: c.rim }
  for (const [x, y, r] of [
    [25, -64, 10],
    [32, -57, 6],
    [-27, -25, 7],
    [-34, -14, 5],
  ])
    shelf(b, x, y, r, fungus)
  footpath(b, c, ground)
}

function store(b, c, roof) {
  const { d, line } = b
  const lintel = roof ?? -57
  const wood = blend(c.wood, c.dark, 0.62)
  const shade = blend(c.ink, c.shade, 0.46)
  if (roof == null) {
    // A boarded recess cut into a live trunk. Bark curls over the
    // lintel, leaving the upper wood open to the old grain behind it.
    hull(b, '#26192c', [
      [-92, 5],
      [-57, -19],
      [-46, -54],
      [-39, -90],
      [-22, -115],
      [-27, -78],
      [7, -82],
      [35, -70],
      [56, -22],
      [90, 5],
    ])
    hull(b, '#452637', [
      [-80, 2],
      [-48, -25],
      [-44, -69],
      [-25, -104],
      [-38, -49],
      [-35, -20],
      [-54, 1],
    ])
    hull(b, '#4e2938', [
      [28, -65],
      [43, -59],
      [55, -25],
      [78, 1],
      [55, 1],
      [43, -24],
    ])
    for (let i = 0; i < 9; i++) {
      const top = -58 - round(14 * sin(i * 0.4))
      d(wood, i * 8 - 35, top, 7, -top)
    }
    line(c.ink, -38, -57, -8, -76, 4)
    line(c.ink, -8, -76, 35, -57, 4)
    line(c.shade, -38, -57, -8, -76, 2)
    line(c.shade, -8, -76, 35, -57, 2)
    for (const x of [43, 62]) bag(b, { ...c, rope: wood, cloth: c.wood }, x, 0, x === 43 ? 13 : 8)
    shelf(b, -44, -37, 7, c)
  } else {
    hull(b, shade, [
      [-69, 10],
      [-45, -28],
      [-48, -55],
      [-26, -71],
      [18, -65],
      [47, -43],
      [64, 7],
    ])
  }
  d(c.ink, -20, -47, 41, 53)
  for (const j of [-1, 1]) {
    const x = j * 26
    d(c.ink, x - 3, lintel, 7, -lintel + 9)
    d(wood, x - 1, lintel, 4, -lintel + 9)
    line(c.ink, x - 2, -27, 13 * j - 2, -51, 5)
    line(wood, x, -27, 13 * j, -51, 2)
    d(shade, 15 * j - 1, -37, 3, 40)
    d(c.shade, 16 * j, -36, 1, 38)
  }
  d(c.ink, -39, -55, 79, 7)
  d(wood, -37, -54, 75, 4)
  d(c.wood, -37, -54, 51)
  d(shade, -16, -37, 32, 4)
  for (let i = 0; i < 4; i++) line(shade, -20 + i * 11, 5, -10 + i * 6, -11, 2)
  d(c.shade, 8, -24, 5, 6)
  d(c.grain, 9, -23, 2, 3)
  bag(b, { ...c, rope: wood, cloth: c.wood }, -36, 0, 9)
}

// The loft is the back wall of the bird hide. The open leaf is set in the
// same studs as the lookout window. Beyond the jamb is the far canopy.
function loft(b, c, t) {
  const { d, line, disk } = b
  const ink = '#20172b'
  const wall = '#422736'
  const beam = '#673a39'
  const sun = '#ba7552'
  const ridge = -80
  hull(b, ink, [
    [-217, -119],
    [ridge, -217],
    [62, -116],
    [62, 1],
    [-217, 1],
  ])
  for (let i = 0; i < 17; i++) {
    const x = -212 + i * 16
    d(i % 4 === 1 ? '#492938' : wall, x, -118, 15, 120)
    d('#352035', x, -117, 2, 117)
    d('#563038', x + 11, -117 + ((i * 79) % 59), 1, 32)
  }
  for (let i = -8; i <= 8; i++) {
    const y = -208 + 11 * Math.abs(i)
    d('#49283c', ridge + i * 16 - 8, y, 15, -y - 109)
  }
  for (const side of [-1, 1]) {
    line(ink, ridge - 4, -216, ridge + side * 156, -108, 9)
    line('#935948', ridge - 4, -218, ridge + side * 156, -110, 3)
    line(beam, ridge + side * 52, -121, ridge + side * 52, -168, 4)
  }
  d(ink, -223, -124, 295, 13)
  d(beam, -219, -120, 287, 5)
  d(sun, -216, -120, 282)
  for (const x of [-214, -64, 49]) {
    d(ink, x, -111, 9, 112)
    d(beam, x + 2, -111, 5, 111)
    d('#864939', x + 2, -108, 1, 108)
    d(ink, x - 3, -111, 15, 7)
    d(beam, x - 1, -110, 11, 4)
  }
  d(ink, -193, -104, 105, 81)
  d('#607ca0', -187, -99, 93, 69)
  disk('#ffdf96', -116, -82, 12)
  for (let i = 0; i < 7; i++) b.pine(-180 + i * 13, -30, 30 + 12 * sin(i * 7), '#202742')
  d('#382134', -143, -99, 5, 69)
  d('#382134', -187, -63, 93, 4)
  d(beam, -195, -31, 110, 6)
  d(sun, -193, -31, 105)
  d(ink, -30, -80, 64, 84)
  d(beam, -26, -76, 56, 7)
  d(sun, -26, -76, 52)
  d(c.night ? '#1a3540' : '#305958', -19, -64, 41, 64)
  b.pine(-15, 0, 51, '#13232f')
  b.pine(6, 0, 44, '#162b36')
  for (let j = 0; j < 3; j++) d(c.sage, -12 + j * 9, -24 - j * 11 + sin(t + j) * 3, 1, 2)
  hull(b, '#352033', [
    [10, -58],
    [24, -67],
    [24, 2],
    [10, -4],
  ])
  hull(b, beam, [
    [12, -56],
    [21, -62],
    [21, 0],
    [12, -4],
  ])
  d(sun, 12, -31, 2, 3)
  for (const y of [-55, -16]) d(ink, 18, y, 10, 3)
  d(ink, -21, -4, 33, 4)
  d('#865046', -18, -4, 29)
  // One warm wall light beside the door replaces the old floating beacon.
  line(ink, -52, -70, -43, -83, 3)
  d(ink, -57, -84, 22, 4)
  d(beam, -53, -84, 18)
  d(ink, -41, -83, 2, 11)
  disk(ink, -40, -67, 7, 10)
  disk('#aa6344', -40, -67, 5, 7)
  d('#ffb765', -43, -72, 7, 10)
  d('#fff3be', -42, -71, 3, 7)
  d(ink, -47, -75, 15, 3)
  halo(b.ctx, -40, -67, 37, '#ffad53')
}

// A bird blind woven from the same long leaves and sticks as the nest.
// Keep the eaves low on the nest side so the owlets can peer over them.
function blind(b, c, ground, t) {
  const { d, line, disk } = b
  const shadow = blend(c.ink, c.pine, 0.32)
  const reed = blend(c.wood, c.pine, 0.5)
  const fern = blend(c.sage, c.pine, 0.33)
  const moss = blend(c.pine, c.dark, 0.44)
  // Grow the screens out along the nest. The tips tuck behind its
  // branches, keeping the space above the owlets free.
  for (const side of [-1, 1]) {
    const reach = side < 0 ? 68 : 88
    const branch = (x) => -4 - round((1 - x / reach) * (19 + 7 * sin(x * 0.075)))
    for (let j = 0; j < 4; j++)
      line(
        j % 2 ? reed : shadow,
        side * (21 + j * 6),
        -24 + j * 5,
        side * (reach - 5 * j),
        ground(reach * side) + 3,
        2,
      )
    for (let x = reach; x >= 26; x -= 4) {
      const y = branch(x) + round(sin(x * 0.6) * 2)
      const length = 6 + round(3 * sin(x * 7 + t * 0.65))
      hull(b, x % 3 ? moss : shadow, [
        [side * (x - 5), y],
        [side * x, y - length],
        [side * (x + 9), y + 4],
        [side * (x + 2), ground(side * x) + 1],
      ])
      line(x % 3 ? c.pine : reed, side * (x - 3), y - 1, side * (x + 4), y + 1)
    }
  }
  for (let x = -34; x <= 34; x++) {
    const u = x / 35
    const y = -10 - Math.round(40 * Math.sqrt(1 - u * u))
    d(shadow, x, y, 1, ground(x) - y + 1)
    for (let j = 3; j < 42; j += 5) {
      const v = y + j
      d((x + j * 4) % 11 === 0 ? shadow : reed, x, v, 1, 2)
    }
  }
  disk(c.ink, 0, -23, 17, 19)
  d(c.ink, -17, -23, 35, 29)
  disk(shadow, 1, -19, 12, 14)
  d(shadow, -11, -19, 25, 22)
  d(c.ink, -8, -22, 15, 20)
  for (let j = 0; j < 3; j++) {
    const x = -14 + 10 * j
    line(reed, x, ground(x) + 2, x * 0.4, -7, 2)
  }
  line(moss, -12, -5, 10, -6)
  for (const x of [-20, 20]) {
    d(c.ink, x - 2, -38, 5, 43)
    d(reed, x - 1, -38, 2, 44)
    for (let j = 0; j < 3; j++) d(fern, x - 2, -31 + j * 3, 5)
  }
  // Split palm blades overlap in two courses, curling round the jambs.
  for (let j = -5; j <= 5; j++) {
    const x = j * 6,
      y = -40 + Math.round(j * j * 0.79 + sin(j * 5) * 2)
    const dx = Math.round(j * 1.8 + 1.6 * Math.sin(t * 1.5 + j))
    const tip = [x + dx, y + 6]
    hull(b, shadow, [[x - 6, y - 7], [x, y - 16], [x + 7, y - 10], tip])
    hull(b, c.pine, [[x - 5, y - 8], [x, y - 15], [x + 6, y - 11], tip])
    line(moss, x, y - 13, x + dx, y + 4)
    line(fern, x - 2, y - 12, x - 2 + dx, y - 3)
  }
  for (let j = 0; j < 6; j++) {
    const x = -22 + j * 8,
      y = -51 + Math.round((j - 2.5) ** 2 * 1.7 + sin(j * 4) * 2)
    disk(moss, x, y, 8, 5)
    disk(c.pine, x - 1, y - 2, 6, 4)
    d(fern, x - 4, y - 5, 6)
  }
}

export function heartwood(b, c, site, ground, t, roof, inside) {
  if (site === 'whispering-pines') pine(b, c, ground, inside)
  if (site === 'root') {
    const bark = inside ? { ...c, pine: '#5e3a42', iron: '#382238', sage: '#9c5548', rim: '#e58951' } : c
    nursery(b, bark, ground, roof ?? -105)
  }
  if (site === 'burrows') store(b, c, roof)
  if (site === 'canopy') {
    if (inside) loft(b, c, t)
    else blind(b, c, ground, t)
  }
}
