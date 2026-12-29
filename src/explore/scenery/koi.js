import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from './palettes.js'
import { halo } from './light.js'

const { PI, sin, cos, round } = Math

// In the Underside the sky is a pond. The fish goes beneath its reflection
// to turn round. Its spine bends a little at the gills, a lot at the tail.
// All the markings and fin roots travel with the same points on the spine.
export function koi(b, p, t) {
  const lap = (t + 5.6) / 20
  const u = lap % 1
  if (u > 0.9) return
  const way = Math.floor(lap) % 2 ? -1 : 1
  const arc = (u / 0.9) * PI
  const x = round(-way * 311 * cos(arc))
  const y = round(147 + 183 * (1 - sin(arc)) ** 3 + 6 * sin(arc * 7))
  const pitch = -0.67 * cos(arc) * (1 - 0.65 * sin(arc)) + 0.08 * cos(7 * arc)
  const beat = t * 2.6 + 0.46 * sin(t * 1.7)
  const c = cos(pitch),
    r = sin(pitch)
  const spine = (s, h) => {
    const distance = 57 - s
    const flex = (s / 150) ** 2
    const wave = sin(beat - s * 0.043)
    const v = h + 15 * flex * wave
    const z = distance + 8 * flex * wave ** 2
    return [x + way * (z * c - v * r), y + z * r + v * c]
  }
  const patch = (color, ...points) =>
    hull(
      b,
      color,
      points.map(([s, h]) => spine(s, h)),
    )
  const line = (color, a, h, z, v) => b.line(color, ...spine(a, h), ...spine(z, v))
  const ink = '#0d1631'
  const flank = '#1d3654'
  const veil = '#1a294a'
  const edge = blend(p.rim, flank, 0.57)
  const spot = blend(p.light, flank, 0.62)
  const spread = sin(beat - 4.5)
  // The two lobes unfurl on the return stroke. Their rays trail the narrow
  // wrist, while the pectorals fan out independently to steady the head.
  for (const side of [-1, 1]) {
    const tip = side * (29 + spread * 4) + 5 * sin(beat - 6)
    const end = side < 0 ? 158 : 147
    patch(
      veil,
      [91, -5 * side],
      [108, 9 * side],
      [126, 21 * side],
      [end - 14, tip],
      [end, tip + side * 2],
      [end - 11, tip * 0.63],
      [end - 22, tip * 0.41],
      [127, 3 * side],
      [119, 0],
      [106, -5 * side],
    )
    patch(flank, [98, 3 * side], [124, 17 * side], [end - 5, tip], [126, 10 * side], [110, 2 * side])
    line(edge, 112, 10 * side, 128, 20 * side)
    line(edge, 129, 20 * side, end - 3, tip)
    for (let i = 1; i < 4; i++) line(ink, 106, side * i, end - 29 + i * 4, tip * (0.14 + i * 0.16))
  }
  const crest = -29 + 3 * sin(beat - 2)
  patch(veil, [39, -16], [54, crest], [64, crest + 1], [72, -22], [88, -14], [79, -8], [49, -13])
  for (let i = 0; i < 5; i++) line(flank, 45 + i * 6, -14, 55 + i * 6, crest + 2 + i * i * 0.7)
  const fan = sin(beat * 0.67)
  patch(veil, [57, 13], [69, 25], [81 + fan * 3, 27 + fan * 3], [75, 10])
  patch(
    ink,
    [0, 1],
    [4, -5],
    [19, -14],
    [37, -20],
    [51, -20],
    [73, -14],
    [88, -7],
    [102, -6],
    [109, 0],
    [101, 6],
    [86, 8],
    [66, 16],
    [44, 21],
    [23, 18],
    [9, 12],
    [1, 6],
  )
  patch(
    flank,
    [0, 2],
    [6, -6],
    [22, -16],
    [39, -21],
    [52, -20],
    [71, -14],
    [89, -6],
    [72, -8],
    [59, -11],
    [48, -10],
    [31, -13],
    [20, -9],
  )
  patch(veil, [4, 6], [15, 10], [36, 14], [66, 12], [44, 20], [23, 17], [9, 11])
  patch(spot, [9, -7], [20, -14], [26, -13], [24, -9], [19, -8], [16, -5])
  patch(edge, [45, -18], [53, -18], [65, -14], [59, -13], [56, -9], [48, -10], [50, -14])
  patch(spot, [73, -12], [83, -9], [90, -5], [78, -4])
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 7; i++) {
      const s = 36 + i * 6 + (j % 2) * 3
      const v = -6 + j * 5 + sin(i * 0.9)
      line(sin(beat * 0.55 + i - j) > 0.86 ? edge : flank, s, v, s + 3, v + 1)
    }
  }
  patch(flank, [29, 5], [39, 8], [50, 15], [58 + fan * 6, 25 + fan * 7], [48, 25 + fan * 5], [35, 17])
  line(edge, 31, 7, 46, 19 + fan * 3)
  line(veil, 30, -6, 32, 1)
  line(flank, 32, 1, 28, 10)
  line(edge, 2, 5, 12, 5)
  line(spot, 3, 6, -2, 10)
  line(spot, -2, 10, 7, 13 + sin(beat) * 2)
  const [eye, v] = spine(16, -2)
  b.disk(ink, eye, v, 4)
  b.disk(p.light, eye, v, 2)
  b.d(ink, eye, v, 1, 2)
  halo(b.ctx, eye, v, 9, p.light)
}
