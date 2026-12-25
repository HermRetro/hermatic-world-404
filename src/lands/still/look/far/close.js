import { hull, once } from '../../../kit/behind/marks.js'
import { speck } from '../../../kit/paint/raster.js'
import { air, colOf, leftOf, rowOf, topOf } from '../../../kit/tiles.js'

// Now and then something of the tower comes down on this side of the picture, so near that one sees only its shape.
// It thins as it passes before her, and it goes up again when everything does. It falls through the open air: rock and
// rooms are nearer still, and hide it.
const R = Math.round
const ink = '#1d1730'
const size = 150

const box = (x, y, w, h) => [
  [x - w, y - h],
  [x + w, y - h],
  [x + w, y + h],
  [x - w, y + h],
]
const round = (x, y, rx, ry, n = 14) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n
    return [x + rx * Math.cos(a), y + ry * Math.sin(a)]
  })
const shapes = {
  spoon: [round(0, -42, 15, 21), box(0, 14, 3, 38), round(0, 52, 6, 9)],
  chair: [
    box(-20, -2, 4, 56),
    box(18, 32, 4, 24),
    box(0, 8, 24, 4),
    box(-6, 30, 16, 2),
    box(-14, -44, 3, 10),
  ],
  umbrella: [
    [
      [-58, 4],
      [-46, -22],
      [-20, -38],
      [20, -38],
      [46, -22],
      [58, 4],
      [38, -4],
      [20, 4],
      [0, -4],
      [-20, 4],
      [-38, -4],
    ],
    box(0, 22, 2, 36),
    box(5, 58, 7, 3),
  ],
  fork: [
    box(0, 18, 3, 42),
    box(0, -26, 13, 4),
    box(-11, -42, 2, 18),
    box(-4, -42, 2, 18),
    box(4, -42, 2, 18),
    box(11, -42, 2, 18),
  ],
  hat: [box(0, 20, 46, 4), box(0, -8, 26, 28)],
}
const names = Object.keys(shapes)
const turned = (points, a) => {
  const [c, s] = [Math.cos(a), Math.sin(a)]
  return points.map(([x, y]) => [size / 2 + x * c - y * s, size / 2 + x * s + y * c])
}
const turns = 16
const images = names.map((name) =>
  Array.from({ length: turns }, (_, n) =>
    once(size, size, (b) => {
      for (const one of shapes[name]) hull(b, ink, turned(one, (n * 2 * Math.PI) / turns))
    }),
  ),
)

// When it is half way down, over which column, how far down that is, and which way it turns.
const all = [4.6, 9.4, 12.2, 15.6, 18.8, 22.9, 25.2, 30.4, 34.6].map((at, n) => ({
  at,
  which: n % names.length,
  col: 30 + 82 * speck(n, 1, 83),
  row: n < 3 ? 26 : 34 + 24 * speck(n, 2, 83),
  spin: (n % 2 ? 1 : -1) * (0.7 + speck(n, 3, 83)),
}))
const fall = 330

/** Puts every stretch of open air behind it into the path, a row of squares at a time, and says whether there is one. */
function openings(ctx, { w, dx, dy }, x, y) {
  const [left, top] = [x + dx - size / 2, y + dy - size / 2]
  const [first, last] = [colOf(left), colOf(left + size)]
  let any = false
  for (let row = rowOf(top); row <= rowOf(top + size); row++)
    for (let col = first, from = null; col <= last + 1; col++) {
      const open = col <= last && (w.plane.bitsAt(col, row) & air) > 0
      if (open) from ??= col
      if (open || from === null) continue
      ctx.rect(R(leftOf(from) - dx), R(topOf(row) - dy), (col - from) * 16, 16)
      from = null
      any = true
    }
  return any
}

export const close = {
  name: 'close',
  paint(it, { ctx }, s) {
    if (s.w.reduced) return
    const { land } = it
    const { t } = land.kept
    const h = s.w.hero
    for (const { at, which, col, row, spin } of all) {
      const age = t - at
      if (Math.abs(age) > 2.2) continue
      const x = (land.left + col * 16) * it.layer.rate
      const y = (land.top + row * 16) * it.layer.rate + age * fall
      if (x < s.left - size || x > s.right + size || y < s.top - size || y > s.bottom + size) continue
      const far = Math.hypot(x + s.dx - h.x, y + s.dy - h.y + 18)
      const much = Math.min(0.88, Math.max(0.12, (far - 60) / 110))
      const n = ((R((age * spin * turns) / 6 + which * 3) % turns) + turns) % turns
      ctx.save()
      ctx.beginPath()
      if (!openings(ctx, s, R(x), R(y))) {
        ctx.restore()
        continue
      }
      ctx.clip()
      ctx.globalAlpha *= much
      ctx.drawImage(images[which][n](), R(x) - size / 2, R(y) - size / 2)
      ctx.restore()
    }
  },
}
