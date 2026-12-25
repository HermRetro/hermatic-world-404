// The mark of whoever made the paper: a moth, as wide as a house, thinner than the rest of the sheet. In
// front it is a little darker than the white, behind a little of the light comes through it.
import { across, down } from './places.js'

const middle = { x: across(122), y: down(25.7) }
const [half, above, under] = [124, 78, 78]
const tall = above + under

// One side of it, from the body outwards.
const wings = [
  [
    [4, -18],
    [26, -50],
    [66, -72],
    [106, -68],
    [119, -56],
    [106, -34],
    [98, -14],
    [62, 0],
    [4, 4],
  ],
  [
    [4, 4],
    [44, 6],
    [76, 16],
    [84, 34],
    [74, 50],
    [60, 52],
    [52, 70],
    [38, 60],
    [20, 48],
    [6, 26],
  ],
]
const eyes = [
  { x: 76, y: -40, r: 13 },
  { x: 52, y: 32, r: 9 },
]

const within = (shape, x, y) => {
  let inside = false
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [[ax, ay], [zx, zy]] = [shape[i], shape[j]]
    if (ay > y !== zy > y && x < ((zx - ax) * (y - ay)) / (zy - ay) + ax) inside = !inside
  }
  return inside
}

/** 0 beside it, 1 wing, 2 the lines in and around it, 3 the rings on its wings. */
function mark(x, y) {
  if (Math.hypot(x / 6, (y + 2) / 30) < 1)
    return y % 6 === 0 || Math.hypot(x / 5, (y + 2) / 29) > 0.86 ? 2 : 1
  // Its feelers bend outwards and are feathered.
  if (y < -28 && y > -66) {
    const bow = 3 + ((-28 - y) / 38) ** 1.6 * 30
    if (Math.abs(x - bow) < 1.2 || (y % 4 === 0 && x > bow && x < bow + 5)) return 2
  }
  const wing = wings.find((shape) => within(shape, x, y))
  if (!wing) return 0
  for (const { x: u, y: v, r } of eyes) {
    const far = Math.hypot(x - u, y - v)
    if (far < r) return far > r - 2 || far < r * 0.4 ? 3 : 1
  }
  const near = [
    [x + 2, y],
    [x - 2, y],
    [x, y + 2],
    [x, y - 2],
  ]
  if (near.some(([u, v]) => !within(wing, u, v))) return 2
  // Veins run out from the shoulder, and a band follows the rim.
  const turn = Math.atan2(y - (wing === wings[0] ? -8 : 6), x - 2)
  if (Math.abs(((turn * 9.5) % 1) + (turn < 0 ? 1 : 0) - 0.5) < 0.5 / Math.max(4, x * 0.16) && x > 14)
    return 2
  return 1
}

let drawing = null
function drawn() {
  if (drawing) return drawing
  drawing = new Uint8Array(half * tall)
  for (let v = 0; v < tall; v++)
    for (let u = 0; u < half; u++) drawing[v * half + u] = mark(u, v - above)
  return drawing
}

/** What of the mark is at a pixel of the front, see `mark`. */
export function watermark(x, y) {
  const u = Math.abs(x - middle.x)
  const v = y - middle.y + above
  return u < half && v >= 0 && v < tall ? drawn()[v * half + u] : 0
}
