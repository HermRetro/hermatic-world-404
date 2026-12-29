import { ink } from '../../../art/brush.js'
import { colOf, rowOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../squares.js'
import { barkAt } from './ground.js'

// What holds things up here and is no way itself: the boughs under the boards, the frame of every opening in a
// trunk. A limb is a line of points, `[column, row, half its width]`, all in squares. It is cut into beads,
// and every square of the land paints the beads that lie in it, first all edges, then all wood, then the light.
const R = Math.round

/** Dim, behind everything one can stand on. */
const far = { edge: '#17122b', wood: '#35203f', shade: '#291a35', light: '#4d2c48', rim: '#7a4450' }
/** The lip of a hole, or a trunk that stands in the light, in the bark of its tree. These lie over the wood. */
const barks = {
  old: { edge: ink, wood: '#6d3945', shade: '#41234b', light: '#9f514b', rim: '#ffcc87' },
  green: { edge: ink, wood: '#5f5a45', shade: '#363b42', light: '#8a7a50', rim: '#e4dc92' },
  red: { edge: ink, wood: '#84434a', shade: '#4b2744', light: '#b5633f', rim: '#ffcc87' },
  pale: { edge: ink, wood: '#a08394', shade: '#66526d', light: '#cbb0a4', rim: '#fff3bb' },
}
const near = (points) => ({ beads: bent(points), tones: barks[barkAt(points[0][0])], over: true })

const bent = (points) => {
  const beads = []
  for (let n = 1; n < points.length; n++) {
    const [x0, y0, r0] = points[n - 1]
    const [x1, y1, r1] = points[n]
    const long = Math.hypot(x1 - x0, y1 - y0) * 16
    const steps = Math.max(1, Math.ceil(long / Math.max(2, Math.min(r0, r1) * 16 * 0.4)))
    for (let i = n > 1 ? 1 : 0; i <= steps; i++) {
      const u = i / steps
      const [x, y] = [xOf(x0 + (x1 - x0) * u), yOf(y0 + (y1 - y0) * u)]
      const wave = 1.5 * Math.sin((x + y) * 0.045) + 0.8 * Math.sin((x - y) * 0.11)
      beads.push([R(x + wave), R(y + wave * 0.6), Math.max(1, (r0 + (r1 - r0) * u) * 16)])
    }
  }
  return beads
}

const limbs = [
  // Under the Street, from the trunks outwards.
  [[14, 41, 1.3], [19, 38.6, 0.8], [25, 38.1, 0.5], [31, 37, 0.25]],
  [[46, 41, 1.3], [42, 38.7, 0.8], [38, 37.6, 0.45], [36, 37.3, 0.25]],
  [[57, 42, 1.4], [61, 39, 0.9], [66, 38.4, 0.55], [72, 39.2, 0.25]],
  [[93.6, 40.6, 1.1], [91, 39, 0.9], [85, 37.9, 0.55], [79, 38.3, 0.25]],
  [[104, 41, 1.2], [108, 38.4, 0.7], [112, 37.4, 0.3]],
  [[139, 42, 1.4], [132, 39, 0.9], [124, 37.8, 0.55], [117, 37.3, 0.25]],
  [[146, 42, 1.4], [150, 38.8, 0.8], [154, 37.7, 0.5], [159, 37.3, 0.25]],
  [[188, 43, 1.7], [181, 39.4, 1], [173, 38, 0.65], [166, 37.5, 0.4], [161, 37.2, 0.2]],
  // From the stump to the first limb of the nests, behind the ladder, and out of Old Hollow into the crown.
  [[13, 20, 1.5], [18, 17.6, 1], [23, 15.8, 0.7]],
  [[46, 13, 1.7], [42, 9.6, 1.3], [38, 7, 1]],
  [[45, 20, 1.2], [40, 19.2, 0.9], [36, 19, 0.4]],
  // Where the last house hangs, and its awning.
  [[45, 34, 0.9], [41, 31.4, 0.7], [37, 30.2, 0.35]],
  // The beams under the houses end in forks of living wood. Leave a
  // window in the branches where the missing ladder came down.
  [[94, 34.7, 0.72], [92.1,33.1,0.58], [89,32.4,0.35]],
  [[145.4,34.4,0.7], [147.3,33.9,0.55], [150.7,33.3,0.25]],
  [[151.7,25.2,0.6], [153.1,27.3,0.44], [154.3,28.25,0.33], [157,28.3,0.19]],
  [[163.8,26,0.68], [164.9,29.8,0.55], [163.5,31.3,0.33], [160.9,31.5,0.18]],
  [[175.5,26.9,0.6],[171,25.7,0.42],[166,25.2,0.26]],
  // The fork holds two houses up.
  [[145.6, 27.6, 1.2], [148, 26.4, 1], [154, 25.2, 0.7], [160, 25.6, 0.3]],
  // The balcony nobody is on, and the boards that lead up from it.
  [[188, 24.5, 1.5], [181, 26.6, 1.1], [172, 27, 0.8], [163, 26.3, 0.35]],
  [[173, 27, 0.7], [165, 23.6, 0.5], [160, 22.6, 0.25]],
  [[176, 15, 0.7], [169, 17.6, 0.5], [163, 19.7, 0.25]],
  // Twigs of the Dawn Perch.
  [[188, 13, 1.1], [181, 10.4, 0.6], [177, 11.5, 0.35], [173, 11.4, 0.2]],
  // The ledge at the balcony of Big Aunt.
  [[93.9, 27.6, 0.8], [91, 26.6, 0.6], [88, 25.8, 0.25]],
  // Under the platform at the foot of the ladder.
  [[14, 51, 1.3], [19, 48.3, 0.8], [24, 47.2, 0.35]],
  // The Fork stands on more legs than its two.
  [[145, 51, 1.1], [148.6, 53, 0.8], [150.4, 55.4, 0.5], [152, 58, 0.3]],
  [[133, 51, 1.1], [129.8, 52.2, 0.8], [127.8, 53.2, 0.5], [126.4, 55, 0.3]],
  // Two more that carry nothing any more.
  [[58, 54, 1.2], [63, 51.6, 0.8], [68, 51, 0.5], [73, 49.4, 0.2]],
  [[95, 61, 1.2], [90, 59.6, 0.8], [84, 60.2, 0.5], [79, 58.8, 0.2]],
  [[14, 61, 1.2], [21, 59, 0.8], [27, 59.4, 0.4], [32, 57.6, 0.2]],
  [[188, 45.5, 1.2], [181, 43.4, 0.8], [174, 43.8, 0.4], [170, 42.6, 0.2]],
].map((points) => ({ beads: bent(points), tones: far })) // prettier-ignore

/** An upright edge from row to row: it comes out of the wood above and spreads into the wood below. */
const post = (col, from, to, wide = 0.34) => [
  [col, from - 1.7, wide * 0.3],
  [col + 0.06, from - 0.5, wide * 0.8],
  [col - 0.05, from + 0.8, wide],
  [col - 0.08, (from + to) / 2, wide * 0.85],
  [col + 0.04, to - 0.7, wide * 1.05],
  [col, to - 0.05, wide * 1.35],
]
const ring = (col, row, wide, high, thick = 0.42) =>
  Array.from({ length: 49 }, (_, n) => {
    const a = (n / 48) * 2 * Math.PI
    return [
      col + wide * Math.cos(a),
      row + high * Math.sin(a),
      thick * (1 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7)),
    ]
  })

