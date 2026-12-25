import { ink } from '../../../art/brush.js'
import { hull } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// The two things the fair has left above the water, and has painted most carefully.
const R = Math.round
const S = Math.sin

// ---- the roof of the carousel: four rings of cloth, red and cream, with a fringe on each

const cloth = [
  ['#9f514b', '#c57351', '#694459'],
  ['#c9ab8a', '#e2c79a', '#8d6f74'],
]

// `rings` is half the width of each in pixels, from the top one down; they are one square high.
const tent = (rings) => (b, x, y) => {
  for (const [n, half] of rings.entries()) {
    const from = y + n * 16
    for (let u = -half; u < half; u++) {
      // Stripes grow narrower towards the edge, so the roof is round.
      const turn = Math.asin(Math.max(-1, Math.min(1, (u + 0.5) / half)))
      const [body, light, shade] = cloth[Math.floor((turn + Math.PI) * 4.45) % 2]
      const dim = u > half * 0.55
      b.d(dim ? shade : body, x + u, from, 1, 16)
      b.d(light, x + u, from, 1, dim ? 1 : 3)
      b.d(shade, x + u, from + 14, 1, 2)
    }
    b.d('#ffcc87', x - half, from, 2 * half, 1)
    b.d(ink, x - half - 1, from, 1, 16)
    b.d(ink, x + half, from, 1, 16)
  }
  // Under the lowest one a fringe hangs all the way round, and a knob sits on top.
  const [half, foot] = [rings.at(-1), y + 16 * rings.length]
  for (let u = -half; u < half; u++) {
    const deep = 5 + R(5 * Math.abs(S((u * Math.PI) / 17)))
    b.d(ink, x + u, foot, 1, deep + 1)
    b.d(Math.floor((u + 272) / 17) % 2 ? '#c9ab8a' : '#9f514b', x + u, foot, 1, deep)
    b.d('#ffcc87', x + u, foot + deep - 1, 1, 1)
  }
  b.d(ink, x - 2, y - 13, 5, 13)
  b.d('#c57351', x - 1, y - 13, 3, 13)
  b.disk(ink, x, y - 17, 6)
  b.disk('#c57351', x, y - 17, 5)
  b.disk('#ffcc87', x - 1, y - 18, 3)
  b.d('#fff3bb', x - 3, y - 20, 2, 2)
}
export const tiers = tent([40, 72, 104, 136])
/** The cabin at the bottom of the lake was sewn from the same cloth. */
export const cabinRoof = tent([56, 88])

// ---- the mouth of the ghost train: a face of boards on top of the hill, whose mouth is the hole in it

export function mouth(b, x, y) {
  // Two struts behind it, dug into the grass.
  for (const side of [-1, 1]) {
    b.line(ink, x + side * 74, y + 14, x + side * 40, y - 60, 6)
    b.line('#4a4450', x + side * 74, y + 14, x + side * 40, y - 60, 4)
  }
  const outline = [
    [-62, 22],
    [-70, -8],
    [-60, -48],
    [-34, -80],
    [0, -90],
    [34, -80],
    [60, -48],
    [70, -8],
    [62, 22],
  ]
  const shape = (grow, dy = 0) => outline.map(([u, v]) => [x + u * grow, y + (v + 20) * grow - 20 + dy])
  hull(b, ink, shape(1.04))
  hull(b, '#8b9a8a', shape(1))
  hull(b, '#a9b7a0', shape(0.93, -3))
  // Boards, and where the paint has come off.
  for (let u = -60; u < 62; u += 13) {
    const high = 88 * Math.sqrt(1 - (u / 76) ** 2)
    b.d('#7a8879', x + u, y - high + 4, 1, high + 14)
  }
  for (const [u, v, w, h] of [
    [-44, -34, 9, 15],
    [-31, -19, 6, 11],
    [35, -62, 8, 12],
    [48, -10, 9, 17],
    [8, -80, 5, 9],
  ])
    b.d('#6d6262', x + u, y + v, w, h)
  // Eyes that look in two directions, under brows that are sorry.
  for (const [u, lookX, lookY, r] of [
    [-27, 5, 6, 17],
    [27, -7, -3, 14],
  ]) {
    b.disk(ink, x + u, y - 38, r + 2, r + 5)
    b.disk('#fff3bb', x + u, y - 38, r, r + 3)
    b.disk('#c9b48c', x + u + 2, y - 33, r - 4, r - 3)
    b.disk('#fff3bb', x + u, y - 40, r - 3, r - 1)
    b.disk(ink, x + u + lookX, y - 38 + lookY, 6, 7)
    b.d('#fff3bb', x + u + lookX - 3, y - 42 + lookY, 2, 3)
    b.line(ink, x + u - 19, y - (u < 0 ? 57 : 66), x + u + 19, y - (u < 0 ? 66 : 57), 4)
  }
  // The nose is a knob of its own, red once.
  b.disk(ink, x, y - 11, 13, 12)
  b.disk('#9f514b', x, y - 11, 11, 10)
  b.disk('#c57351', x - 2, y - 14, 7, 5)
  b.d('#ffcc87', x - 6, y - 17, 4, 2)
  // The upper lip runs along the edge of the hole, and the teeth hang from it.
  b.d(ink, x - 60, y + 24, 136, 9)
  b.d('#9f514b', x - 59, y + 25, 134, 6)
  b.d('#c57351', x - 59, y + 25, 134, 2)
  for (let n = 0; n < 9; n++) {
    if (n === 5) continue
    const u = x - 55 + n * 14
    const long = [9, 12, 11, 14, 13, 0, 15, 12, 10][n]
    b.d(ink, u - 1, y + 32, 13, long + 1)
    b.d('#e2d79a', u, y + 32, 11, long)
    b.d('#fff3bb', u, y + 32, 7, long - 2)
  }
}

