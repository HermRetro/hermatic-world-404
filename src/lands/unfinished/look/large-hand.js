import { limb, poses } from '../../kit/behind/marks.js'

// A hand as large as a village, with a pencil in it, seen from its dark side. The point of the pencil is at (0, 0).
const [line, dark, body, light, rim] = ['#080c1c', '#0f1833', '#152449', '#20386a', '#7fb0dc']
/** @typedef {[number, number, number][]} Points */
/** @type {Record<string, Points>} */
const shape = {
  arm: [
    [168, -112, 41],
    [226, -196, 35],
    [300, -330, 44],
  ],
  back: [
    [112, -96, 31],
    [140, -104, 42],
    [172, -122, 42],
  ],
  index: [
    [112, -126, 17],
    [68, -118, 14],
    [36, -68, 10],
  ],
  middle: [
    [108, -92, 16],
    [66, -78, 13],
    [30, -46, 9],
  ],
  ring: [
    [112, -66, 16],
    [76, -48, 13],
    [52, -26, 9],
  ],
  thumb: [
    [150, -72, 20],
    [100, -74, 15],
    [54, -62, 11],
  ],
}
const little = (up) => [
  [128, -50, 15],
  [96, -30 - up * 0.3, 12],
  [74, -12 - up, 8],
]

function part(b, points, tone, lit) {
  limb(b, line, points, 2)
  limb(b, tone, points)
  // The lamp stands behind it: only its upper edge has light.
  limb(
    b,
    lit,
    points.map(([x, y, r]) => [x - r * 0.45, y - r * 0.5, r * 0.3]),
  )
}

function pencil(b) {
  const along = (n, side) => [n * 0.5 + side * 0.87, -n * 0.87 + side * 0.5]
  for (let n = 0; n < 250; n++) {
    const half = n < 34 ? (n / 34) * 9 : 9
    const at = (from, to, tone) => {
      const [x, y] = along(n, from)
      const [u, v] = along(n, to)
      b.line(tone, x, y, u, v, 1)
    }
    at(-half - 1, half + 1, line)
    if (half < 1) continue
    at(-half, half, n < 9 ? line : n < 34 ? '#8a4748' : body)
    at(-half, -half / 3, n < 9 ? line : n < 34 ? '#c57351' : light)
  }
}

/** Pose 0 rests on the paper, pose 1 has its little finger up. */
export const hand = poses(
  760,
  400,
  (b, n) => {
    part(b, shape.arm, body, light)
    // A cuff, and the sleeve that goes on out of the picture.
    limb(
      b,
      line,
      [
        [214, -178, 45],
        [340, -400, 66],
      ],
      2,
    )
    limb(b, dark, [
      [214, -178, 45],
      [340, -400, 66],
    ])
    limb(b, light, [
      [184, -196, 5],
      [238, -152, 5],
    ])
    b.disk(line, 236, -170, 6)
    b.disk(rim, 235, -171, 3)
    part(b, shape.back, body, light)
    part(b, little(n ? 26 : 0), dark, body)
    part(b, shape.ring, dark, body)
    part(b, shape.middle, body, light)
    pencil(b)
    part(b, shape.index, body, rim)
    part(b, shape.thumb, body, light)
    // Nails, and the creases over the knuckles.
    b.disk(rim, 34, -70, 5, 6)
    b.disk(rim, 52, -65, 6, 5)
    for (const [x, y] of [
      [104, -139],
      [66, -128],
      [98, -86],
    ])
      for (let i = 0; i < 3; i++) b.line(dark, x + i * 5, y, x + 3 + i * 5, y + 8, 1)
  },
  380,
)
