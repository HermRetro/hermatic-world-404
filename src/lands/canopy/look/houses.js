import { col0, row0 } from '../squares.js'

// Seven dark houses behind the Street, each with a door that once had a ladder. How high a door is over the boards
// is what the ladders are about, so those rows stay as they are. The hut is the station's.
// `at` is the door: its column, and the row of its sill.
/** @typedef {{ at: number[], wide: number, high: number, wall: number, roof: string, hung?: number,
 *   near?: boolean }} House */
/** @type {House[]} */
export const houses = [
  { at: [39, 29], wide: 78, high: 56, wall: 1, roof: 'gable' },
  { at: [90, 32], wide: 62, high: 54, wall: 0, roof: 'round' },
  { at: [109, 27], wide: 74, high: 58, wall: 2, roof: 'gable', hung: 6 },
  { at: [120, 30], wide: 58, high: 64, wall: 1, roof: 'tall', hung: 12 },
  { at: [149, 33], wide: 66, high: 50, wall: 2, roof: 'round' },
  { at: [156, 28], wide: 60, high: 52, wall: 0, roof: 'gable' },
  { at: [162, 31], wide: 56, high: 48, wall: 1, roof: 'round' },
  { at: [168, 25], wide: 92, high: 58, wall: 0, roof: 'gable' },
  { at: [5, 5], wide: 70, high: 54, wall: 2, roof: 'tall', near: true },
]
const walls = [
  ['#3d2440', '#4c2c47', '#6d3f4e'],
  ['#41263a', '#54304a', '#7d4a52'],
  ['#33263f', '#443350', '#655064'],
]
// The same walls on wash day.
const noon = [
  ['#8d4c47', '#c57351', '#ffcc87'],
  ['#7a5a72', '#a98aa0', '#e4d3c0'],
  ['#4f7f86', '#7fb0ac', '#d6e6c8'],
]
const bright = ['#703a48', '#a45658', '#d48a59']

const line = {
  gable: (u) => 26 * (1 - Math.abs(u)),
  tall: (u) => 40 * (1 - Math.abs(u) ** 0.8),
  round: (u) => 20 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)),
}

/** How far from its door the windows of a house are. */
export function windowsOf(wide) {
  const side = wide > 70 ? wide / 2 - 15 : wide / 2 - 13
  return wide > 64 ? [-side, side] : [side]
}

/** @param {any} b @param {number} x @param {number} sill @param {House} house @param {boolean} then */
function facade(b, x, sill, { wide, high, wall, roof, hung, near }, then) {
  const { d } = b
  const [shade, face, light] = near ? bright : then ? noon[wall] : walls[wall]
  const l = Math.round(x - wide / 2)
  const top = sill - high
  if (hung)
    for (const u of [8, wide - 10]) {
      d('#17122b', l + u - 1, top - hung * 16, 4, hung * 16)
      d('#7a5450', l + u, top - hung * 16, 1, hung * 16)
    }
  d('#17122b', l - 1, top - 1, wide + 2, high + 9)
  d(face, l, top, wide, high)
  // Shingles, each row a little over the next.
  for (let v = 0; v < high; v += 7) {
    d(shade, l, top + v + 6, wide, 1)
    for (let u = (v % 2) * 5 + 4; u < wide; u += 10) d(shade, l + u, top + v, 1, 6)
  }
  d(light, l, top, 2, high)
  d(shade, l + wide - 7, top, 7, high)
  const over = 7
  for (let u = -over; u < wide + over; u++) {
    const part = ((u - wide / 2) / (wide / 2 + over)) * 1
    const up = Math.round(line[roof](part)) + 3
    d('#17122b', l + u, top - up - 1, 1, up + 6)
    d(near ? '#573046' : '#2e1f3b', l + u, top - up, 1, up + 4)
    d(near ? '#ffcc87' : light, l + u, top - up, 1, 1)
    if ((u + 60) % 6 === 0) d('#17122b', l + u, top - up + 2, 1, up)
  }
  // The floor beam sticks out on both sides.
  d('#17122b', l - 6, sill - 1, wide + 12, 9)
  d(shade, l - 5, sill, wide + 10, 7)
  d(light, l - 5, sill, wide + 10, 1)
  // A door she could go through, and a window without light.
  d('#17122b', x - 10, sill - 38, 20, 37)
  d(near ? '#41234b' : '#251a35', x - 8, sill - 36, 16, 35)
  d(shade, x, sill - 36, 1, 35)
  d(light, x - 9, sill - 37, 18, 1)
  d('#d48a59', x + 4, sill - 18, 2, 2)
  for (const u of windowsOf(wide)) {
    d('#17122b', x + u - 7, sill - 33, 14, 17)
    d('#1c2748', x + u - 5, sill - 31, 10, 13)
    d('#2f7f97', x + u - 8, sill - 32, 3, 15)
    d(light, x + u - 7, sill - 16, 14, 1)
    d(shade, x + u, sill - 31, 1, 13)
  }
}

const listed = new Map(houses.map((one) => [one.at.join(), one]))
export function town(b, s, _, { page }) {
  const one = listed.get(s.col - col0 + ',' + (s.row - row0))
  if (!one) return
  if (!one.hung && !one.near && one.at[0] !== 39) {
    // A dark fork under the sill, tied into the street on the side
    // opposite the pull. Leave the ladder's path clear.
    const x = s.x - 14
    const y = s.y + 5
    const long = (36 - one.at[1])*16 - 5
    const wood = page==='then'?'#935746':'#50304a'
    const rim = page==='then'?'#dd9463':'#784450'
    b.d('#17122b', x-5,y,11,long)
    b.d(wood,x-4,y,8,long)
    b.d(rim,x-4,y,2,long)
    for (const [span, fall] of [[-14,16],[32,32]]) {
      b.line('#17122b',x+span,y,x,y+fall,8)
      b.line(wood,x+span,y,x,y+fall,5)
    }
    b.d('#17122b',x-7,y+long-7,15,7)
    b.d(wood,x-6,y+long-6,13,6)
    b.d(rim,x-6,y+long-6,13,1)
  }
  facade(b, s.x, s.y, one, page === 'then')
}
town.along = 19
town.across = 4
