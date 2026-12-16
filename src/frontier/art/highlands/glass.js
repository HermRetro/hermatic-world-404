import { ink, plum, rose, peach, cream } from '../../../brush.js'
import { glow, glint, near, path, shape } from './marks.js'

function back(b, { night, H, W }) {
  const { d, rnd } = b
  const colors = night
    ? ['#515683', '#394576', '#262f56', '#20253f']
    : ['#d67b66', '#b35a5e', '#803f56', '#522e4e']
  const lit = night ? '#a3acd6' : '#ffce84'
  // A broken skyline of distant obelisks belongs to the city under the sand.
  for (const [x, h, w] of [
    [14, 79, 16],
    [136, 56, 12],
    [181, 85, 8],
    [216, 59, 13],
    [405, 101, 12],
    [435, 82, 8],
    [492, 63, 8],
    [662, 55, 21],
    [734, 86, 14],
    [786, 70, 9],
    [1025, 48, 22],
    [1130, 97, 21],
    [1145, 132, 8],
    [1284, 71, 20],
    [1389, 105, 12],
  ]) {
    const y = 218 - h
    shape(b, colors[1], [
      [x - w, 238],
      [x - w * 0.52, y + 12],
      [x, y],
      [x + w * 0.5, y + 12],
      [x + w, 238],
    ])
    shape(b, colors[0], [
      [x - w, 238],
      [x - w * 0.52, y + 12],
      [x, y],
      [x, 238],
    ])
    d(lit, x - 1, y + 11, 1, 7)
  }
  for (let i = 0; i < 4; i++) {
    let last = 0
    for (let x = 0; x < W; x++) {
      const a = x * 0.012 + i * 2
      const y = Math.round(
        171 + i * 20 + 13 * Math.sin(a) + 11 * Math.sin(a * 1.58) + 3 * Math.sin(a * 2.73),
      )
      d(colors[i], x, y, 1, H - y)
      if (y < last || x % 5 === 0) d(i ? colors[i - 1] : lit, x, y)
      last = y
      if (rnd() < 0.135) d('#ffdda538', x, y + 3 + rnd() * 16, 2 + rnd() * 9)
    }
  }
}

function prism(b, x, y, w, h, lean, lit) {
  const top = [x + lean, y - h],
    front = [x + lean * 0.4, y - h * 0.76],
    left = [x - w + lean * 0.68, y - h * 0.7]
  const right = [x + w + lean * 0.68, y - h * 0.61],
    toe = [x - lean * 0.1, y]
  shape(b, '#2c3459', [top, right, [x + w, y + 3], [x - w, y + 3], left])
  shape(b, lit ? '#79f2e5' : '#6dafbc', [top, left, front])
  shape(b, lit ? '#b7fff0' : '#b6ddce', [top, front, right])
  shape(b, lit ? '#448ba7' : '#465989', [left, front, toe, [x - w, y]])
  shape(b, lit ? '#437694' : '#454470', [right, [x + w, y], toe, front])
  shape(b, lit ? '#70bcbf' : '#686898', [left, [x + lean * 0.28, y - h * 0.34], toe])
  shape(b, '#b3fff951', [front, right, [x, y - h * 0.41]])
  path(b, cream, [[x - w, y], left, top, right])
  path(b, '#9bf6e0', [left, front, right])
  path(b, '#94d3d7', [front, toe])
  if (lit) glow(b, x + lean, y - h + 3, 13, '#66e5e921')
}

function fallen(b, x, y, h, w, lean) {
  const { d } = b
  for (let j = 0; j < h + 14; j++) {
    const u = x + Math.round(((h - j) * lean) / h)
    const width = w + Math.floor((3 * j) / h)
    d(ink, u - width, y - h + j, width * 2)
    if (j % 15 === 0) continue
    d('#6a374c', u - width + 1, y - h + j, width * 1.45)
    d('#ab5053', u - width + 1, y - h + j, 4)
    d('#de7755', u - width + 1, y - h + j)
    if (j % 15 === 1) d('#9e5255', u - width + 2, y - h + j, width * 1.72)
    if (j % 13 === 2) d('#472b49', u - width + 6, y - h + j, 4)
  }
  d(ink, x + lean - w - 3, y - h - 3, w * 2 + 6, 8)
  d(rose, x + lean - w - 2, y - h - 3, w * 2 + 4, 3)
  d(peach, x + lean - w - 2, y - h - 3, w * 2 + 3)
  d(ink, x + lean - 5, y - h + 11, 10, 12)
  path(b, peach, [
    [x + lean, y - h + 12],
    [x + lean + 3, y - h + 16],
    [x + lean, y - h + 20],
    [x + lean - 3, y - h + 16],
    [x + lean, y - h + 12],
  ])
}

