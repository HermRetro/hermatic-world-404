import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { wall, bay, brace, peak, twinkle } from './masonry.js'
const { PI, sin, cos, sqrt, round } = Math

// A survey tower in an old fort. The orrery occupies the missing east wing.
export function archive(b, c, p, ground) {
  const { d, line, disk, rnd } = b
  wall(b, c, ground, -97, 102, -73, c.iron, true)
  wall(b, c, ground, -86, 0, -216, c.iron, true)
  for (let x = -82; x <= -6; x++) {
    const h = round(40 * sqrt(1 - ((x + 44) / 38) ** 2))
    d(c.ink, x, -216 - h, 1, h + 4)
    d(c.pine, x, -212 - h, 1, h)
    if (x % 9 < 0 && x % 9 > -3) d(c.steel, x, -212 - h, 1, h)
  }
  brace(b, c, -44, -251, -44, -270, c.grain, 3)
  disk(c.rope, -44, -271, 5)
  for (const y of [-216, -132]) {
    d(c.ink, -95, y, 104, 10)
    d(c.steel, -93, y + 2, 100, 3)
    for (let j = -88; j < 2; j += 15) d(c.iron, j, y + 6, 10, 8)
  }
  for (const [x, h] of [
    [-103, -106],
    [-87, -85],
    [-24, -121],
    [-9, -112],
    [6, -92],
    [91, -81],
  ]) {
    d(c.ink, x, h, 16, ground(x) - h + 2)
    for (let v = h; v < ground(x); v += 11) {
      d(c.iron, x + 1, v + 1, 14, 10)
      d(c.steel + '85', x + 2, v + 2, 3, 9)
    }
    d(c.dark, x - 2, h - 4, 21, 6)
    d(c.steel, x, h - 3, 17, 2)
  }
  bay(b, c, -69, -32, 26, 68, 2, 13)
  bay(b, c, 36, -19, 38, 42, 3, 11, c.steel)
  for (const x of [-89, -68, -5, 93]) {
    const y = x === 93 ? -85 : -130
    for (let j = 0; j < 23; j++) {
      const u = x + (rnd() - 0.5) * 23
      line(c.pine, u, y, u - 2, y + 35 * rnd(), 2)
      disk(j % 3 ? c.pine : c.sage, u, y + rnd() * 9, 4, 2)
    }
  }
  d(c.ink, 21, -78, 72, 10)
  d(c.wood, 25, -77, 62, 7)
  for (const q of [-1, 1]) brace(b, c, 55, -106, 55 + q * 25, -76, c.wood, 6)
  disk(c.ink, 55, -119, 50)
  disk(c.grain, 55, -119, 47)
  disk(c.dark, 55, -119, 44)
  for (let i = 0; i < 48; i++) {
    const a = (PI * i) / 24
    line(
      c.rope,
      55 + 42 * sin(a),
      -119 + 42 * cos(a),
      55 + (i % 4 ? 40 : 36) * sin(a),
      -119 + (i % 4 ? 40 : 36) * cos(a),
      i % 4 ? 1 : 2,
    )
  }
}

function pipe(b, c, x, y, base) {
  const { d } = b
  d(c.ink, x - 8, y, 17, base - y + 1)
  for (const [u, w, col] of [
    [-6, 13, c.iron],
    [-4, 8, c.steel],
    [-3, 2, c.ice],
  ])
    d(col, x + u, y + 3, w, base - y - 6)
  for (const v of [y + 6, base - 7]) {
    d(c.dark, x - 8, v, 17, 5)
    d(c.grain, x - 7, v, 15, 2)
  }
  d(c.ink, x - 4, y + 15, 9, 5)
  d(c.rope, x - 4, y + 20, 9)
}
// The ribs that hold the pipes carry the pointed arch above the choir door.
export function organ(b, c, p, ground) {
  const { d, line, disk } = b
  wall(b, c, ground, -126, 126, -70, c.iron, true)
  for (const q of [-1, 1]) {
    for (let i = 4; i >= 0; i--) pipe(b, c, q * (49 + i * 16), -107 - i * 23, -64)
    for (const x of [71, 100]) bay(b, c, q * x - 8, -11, 16, 39, 1, 12, x === 71 ? c.rope : c.steel)
    brace(b, c, q * 123, -91, q * 133, ground(q * 133), c.iron, 9)
    brace(b, c, q * 58, -113, q * 112, -65, c.iron, 6)
    d(c.ink, q * 89 - 34, -68, 68, 9)
    d(c.steel, q * 89 - 33, -67, 66, 3)
  }
  wall(b, c, ground, -44, 44, -197, c.iron, true)
  peak(b, c, -53, 53, 0, -257, -193, c.dark, c.iron)
  for (const q of [-1, 1]) {
    brace(b, c, 0, -227, q * 40, -187, c.steel, 4)
    brace(b, c, q * 44, -197, q * 45, ground(q * 45), c.iron, 8)
    line(c.steel, q * 26, -23, q * 26, -42, 3)
    line(c.steel, q * 26, -42, 0, -70, 3)
  }
  disk(c.ink, 0, -97, 36)
  disk(c.steel, 0, -97, 33)
  disk(c.dark, 0, -97, 31)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6,
      x = sin(a),
      y = cos(a)
    const petal = [
      [9, 0],
      [19, -4],
      [26, -3],
      [29, 0],
      [26, 3],
      [19, 4],
    ]
    hull(
      b,
      i % 2 ? '#c3766c' : '#708aba',
      petal.map(([r, w]) => [x * r + y * w, -97 + y * r - x * w]),
    )
    line(c.cloth, 13 * x, -97 + 13 * y, 23 * x, -97 + 23 * y, 2)
  }
  disk(c.rope, 0, -97, 7)
}

export function monumentLife(b, c, p, t, lit) {
  if (p.plan === 'archive') {
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4 + 0.23 + sin(t * 0.36) * 0.17,
        r = i % 2 ? 18 : 34
      for (const q of [-1, 1])
        hull(b, q === 1 ? c.wood : lit ? c.light : c.rope, [
          [55, -119],
          [55 + r * sin(a), -119 + r * cos(a)],
          [55 + q * 7 * cos(a), -119 - q * 7 * sin(a)],
        ])
    }
    b.disk(c.ink, 55, -119, 6)
    b.disk(c.cloth, 55, -119, 4)
    if (lit) twinkle(b, 55 + 39 * sin(t * 0.45), -119 + 39 * cos(t * 0.45), t, c.light)
  }
  if (p.plan === 'organ') {
    const pink = blend('#ff9778', '#fff7aa', 0.5 + 0.5 * sin(t * 1.5))
    b.disk(pink, 0, -97, 5)
    halo(b.ctx, 0, -97, lit ? 62 : 43, pink)
    if (lit)
      for (let j = 0; j < 10; j++) {
        const i = j < 5 ? j : 9 - j
        const x = (j < 5 ? 1 : -1) * (49 + i * 16)
        const mid = -92 - i * 23
        if (sin(t * 2 + j * 0.7) > 0.35) {
          b.d(c.light, x - 3, mid, 7, 4)
          halo(b.ctx, x, mid, 23, c.rope)
        }
      }
  }
}