// ---- the nest: branches as thick as an arm, laid round and round for years until it was a bowl

export function nest(b, x, y) {
  const [wide, deep] = [119, 60]
  const tones = ['#2d2c3d', '#3b3843', '#4a4450', '#5f5455', '#6d6262', '#978677']
  // The same chance in every cell this is painted into.
  let turns = 0
  const rnd = () => speck(turns++, 9, 51)
  // The two rims are the ends of the bowl, bent up.
  for (let v = -16; v < deep; v++) {
    const half = v < 0 ? wide : wide * Math.sqrt(1 - (v / deep) ** 2)
    if (v >= 0) b.d('#1b1a2a', x - half, y + v, 2 * half, 1)
    else
      for (const side of [-1, 1])
        b.d('#1b1a2a', x + side * (wide - 13) - 13 - (side < 0 ? 0 : -1), y + v, 26, 1)
  }
  // Every branch lies along the bowl, the light ones on top.
  for (let n = 0; n < 210; n++) {
    const depth = 1 - (n / 210) * 0.95
    const v = (0.1 + 0.9 * rnd()) * depth
    const turn = (rnd() - 0.5) * 2.5
    const long = 0.16 + rnd() * 0.26
    const tone = tones[Math.min(5, Math.floor(rnd() * 3 + (1 - v) * 2.8))]
    let last = null
    for (let i = 0; i <= 4; i++) {
      const a = turn + long * (i / 4 - 0.5) * 2
      const at = [
        x + wide * S(a) * (1 - v * 0.12),
        y + 4 + (deep - 6) * Math.cos(a) * v + (rnd() - 0.5) * 3,
      ]
      if (last && at[1] > y) {
        b.line('#1b1a2a', last[0], last[1] + 2, at[0], at[1] + 2, 2)
        b.line(tone, ...last, ...at, 2)
      }
      last = at
    }
  }
  // Ends stick out at both rims, and reeds hang from it that she has not tucked in yet.
  for (let n = 0; n < 84; n++) {
    const side = n % 2 ? 1 : -1
    const [u, v] = [x + side * (wide - 30 + rnd() * 24), y + 1 - rnd() * 15]
    const tone = tones[2 + Math.floor(rnd() * 3.9)]
    const [du, dv] = [side * (7 + rnd() * 24), -(rnd() * 12) + 5]
    b.line('#1b1a2a', u, v + 2, u + du, v + dv + 2, 2)
    b.line(tone, u, v, u + du, v + dv, 2)
  }
  for (let n = 0; n < 11; n++) {
    const a = (rnd() - 0.5) * 2
    const [u, v] = [x + wide * S(a), y + deep * Math.cos(a) - 6]
    const [long, bend] = [12 + rnd() * 30, (rnd() - 0.5) * 9]
    b.line('#44634f', u, v, u + bend, v + long)
    if (n % 3 === 0) b.d('#6f8a5e', u + bend - 1, v + long, 3, 4)
  }
  // Where one stands it is trodden flat.
  b.d('#978677', x - wide + 22, y, 2 * wide - 44, 2)
  b.d('#c9b48c', x - wide + 22, y, 2 * wide - 44, 1)
  for (const side of [-1, 1]) b.d('#c9b48c', x + side * (wide - 14) - 8, y - 16, 17, 1)
}
