import { ink } from '../../../art/brush.js'
import { colOf, rowOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../squares.js'

// What holds things up here and is no way itself: the boughs under the boards, the frame of every opening in a
// trunk. A limb is a line of points, `[column, row, half its width]`, all in squares. It is cut into beads,
// and every square of the land paints the beads that lie in it, first all edges, then all wood, then the light.
const R = Math.round

/** Dim, behind everything one can stand on. */
const far = { edge: '#17122b', wood: '#35203f', shade: '#291a35', light: '#4d2c48', rim: '#7a4450' }
/** The lip of a hole, or a trunk that stands in the light. */
const near = { edge: ink, wood: '#6d3945', shade: '#41234b', light: '#9f514b', rim: '#ffcc87' }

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
  [[14, 41, 1.3], [19, 38.6, 0.8], [25, 37.7, 0.5], [30, 37.3, 0.25]],
  [[46, 41, 1.3], [42, 38.7, 0.8], [38, 37.6, 0.45], [36, 37.3, 0.25]],
  [[57, 42, 1.4], [61, 39, 0.9], [66, 38.4, 0.55], [72, 39.2, 0.25]],
  [[93.6, 40.6, 1.1], [91, 39, 0.9], [85, 37.9, 0.55], [79, 38.3, 0.25]],
  [[104, 41, 1.2], [108, 38.4, 0.7], [112, 37.4, 0.3]],
  [[135, 42, 1.4], [130, 39, 0.9], [124, 37.8, 0.55], [117, 37.3, 0.25]],
  [[144, 42, 1.4], [149, 38.8, 0.8], [154, 37.7, 0.5], [159, 37.3, 0.25]],
  [[188, 43, 1.7], [181, 39.4, 1], [173, 38, 0.65], [166, 37.5, 0.4], [161, 37.2, 0.2]],
  // From the stump to the first limb of the nests, behind the ladder, and out of Old Hollow into the crown.
  [[13, 20, 1.5], [18, 17.6, 1], [23, 15.8, 0.7]],
  [[46, 13, 1.7], [42, 9.6, 1.3], [38, 7, 1]],
  [[45, 20, 1.2], [40, 19.2, 0.9], [36, 19, 0.4]],
  // Where the last house hangs, and its awning.
  [[45, 34, 0.9], [41, 31.4, 0.7], [37, 30.2, 0.35]],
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
  // Two more that carry nothing any more.
  [[58, 54, 1.2], [63, 51.6, 0.8], [68, 51, 0.5], [73, 49.4, 0.2]],
  [[95, 61, 1.2], [90, 59.6, 0.8], [84, 60.2, 0.5], [79, 58.8, 0.2]],
  [[14, 61, 1.2], [21, 59, 0.8], [27, 59.4, 0.4], [32, 57.6, 0.2]],
  [[188, 45.5, 1.2], [181, 43.4, 0.8], [174, 43.8, 0.4], [170, 42.6, 0.2]],
].map((points) => ({ beads: bent(points), tones: far })) // prettier-ignore

/** An upright edge from row to row, with a foot and a head that are a little wider. */
const post = (col, from, to, wide = 0.34) => [
  [col, from - 0.3, wide * 1.7],
  [col + 0.08, from + 0.6, wide],
  [col - 0.06, (from + to) / 2, wide],
  [col + 0.05, to - 0.5, wide * 1.1],
  [col, to + 0.2, wide * 1.6],
]
const ring = (col, row, wide, high) =>
  Array.from({ length: 33 }, (_, n) => {
    const a = (n / 32) * 2 * Math.PI
    return [col + wide * Math.cos(a), row + high * Math.sin(a), 0.42 + 0.12 * Math.sin(a * 3 + 1)]
  })

// Where a wall of wood ends against open air, column by column.
const frames = [
  post(44, 15, 18),
  post(44, 32, 36),
  post(60, 32, 36),
  post(43, 70, 74, 0.45),
  post(62, 70, 74, 0.45),
  ring(52, 26.9, 8.6, 5.2),
  post(94, 20, 25),
  post(106, 20, 25),
  post(95, 26, 29),
  post(94, 32, 36),
  post(106, 32, 36),
  post(93, 52, 56, 0.45),
  post(106, 52, 56, 0.45),
  post(93, 46, 49),
  post(93, 70, 74, 0.45),
  post(134, 17, 25),
  post(146, 17, 25),
  ring(140.5, 21.1, 3.8, 3.5),
  post(135, 26, 29),
  post(134, 32, 36),
  post(146, 32, 36),
  post(132, 52, 56, 0.45),
  post(146, 52, 56, 0.45),
  post(186, 33, 36),
  post(186, 52, 55),
  post(18, 50, 53, 0.26),
  post(16, 25, 29, 0.3),
].map((points) => ({ beads: bent(points), tones: near }))

// Two old roots go up through the Eye. The shelves of the stair have grown on them.
const roots = [
  [[47.9, 32, 0.6], [48.3, 30, 0.36], [47.7, 27.5, 0.3], [48.2, 25, 0.32], [47.8, 22.4, 0.34], [48.4, 20.8, 0.55]],
  [[55.8, 32.4, 0.6], [56.2, 30, 0.34], [55.7, 27.6, 0.34], [56.3, 25, 0.28], [55.9, 22.6, 0.36], [55.4, 20.8, 0.55]],
].map((points) => ({ beads: bent(points), tones: near })) // prettier-ignore

// The apple tree on the Hill grows behind its boards.
const apple = [
  [[103, 12.8, 0.9], [103.2, 11.6, 0.55], [103.5, 9, 0.45], [103.1, 7, 0.42], [103.9, 5.4, 0.36]],
  [[103.4, 9.2, 0.35], [101.4, 7.6, 0.24], [100.2, 6.2, 0.14]],
  [[103.2, 7.4, 0.32], [104.6, 4.4, 0.22], [105.2, 2.8, 0.12]],
].map((points) => ({ beads: bent(points), tones: near })) // prettier-ignore

function painter(list) {
  const squares = new Map()
  for (const { beads, tones } of list)
    for (const bead of beads) {
      const key = colOf(bead[0]) + ',' + rowOf(bead[1])
      if (!squares.has(key)) squares.set(key, [])
      squares.get(key).push([...bead, tones])
    }
  const pass = (draw) => {
    const own = (b, s, k) => {
      // A limb begins inside a trunk, and nobody sees it there.
      if (s.flags & k.solid) return
      for (const [x, y, r, tones] of squares.get(s.col + ',' + s.row) ?? []) draw(b, x, y, r, tones)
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
      b.d(c.rim, x - r * 0.7, y - r * 0.72, Math.max(1, r * 0.4), 1)
    }),
  ]
}

export const behindBoards = painter(limbs)
export const inFront = painter([...roots, ...frames, ...apple])
