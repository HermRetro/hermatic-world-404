import { hull } from '../../lands/kit/behind/marks.js'
import { lineOf } from '../life/craft.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'

const { sin, cos, round } = Math

// A fracture in the same blue ice as the Glacier Lip. The left face ends
// on the bluff; the longer shelf on the right follows the downhill grade.
function glacier(b, c, p) {
  const snow = blend(p.rim, p.mid, 0.32)
  hull(b, p.near, [
    [-44, 1],
    [-40, -28],
    [-31, -34],
    [-20, -69],
    [-14, -56],
    [10, -48],
    [25, -52],
    [40, -17],
    [51, -16],
    [68, 14],
    [35, 7],
  ])
  hull(b, p.mid, [
    [-44, 1],
    [-37, -31],
    [-29, -31],
    [-20, -69],
    [-16, -49],
    [-25, -23],
    [-31, -1],
  ])
  hull(b, p.mid, [
    [8, -42],
    [24, -52],
    [36, -19],
    [52, -15],
    [68, 14],
    [43, 2],
    [26, -7],
  ])
  hull(b, snow, [
    [-41, -18],
    [-38, -31],
    [-30, -35],
    [-19, -72],
    [-13, -57],
    [10, -51],
    [25, -54],
    [32, -35],
    [23, -44],
    [12, -39],
    [4, -43],
    [-4, -32],
    [-3, -46],
    [-18, -53],
    [-28, -27],
    [-36, -27],
  ])
  hull(b, snow, [
    [34, -23],
    [51, -16],
    [64, 3],
    [49, -12],
    [39, -11],
  ])
  hull(b, c.ink, [
    [-24, 4],
    [-20, -21],
    [-12, -38],
    [7, -36],
    [14, -24],
    [19, -3],
    [29, 6],
  ])
  hull(b, p.mid, [
    [-12, 0],
    [-1, -11],
    [10, -13],
    [4, -7],
    [21, 0],
  ])
  for (const [x, y, h] of [
    [-16, -40, 11],
    [-12, -42, 9],
    [6, -42, 7],
    [10, -41, 12],
    [15, -42, 6],
  ]) {
    b.d(snow, x, y, 2, h)
    b.d(snow, x, y + h, 1, 3)
  }
}

function quarry(b, c, p, roof) {
  const { d, line } = b
  const seam = blend(c.ink, p.mid, 0.48)
  hull(b, seam, [
    [-69, 5],
    [-44, -36],
    [-36, -67],
    [-25, roof],
    [-24, -76],
    [4, -63],
    [37, roof],
    [33, -75],
    [37, -46],
    [60, 7],
  ])
  hull(b, c.ink, [
    [-39, 6],
    [-29, -46],
    [-15, -58],
    [20, -50],
    [32, -34],
    [36, 6],
  ])
  for (const side of [-1, 1]) {
    const x = side * 25
    line(c.dark, x, -1, x - 3 * side, -48, 4)
    d(p.mid, x, -29, 2, 31)
    for (const y of [-40, -12]) d(c.ink, x - 1, y, 8, 3)
    line(seam, side * 14, 4, side * 5, -18, 3)
    line(c.wood, side * 14, 3, side * 5, -18)
  }
  d(c.dark, -30, -53, 59, 6)
  d(c.shade, -30, -52, 58)
  d(c.shade, 16, -48, 1, 15)
  d(c.wood, 13, -35, 7, 10)
  d(c.light, 14, -33, 4, 6)
  halo(b.ctx, 16, -30, 25, c.light)
}

