import { ink } from '../../../art/brush.js'
import { limb } from '../../kit/behind/marks.js'
import { below } from './below.js'
import { pile } from './boards.js'
import { buried } from './buried.js'
import { fair } from './fair.js'
import { cabinRoof, mouth, nest, tiers } from './paintwork.js'

// What carries the heavy things over open ground and water: legs, poles and one dead tree. None of it is in
// the way, she walks past in front of it. Columns and rows of the land; a stand is painted from the square it
// begins in.
const R = Math.round
const [left, top] = [-525, -20]

const leg = (rows, thick) => (b, x, y) => pile(b, x - (thick >> 1), y - 2, y + rows * 16 + 4, thick)

// The pole of the carousel, brass with a twist in it.
export function twisted(b, x, y) {
  const tall = 8 * 16
  b.d(ink, x - 6, y - 2, 12, tall + 2)
  b.d('#9f514b', x - 5, y - 2, 10, tall + 2)
  b.d('#c57351', x - 5, y - 2, 6, tall + 2)
  for (let v = 0; v < tall; v += 14)
    for (let u = 0; u < 10; u++) b.d(u < 3 ? '#fff3bb' : '#ffcc87', x - 5 + u, y + v + (u >> 1), 1, 4)
  // Rods hold the edge of the roof to it.
  for (const side of [-1, 1]) {
    b.line(ink, x + side * 5, y + 34, x + side * 104, y - 1, 3)
    b.line('#9f514b', x + side * 5, y + 33, x + side * 104, y - 1)
  }
}

// The dead tree that carries the nest: gone grey, no bark, both feet in the lake.
function deadTree(b, x, y) {
  const tall = 46 * 16
  const [body, light, shade] = ['#3b3d4a', '#6d7078', '#272a38']
  const lean = (v) => 6 * Math.sin(v * 0.011) + 3 * Math.sin(v * 0.037)
  const half = (v) => 9 + 9 * (v / tall) + 16 * Math.exp(-(tall - v) / 26)
  for (const [from, dx, dy] of [
    [92, -92, -112],
    [70, 88, -88],
    [44, -58, -46],
    [150, 70, -76],
    [34, 40, -34],
  ]) {
    const [u, v] = [x + lean(from), y + from]
    for (const [color, thick, off] of [
      [ink, 11, -1],
      [body, 8, 0],
      [light, 2, -1],
    ])
      b.line(color, u, v + off, u + dx, v + dy + off, thick)
  }
  for (let v = -4; v < tall; v++) {
    const w = half(Math.max(0, v))
    const u = x + lean(v)
    b.d(ink, u - w - 1, y + v, 2 * w + 2, 1)
    b.d(shade, u - w, y + v, 2 * w, 1)
    b.d(body, u - w, y + v, 1.5 * w, 1)
    b.d(light, u - w, y + v, 1 + (v % 23 < 9 ? 1 : 0), 1)
    if (v % 31 < 17) b.d(ink, u - w * 0.2 + 2 * Math.sin(v * 0.2), y + v, 1, 1)
  }
}

// The frame a bell belongs into.
function frame(b, x, y) {
  const wide = 11 * 16
  pile(b, x - 4, y, y + 9 * 16, 7)
  pile(b, x + wide - 4, y, y + 9 * 16, 7)
  for (const [from, way] of [
    [x, 1],
    [x + wide, -1],
  ]) {
    b.line(ink, from, y + 40, from + way * 34, y + 6, 6)
    b.line('#6d6262', from, y + 40, from + way * 34, y + 6, 3)
  }
  b.d(ink, x - 20, y - 5, wide + 40, 14)
  b.d('#4a4450', x - 19, y - 4, wide + 38, 12)
  b.d('#6d6262', x - 19, y - 4, wide + 38, 7)
  b.d('#c9b48c', x - 19, y - 4, wide + 38, 1)
  // A small roof, so that the bell would stay dry.
  for (let n = 0; n < 16; n++) {
    const half = wide / 2 + 30 - n * 4
    b.d(ink, x + wide / 2 - half - 1, y - 6 - n, 2 * half + 2, 1)
    b.d(n % 5 === 4 ? '#2d2c3d' : '#694459', x + wide / 2 - half, y - 6 - n, 2 * half, 1)
  }
  b.d('#c57351', x + wide / 2 - 58, y - 22, 116, 1)
}

// Where the road and the channel run through the hollow trunk, it stands on its roots: thick as a girl, bent
// outwards, and with bark on the edge of every opening.
const barks = ['#1b1a2c', '#3a303f', '#5b5058', '#978677']
function root(b, x, y, points) {
  for (const [n, grow] of [1, 0, -2.5, -5].entries())
    limb(
      b,
      barks[n],
      points.map(([u, v, r]) => [x + u - n * 0.8, y + v, r]),
      grow,
    )
}
function roots(b, x, y) {
  root(b, x, y, [
    [4, -40, 10],
    [-2, 22, 9],
    [-12, 44, 8],
    [-30, 68, 6],
  ])
  root(b, x, y, [
    [12, -38, 7],
    [14, 26, 6],
    [10, 60, 7],
  ])
  root(b, x, y, [
    [180, -40, 10],
    [184, 20, 9],
    [192, 44, 8],
    [212, 70, 6],
  ])
  root(b, x, y, [
    [168, -38, 7],
    [168, 24, 6],
    [174, 62, 7],
  ])
}
function edges(b, x, y) {
  for (const side of [0, 1])
    root(b, x + side * 180 - 2, y, [
      [0, -8, 6],
      [side ? 3 : -3, 14, 4],
      [side ? 2 : -2, 34, 4],
      [0, 58, 6],
    ])
}

const stands = [
  { at: [131, 22], draw: mouth },
  { at: [286, 24], draw: roots },
  { at: [286, 18], draw: edges },
  { at: [70, 19], draw: twisted },
  { at: [70, 15], draw: tiers },
  { at: [217, 46], draw: cabinRoof },
  { at: [223, 12], draw: deadTree },
  { at: [223, 9], draw: (b, x, y) => nest(b, x - 8, y) },
  { at: [145, 19], draw: frame },
  ...[262, 266, 270, 274].map((col) => ({ at: [col, 24], draw: leg(4, 9) })),
  ...[213, 215, 219, 221].map((col) => ({ at: [col, 55], draw: leg(3, 7) })),
  ...[93, 97, 104, 108].map((col) => ({ at: [col, 25], draw: leg(12, 7), page: 'house' })),
]

/** Drawings that stand in fixed places. `along` and `across` say how many squares the largest one reaches. */
function placed(list, along, across) {
  const listed = new Map(list.map((one) => [one.at.join(), one]))
  function pass(b, s, k, scene) {
    const one = listed.get([s.col - left, s.row - top].join())
    if (one && (!one.page || one.page === scene.page)) one.draw(b, R(s.x), s.y)
  }
  return Object.assign(pass, { along, across })
}

/** Before the boards, so that planks and rails run across in front of them. */
export const supports = [
  placed(fair, 18, 21),
  placed([...buried, ...below], 13, 15),
  placed(stands, 46, 14),
]