// Where a wall of wood ends against open air, column by column.
const frames = [
  post(44, 15, 18),
  post(44, 32, 36),
  post(60, 32, 36),
  // Old Hollow stands with its feet apart.
  [
    [45.5, 67.5, 0.2],
    [44.4, 69.6, 0.5],
    [43.2, 71.4, 0.5],
    [42.8, 73, 0.6],
    [42.3, 74, 0.75],
  ],
  [
    [58.6, 67, 0.2],
    [60, 69.4, 0.55],
    [61.4, 71.2, 0.5],
    [62, 73, 0.6],
    [62.6, 74, 0.75],
  ],
  ring(52, 26.9, 8, 4.9, 0.4),
  post(94, 20, 25),
  post(106, 20, 25),
  post(95, 26, 29),
  post(94, 32, 36),
  post(106, 32, 36),
  post(93, 52, 56, 0.45),
  post(106, 52, 56, 0.45),
  post(93, 46, 49),
  post(93, 70, 74, 0.45),
  post(106, 70, 74, 0.45),
  post(134, 17, 25),
  post(146, 17, 25),
  ring(140.5, 21.1, 3.8, 3.5, 0.55),
  post(135, 26, 29),
  post(134, 32, 36),
  post(146, 32, 36),
  post(132, 52, 56, 0.45),
  post(146, 52, 56, 0.45),
  post(186, 33, 36),
  post(186, 52, 55),
  post(18, 50, 53, 0.26),
  post(16, 25, 29, 0.3),
].map(near)