// A sailmaker's windbreak. The ridge is guyed to the existing signal
// mast on Cloud Pier, with one flap gathered clear of the threshold.
function cloud(b, c, p, ground, t) {
  const { d, line } = b
  const canvas = blend(p.far, p.rim, 0.32)
  const shadow = blend(p.near, p.mid, 0.48)
  const seam = blend(p.mid, p.far, 0.61)
  const gust = round(sin(t * 1.3) * 2)
  lineOf(b, p.near, -59, ground(-59), -7, -61, 6)
  lineOf(b, p.near, -7, -61, 33, -56, 4)
  d(c.dark, -60, ground(-59) - 5, 3, 6)
  hull(b, c.ink, [
    [-48, 5],
    [-26, -34],
    [-16, -48],
    [-7, -65],
    [9, -39],
    [35, 6],
  ])
  hull(b, shadow, [
    [-24, 4],
    [-6, -50],
    [18, 6],
  ])
  hull(b, c.ink, [
    [-17, 4],
    [-6, -41],
    [1, -32],
    [14, 6],
  ])
  hull(b, p.mid, [
    [-14, 3],
    [-4, -7],
    [11, -11],
    [15, 6],
  ])
  hull(b, c.ice, [
    [-9, 4],
    [1, -3],
    [11, -6],
    [7, -3],
    [13, -3],
    [14, 5],
  ])
  hull(b, seam, [
    [-50, 4],
    [-36, -24],
    [-9, -62],
    [-13, -33],
    [-19, -12],
    [-22, 5],
  ])
  hull(b, canvas, [
    [-50, 4],
    [-33 + gust, -27],
    [-7, -62],
    [-19, -28],
    [-32, 4],
  ])
  hull(b, p.mid, [
    [-36, 4],
    [-22, -17],
    [-7, -61],
    [-10, -30],
    [-17, -20],
    [-20, 5],
  ])
  hull(b, canvas, [
    [-7, -61],
    [14, -38],
    [19 + gust, -21],
    [35, 5],
    [16, 6],
    [10, -15],
  ])
  hull(b, seam, [
    [0, -48],
    [17, -34],
    [25 + gust, -17],
    [36, 5],
    [26, 4],
    [16, -19],
  ])
  for (let j = 0; j < 3; j++) {
    line(c.cloth, -37 + j * 3, -24 - j * 5, -34 + j * 3, -24 - j * 5)
    line(p.near, 11, -21 + j * 2, 23, -24 + j * 2)
  }
  line(p.near, -10, -70, -4, -56, 2)
  line(p.near, -3, -69, -12, -54, 2)
  d(c.cloth, -9, -64, 7, 2)
}
// At the top, the long seam in the summit shelf comes up through
// broken plates. The tall windsock on this ledge already marks the way.
function ridge(b, c) {
  const { line, d } = b
  const blue = '#354971',
    deep = '#243357',
    snow = '#dbdfec'
  hull(b, blue, [
    [-139, 4],
    [-106, -13],
    [-81, -17],
    [-59, -40],
    [-16, -55],
    [17, -79],
    [25, -61],
    [34, -33],
    [61, -4],
    [78, 4],
  ])
  hull(b, deep, [
    [-110, 1],
    [-83, -14],
    [-68, -15],
    [-46, -34],
    [-20, -44],
    [13, -72],
    [-4, -32],
    [17, 4],
  ])
  hull(b, '#526a94', [
    [15, -76],
    [26, -44],
    [35, -29],
    [65, 2],
    [44, -3],
    [16, -13],
    [7, -36],
  ])
  hull(b, '#98b0ce', [
    [-132, 3],
    [-104, -14],
    [-84, -19],
    [-61, -40],
    [-19, -56],
    [21, -85],
    [-9, -47],
    [-38, -37],
    [-54, -23],
    [-62, -18],
    [-59, -28],
    [-81, -13],
  ])
  hull(b, snow, [
    [-130, 1],
    [-106, -15],
    [-84, -20],
    [-62, -42],
    [-19, -57],
    [22, -86],
    [30, -50],
    [19, -70],
    [-12, -48],
    [-51, -36],
    [-72, -23],
    [-87, -16],
  ])
  hull(b, c.ink, [
    [-37, 5],
    [-19, -33],
    [5, -54],
    [16, -8],
    [30, 6],
  ])
  hull(b, blue, [
    [-19, 6],
    [6, -15],
    [15, -13],
    [3, -10],
    [20, 2],
  ])
  line('#aec5db', -30, -11, -21, -33, 2)
  for (let i = 0; i < 5; i++) d('#a4bbdb', -49 + i * 7, -38 - i * 2, 1, 6 + ((i * 3) % 7))
}

