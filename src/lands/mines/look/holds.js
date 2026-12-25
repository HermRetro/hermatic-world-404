import { ink } from '../../../art/brush.js'
import { limb } from '../../kit/behind/marks.js'
import { sprite } from '../../kit/parts/rides/art.js'

// What a leaf of crystal hangs on. It has roots, and they go into whatever is there: into the rock of the wall
// behind it, into a wall beside it, round a post, or up to the great crystal it has grown down from.
const [deep, dark, mid, light] = ['#10273f', '#16364f', '#235f78', '#4fb8c9']

// One root on its way outward. Where it ends the rock has cracked open and takes it in.
function root(b, points) {
  limb(b, ink, points, 1.4)
  limb(b, dark, points)
  limb(
    b,
    mid,
    points.slice(0, -1).map(([x, y, r]) => [x - 0.4 * r, y - 0.4 * r, r * 0.5]),
  )
  const [x, y] = points.at(-1)
  const way = Math.sign(x - points[0][0]) || 1
  b.d(deep, x - 2, y - 1, 4, 3)
  b.d(ink, x, y - 4, 1, 8)
  b.line(ink, x, y, x + way * 6, y + 3, 1)
  b.line(ink, x, y - 1, x + way * 3, y - 6, 1)
  b.d('#605878', x - way, y - 5, 1, 3)
}

/** In the wall behind: a seam of crystal in a long crack of the rock, thickest where the stem comes out. */
export const wall = sprite(112, 44, (b) => {
  const middle = (u) => 20 + 4 * Math.sin(u * 0.075 + 1) + 2 * Math.sin(u * 0.21)
  for (const [u, U, V] of [
    [-25, -34, 8],
    [-12, -7, 34],
    [17, 26, 36],
    [30, 37, 10],
  ])
    b.line(ink, 56 + u, middle(u), 56 + U, V, 1)
  for (let u = -54; u < 54; u++) {
    const near = 1 - Math.abs(u) / 55
    const half = 6.5 * near ** 1.5 + 0.8 * Math.sin(u * 0.7) * near
    const [x, y] = [56 + u, middle(u)]
    b.d(ink, x, y - half - 1, 1, 2 * half + 3)
    if (half < 0.9) continue
    b.d(dark, x, y - half, 1, 2 * half + 1)
    b.d(mid, x, y - half, 1, half)
    // The upper lip of the rock lies over it, the lower one catches the light.
    b.d('#3a3656', x, y + half + 2, 1, 1)
    if (u % 13 === 4) b.d(light, x, y - half + 1, 1, Math.max(1, half - 1))
  }
})

/** In a wall to the left: they run on over its edge, thinner and thinner. */
export const side = sprite(34, 46, (b) => {
  for (const [u, v, U, V] of [
    [-11, -8, -25, -17],
    [-14, 0, -27, 2],
    [-9, 9, -22, 17],
  ])
    root(b, [
      [32, 22, 3.4],
      [32 + u, 22 + v, 2],
      [32 + U, 22 + V, 0.7],
    ])
})

/** Round a post of nine pixels: three turns, each let into the timber. */
export const post = sprite(15, 40, (b) => {
  for (const y of [6, 17, 28]) {
    b.line(ink, 1, y + 6, 13, y, 6)
    b.line(dark, 1, y + 6, 13, y, 4)
    b.line(mid, 1, y + 5, 13, y - 1, 2)
    b.d(light, 4, y + 3, 3, 1)
  }
  b.d(dark, 11, 6, 3, 28)
  b.d(mid, 11, 6, 1, 28)
})

const rope = (long) =>
  sprite(24, long, (b) => {
    for (const [from, to, r] of [
      [4, 15, 2.4],
      [19, 9, 3],
    ]) {
      const points = Array.from({ length: 5 }, (_, n) => [
        from + ((to - from) * n) / 4 + 2 * Math.sin(n * 2 + from),
        (long * n) / 4,
        r * (1 + 0.25 * n),
      ])
      limb(b, ink, points, 1.3)
      limb(b, dark, points)
      limb(
        b,
        mid,
        points.map(([x, y, w]) => [x - 0.5 * w, y, w * 0.4]),
      )
    }
  })
const ropes = new Map()
/** Two roots that come down from above, `long` pixels, to the place at (x, y). */
export function above(ctx, x, y, long) {
  if (!ropes.has(long)) ropes.set(long, rope(long))
  ropes.get(long)(ctx, x, y)
}