function ring(b, x, y, r, lit) {
  const { d, line } = b
  for (let i = -r; i <= r; i++) {
    const w = Math.round(Math.sqrt(r * r - i * i))
    const u = Math.round(Math.sqrt(Math.max(0, (r - 13) ** 2 - i * i)))
    for (const side of [-1, 1]) {
      const a = x + (side === 1 ? u : -w)
      d(ink, a, y + i, w - u + 1)
      d('#6e3c54', a + 1, y + i, Math.max(1, w - u - 2))
      d(i < 0 ? '#ec9062' : '#915255', x + side * w, y + i, 2)
      d(lit ? '#99ffea' : '#9980a4', x + side * u, y + i)
    }
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18
    const c = Math.cos(a),
      s = Math.sin(a)
    line(ink, x + c * (r - 12), y + s * (r - 12), x + c * r, y + s * r)
    const u = x + c * (r - 6),
      v = y + s * (r - 6)
    d(i % 3 ? rose : lit ? '#83ebed' : peach, u - 1, v - 1, 3, 3)
  }
}

const crystals = [
  [52, 15, 63, -13],
  [83, 8, 38, 8],
  [265, 9, 30, -8],
  [392, 12, 49, 8],
  [456, 18, 86, 21],
  [480, 9, 55, 15],
  [679, 12, 50, -12],
  [746, 9, 35, 8],
  [917, 15, 63, 20],
  [950, 10, 60, -6],
  [1249, 8, 39, -11],
  [1301, 17, 78, 20],
  [1387, 8, 30, 8],
]
function land(b, { ground, restored }) {
  for (const [x, h, w, s] of [
    [14, 114, 14, -9],
    [162, 67, 16, 13],
    [228, 46, 11, -3],
    [310, 88, 11, -18],
    [542, 37, 17, 13],
    [640, 21, 7, 0],
    [813, 115, 13, 2],
    [867, 71, 10, 7],
    [1202, 50, 10, 10],
    [1346, 40, 14, -11],
    [1420, 116, 15, 0],
  ]) {
    fallen(b, x, ground(x), h, w, s)
  }
  ring(b, 252, ground(252) - 17, 57, false)
  for (const [x, w, h, tilt] of crystals) prism(b, x, ground(x) + 3, w, h, tilt, restored)
  const y = ground(1120)
  for (const x of [1032, 1208]) fallen(b, x, y, 106, 12, 0)
  ring(b, 1120, y - 64, 70, restored)
  for (let j = 0; j < 5; j++) {
    const w = 33 + j * 10 + (j >= 3 ? 12 : 0)
    b.d(ink, 1120 - w, y - 37 + j * 9, w * 2, 11)
    b.d('#803c4d', 1121 - w, y - 36 + j * 9, w * 2 - 2, 4)
    b.d(rose, 1121 - w, y - 36 + j * 9, w * 2 - 2)
  }
  prism(b, 1120, y - 37, 18, 70, 0, restored)
  for (let i = 0; i < 95; i++) {
    const x = b.rnd() * 1440
    const r = 1 + b.rnd() * 5
    b.rock(x, ground(x) + 2, r, r * 1.6, [ink, plum, '#aa5651', '#eb9459'])
  }
}
function live(b, f) {
  for (const [x, , h, tilt] of crystals) {
    if (!near(f, x)) continue
    const amount = Math.sin(f.t * 1.8 + x)
    if (amount > 0.6) glint(b, x + tilt, f.ground(x) + 3 - h, Math.round((amount - 0.6) * 8))
  }
  if (!f.restored || !near(f, 1120, 104)) return
  const y = f.ground(1120) - 107
  for (let j = 0; j < 9; j++) {
    const a = (j * Math.PI * 2) / 9 + f.t * 0.22
    const x = 1120 + 62 * Math.cos(a),
      v = y + 43 + 62 * Math.sin(a)
    b.d('#97ffff', x - 1, v - 1, 3, 3)
    if (j % 3 === 0) glint(b, x, v, 3)
  }
  glint(b, 1120, y, 6, cream)
  for (let i = 0; i < 22; i++) {
    const v = (f.t * 0.35 + i * 0.37) % 1
    b.d(i % 3 ? '#79dbe7' : '#fff9c2', 1120 + Math.sin(i * 6.1 + v) * v * 18, y - v * 75, 1, 2)
  }
}

export const glass = { back, land, live }