// The high pier meets the other side of the shelf from below. Leave
// blue daylight through the crack and a snagged strip of sail on the ice.
function cleft(b, t) {
  const { line, d } = b
  const deep = '#213357',
    mid = '#374f78',
    ice = '#627fa3'
  hull(b, deep, [
    [-101, 7],
    [-50, -22],
    [-28, -90],
    [-51, -185],
    [-21, -220],
    [79, -220],
    [51, -153],
    [81, -33],
    [121, 5],
  ])
  hull(b, mid, [
    [-97, 6],
    [-45, -28],
    [-19, -82],
    [-30, -195],
    [2, -220],
    [-4, -135],
    [21, -92],
    [-21, -54],
    [-32, -17],
  ])
  hull(b, ice, [
    [-79, -2],
    [-38, -28],
    [-14, -109],
    [-20, -56],
    [-27, -26],
  ])
  hull(b, '#141e3c', [
    [-25, 3],
    [-13, -56],
    [18, -93],
    [27, -42],
    [47, 3],
  ])
  hull(b, '#67648b', [
    [-18, 1],
    [-8, -47],
    [15, -75],
    [8, -49],
    [24, 1],
  ])
  hull(b, '#b19cb5', [
    [-13, -1],
    [-9, -38],
    [6, -53],
    [0, -33],
    [19, 3],
  ])
  hull(b, mid, [
    [37, -192],
    [51, -135],
    [80, -29],
    [102, -5],
    [59, -13],
    [34, -56],
    [49, -28],
    [26, -116],
  ])
  hull(b, ice, [
    [36, -128],
    [58, -70],
    [66, -31],
    [49, -61],
  ])
  hull(b, '#b6ccdf', [
    [10, -79],
    [18, -91],
    [21, -60],
    [16, -74],
    [12, -63],
  ])
  for (let i = 0; i < 3; i++) {
    const u = (i * 0.32 + t * 0.17) % 1
    d('#e6e4f495', 31 - u * 89, -15 - i * 8 + 4 * sin(6 * u + i), 2 + 6 * sin(u * Math.PI))
  }
  line('#242c47', -53, -1, -41, -32, 3)
  const y = -21 + round(2 * sin(t * 2))
  hull(b, '#b77785', [
    [-41, -31],
    [-44, -24],
    [-66, y],
    [-55, y - 6],
    [-65, y - 9],
  ])
  d('#efd4ae', -43, -30, 3, 6)
}

export function summit(b, c, p, roof, ground, t, inside) {
  if (inside) {
    if (p.id === 'frost') return ridge(b, c)
    if (p.id === 'cloud') return cleft(b, t)
    // The mine mouth backs onto the support of the upper ore chute.
    hull(b, '#212039', [
      [-100, 3],
      [-40, -33],
      [-5, -74],
      [24, -154],
      [65, -154],
      [42, -72],
      [57, 2],
    ])
    hull(b, '#36304c', [
      [3, -78],
      [23, -141],
      [28, -92],
      [17, -44],
    ])
    b.line('#584562', -37, -29, -18, -45, 2)
    b.line('#584562', -18, -45, -11, -65)
  }
  if (p.id === 'frost') glacier(b, c, p)
  if (p.id === 'mines') quarry(b, c, p, roof ?? -83)
  if (p.id === 'cloud') cloud(b, c, p, ground, t)
}

function millrace(b, c, p, t) {
  const { d, disk } = b
  const stone = p.night ? '#1c2a43' : '#24384c'
  const mortar = p.night ? '#10172b' : '#151d33'
  const trim = p.night ? '#354865' : '#405969'
  // A side arch in the foot of the existing aqueduct pier.
  for (let i = 0; i < 6; i++) {
    const y = -10 * i - 8,
      x = -54 + i * 5
    d(mortar, x, y, 74 - i * 7, 21)
    for (let j = 0; j < 3; j++) d(stone, x + j * (24 - 2 * i), y + 1, 23 - 2 * i, 9)
  }
  disk(mortar, -11, -25, 23, 26)
  disk(trim, -11, -25, 22, 25)
  disk(stone, -11, -25, 21, 24)
  disk(c.ink, -11, -25, 17, 19)
  d(c.ink, -28, -26, 35, 30)
  hull(b, mortar, [
    [-27, 4],
    [-13, -14],
    [-3, -14],
    [20, 4],
  ])
  for (let j = 0; j < 4; j++) d(trim, -16 + j * 3 + 3 * sin(t + j), -8 + j * 2, 8)
}

function lock(b, c, p, roof, t) {
  const { d, disk } = b
  const metal = blend(p.mid, c.iron, 0.4)
  d(c.ink, -17, roof, 35, 8 - roof)
  d(metal, -15, roof, 29, 4 - roof)
  d(p.near, -9, roof, 18, -roof)
  for (const y of [-75, -56]) {
    d(c.ink, -21, y, 43, 8)
    d(metal, -20, y + 1, 41, 4)
    d(c.steel, -18, y + 1, 7)
  }
  disk(c.ink, 0, -23, 29)
  disk(metal, 0, -23, 27)
  disk(p.near, 0, -23, 23)
  disk(c.ink, 0, -23, 19)
  d(c.ink, -17, -18, 35, 22)
  for (let i = 0; i < 8; i++) {
    const a = 0.7854 * i
    if (sin(a) < 0.85) disk(p.near, 25 * cos(a), -23 + 25 * sin(a), 2)
  }
  const drop = round(31 * ((t * 0.52) % 1))
  d(c.steel, -8, -37 + drop, 1, 3)
  d(c.iron, -14, -4, 11)
  d(c.steel, 1, -3, 8)
}