// The bark has grown round the Eye for a hundred years, fold by fold.
const swell = { edge: ink, wood: '#3f4146', shade: '#2b2f40', light: '#4b4a45', rim: '#5f5a45' }
const fold = { edge: '#262a3c', wood: '#262a3c', shade: '#262a3c', light: '#262a3c', rim: '#262a3c' }
const folds = [
  { beads: bent(ring(52, 26.9, 9.3, 6.2, 1.35)), tones: swell, over: true },
  ...[8.7, 9.3, 9.9].map((wide, n) => ({
    beads: bent(ring(52 + 0.1 * n, 26.9, wide, wide - 3.1 + 0.12 * n, 0.07)),
    tones: fold,
    over: true,
  })),
]

// Two old roots go up through the Eye. The shelves of the stair have grown on them.
const roots = [
  [[47.9, 32, 0.45], [48.3, 30, 0.36], [47.7, 27.5, 0.3], [48.2, 25, 0.32], [47.8, 22.4, 0.34], [48.4, 20.8, 0.42]],
  [[55.8, 32.4, 0.45], [56.2, 30, 0.34], [55.7, 27.6, 0.34], [56.3, 25, 0.28], [55.9, 22.6, 0.36], [55.4, 20.8, 0.42]],
].map(near) // prettier-ignore

// The apple tree on the Hill grows behind its boards.
const apple = [
  [[103, 12.8, 0.9], [103.2, 11.6, 0.55], [103.5, 9, 0.45], [103.1, 7, 0.42], [103.9, 5.4, 0.36]],
  [[103.4, 9.2, 0.35], [101.4, 7.6, 0.24], [100.2, 6.2, 0.14]],
  [[103.2, 7.4, 0.32], [104.6, 4.4, 0.22], [105.2, 2.8, 0.12]],
].map(near) // prettier-ignore

function painter(list) {
  const squares = new Map()
  for (const { beads, tones, over } of list)
    for (const bead of beads) {
      const key = colOf(bead[0]) + ',' + rowOf(bead[1])
      if (!squares.has(key)) squares.set(key, [])
      squares.get(key).push([...bead, tones, over])
    }
  const pass = (draw) => {
    const own = (b, s, k) => {
      for (const [x, y, r, tones, over] of squares.get(s.col + ',' + s.row) ?? [])
        // A limb begins inside a trunk, and nobody sees it there.
        if (over || !(s.flags & k.solid)) draw(b, x, y, r, tones)
    }
    own.along = own.across = 2
    return own
  }
  return [
    pass((b, x, y, r, c) => b.disk(c.edge, x, y, r + 1.4)),
    pass((b, x, y, r, c) => b.disk(c.shade, x, y, r)),
    pass((b, x, y, r, c) => r > 2 && b.disk(c.wood, x - r * 0.16, y - r * 0.2, r * 0.8)),
    pass((b, x, y, r, c) => {
      if (r > 3) b.disk(c.light, x - r * 0.4, y - r * 0.42, r * 0.36)
      if (r > 5 && speck(x, y, 71) < 0.5) b.line(c.shade, x - 4, y + 1, x + 4, y)
      if (speck(x, y, 72) < 0.8)
        b.d(c.rim, x - r * 0.72, y - r * 0.72, Math.max(1, r * 0.3), r > 3 ? 2 : 1)
    }),
  ]
}

export const behindBoards = painter(limbs)
export const inFront = painter([...folds, ...roots, ...frames, ...apple])