// The inspection hatch rises from the quay like a capped pipe.
// Its door swings out on the right, clear of the ferry landing.
function spillway(b, c, p, t) {
  const { d, disk } = b
  const iron = blend(c.ink, p.near, 0.55)
  const plate = blend(p.mid, c.steel, 0.28)
  disk(iron, 3, -45, 28, 10)
  disk(plate, 3, -47, 26, 7)
  // Twin conduits from the sill return to the lower deck.
  for (const x of [-40, 38]) {
    d(c.ink, x, -23, 8, 34)
    d(plate, x + 2, -21, 4, 27)
    d(c.ink, x < 0 ? x : x - 9, -25, 18, 8)
    d(plate, x < 0 ? x + 2 : x - 9, -23, 15, 4)
    d(c.ink, x - 1, -14, 10, 4)
    d(p.mid, x, -13, 8, 2)
  }
  d(c.ink, -25, -46, 57, 51)
  d(p.near, -23, -44, 51, 49)
  for (const y of [-44, -11]) {
    d(c.ink, -28, y, 63, 6)
    d(plate, -27, y + 1, 60, 2)
    for (let j = 0; j < 8; j++) d(p.mid, -24 + j * 8, y + 2, 2, 2)
  }
  d(iron, -11, -40, 32, 48)
  d(c.ink, -9, -38, 28, 44)
  d(p.mid, 18, -38, 14, 44)
  d(c.iron, 20, -35, 10, 44)
  disk(iron, 25, -27, 4, 7)
  disk(c.steel, 25, -28, 2, 5)
  d(c.ice, 24, -29, 2, 3)
  d(c.grain, 20, -15, 3, 2)
  d(c.iron, -8, -4, 26, 3)
  const v = round((t * 20) % 35)
  if (v < 30) d(c.steel, 8, v - 34, 1, 3)
  else d(c.steel, 6, -5, 5)
}
// This side of the race meets the tall mullion between the mill
// windows. Stone ribs spread out to take the load above the opening.
function sluice(b, t) {
  const { d, disk, line } = b
  const shadow = '#14233b',
    stone = '#254054',
    trim = '#426272'
  d(shadow, -32, -127, 72, 128)
  d(stone, -26, -124, 60, 123)
  for (let j = 0; j < 7; j++) {
    const y = -82 + j * 13,
      x = -33 - j * 5
    d(shadow, x, y, 73 + j * 9, 14)
    d(stone, x + 2, y + 1, 69 + j * 9, 12)
    d(trim, x + 2, y + 1, 10, 1)
    d(shadow, x + 13 + (j % 2) * 10, y, 2, 12)
  }
  d(shadow, -34, -126, 74, 11)
  d(trim, -31, -123, 67, 2)
  disk(shadow, -4, -30, 34)
  disk(trim, -4, -30, 32)
  disk(stone, -4, -30, 29)
  disk(shadow, -4, -30, 24)
  d(shadow, -28, -31, 49, 34)
  d('#422f43', -21, -31, 35, 33)
  d('#965457', -21, -31, 35, 19)
  disk('#ffc67e', 4, -21, 6)
  d('#344259', -22, -18, 36, 17)
  for (let j = 0; j < 4; j++) d('#c58466', -4 + 3 * sin(t + j), -17 + 3 * j, 10 - j)
  for (const x of [-19, -13, -7]) line(shadow, x, -40, x, -21)
}

function headwall(b, c) {
  const { d, line } = b
  d(c.ink, -57, -60, 120, 62)
  for (let j = 0; j < 4; j++) {
    const x = -54 + j * 29
    d('#1f354c', x, -57, 26, 61)
    d('#314f60', x, -57, 2, 61)
    for (const y of [-54, -7]) d('#557988', x + 4, y, 2, 2)
  }
  for (const x of [-53, 49]) {
    line(c.ink, x, -1, x * 0.36, -77, 6)
    line('#355063', x, -2, x * 0.36, -77, 2)
  }
}

export function mill(b, c, p, roof, t, inside) {
  if (inside && p.id === 'sunset-lake') return sluice(b, t)
  // The local riser ends at the transverse beam above the wheel.
  if (inside && p.id === 'waterworks') return lock(b, c, p, -81, t)
  if (inside && p.id === 'overflow') headwall(b, c)
  if (p.id === 'sunset-lake') millrace(b, c, p, t)
  if (p.id === 'waterworks') lock(b, c, p, roof, t)
  if (p.id === 'overflow') spillway(b, c, p, t)
}
