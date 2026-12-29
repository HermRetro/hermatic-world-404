import * as art from '../../kit/parts/rides/art.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { lastSpan } from '../../../trails/court.js'
import { lift, top } from './shaft.js'

// She stands where the candle stood. The light of the great lantern runs over the wall, and on the wall
// somebody has carved a heron, a tower and a taller heron.
const { brass } = art

const cage = art.sprite(42, 66, (b) => {
  b.disk(ink, 21, 5, 5)
  b.disk(brass.light, 21, 5, 4)
  b.disk(ink, 21, 5, 2)
  for (let i = 0; i < 9; i++) {
    b.d(ink, 16 - i, 8 + i, 11 + 2 * i)
    b.d(i < 2 ? brass.light : brass.face, 17 - i, 8 + i, 9 + 2 * i)
    b.d(brass.dark, 21 + (i >> 1), 8 + i, 5 + (i >> 1))
  }
  b.d(ink, 5, 16, 32, 5)
  b.d(brass.face, 6, 17, 30, 3)
  b.d(brass.light, 6, 17, 30, 1)
  b.d('#7a4a4c', 7, 20, 28, 38)
  b.d('#b0694f', 10, 20, 22, 38)
  b.d('#ed965b', 14, 20, 14, 38)
  b.d('#ffcc87', 18, 26, 6, 26)
})
const bars = art.sprite(42, 66, (b) => {
  for (const u of [5, 34]) {
    b.d(ink, u, 19, 4, 40)
    b.d(brass.face, u + 1, 19, 2, 40)
    b.d(brass.light, u + 1, 19, 1, 40)
  }
  b.d(ink, 2, 56, 38, 9)
  b.d(brass.dark, 3, 57, 36, 7)
  b.d(brass.face, 3, 57, 36, 3)
  b.d(peach, 3, 57, 36, 1)
})

// What is cut into the wall, on squares of two pixels. The light brings it out.
export const heron = [
  '..##.....',
  '.#.##....',
  '...##....',
  '...##....',
  '..###....',
  '.######..',
  '.########',
  '..#####..',
  '...#.#...',
  '...#.#...',
  '...#.#...',
  '..##.##..',
]
const tower = [
  '....#....',
  '...###...',
  '..#####..',
  '...#.#...',
  '...#.#...',
  '..#####..',
  '...###...',
  '...#.#...',
  '...###...',
  '...###...',
  '...#.#...',
  '...###...',
  '..#####..',
  '.#######.',
]
const taller = [
  ...heron.slice(0, 4),
  '...##....',
  '...##....',
  '...##....',
  ...heron.slice(4, 8),
  ...['...#.#...', '...#.#...', '...#.#...', '...#.#...'],
  ...heron.slice(8),
]
const carvings = [
  { rows: heron, at: 0.3 },
  { rows: tower, at: 0.55 },
  { rows: taller, at: 0.82 },
]

/** Cuts one of them into the wall, three pixels to a square, `x` its middle and `y` its top. */
export function carve(b, rows, x, y, light, shade, looksRound = false) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) {
      // Only the head turns, and the neck stays where it is.
      const from = looksRound && j < 3 ? 7 - i : i
      if (row[from] !== '#') continue
      b.d(shade, x - 13 + 3 * i, y + 3 * j + 1, 3, 3)
      b.d(light, x - 13 + 3 * i, y + 3 * j, 3, 2)
    }
}

const spotOf = (it, { at }) => [it.ends[0].x - 31, Math.round(top(it) + at * it.line.length)]

export const lantern = lift({
  soil: 'teal',
  w: 38,
  h: 62,
  bore: { w: 88, h: 60, x: -18 },
  bare: true,
  seat: { y: 8 },
  run: 'chain',
  stride: 40,
  light: (it) => ({ x: it.x, y: it.y - 26, radius: 90 }),
  track(b, it) {
    for (const one of carvings) {
      const [x, y] = spotOf(it, one)
      carve(b, one.rows, x, y, '#27405c', '#101a33')
    }
  },
  live(it, b, w) {
    const { x } = it.ends[0]
    art.chain(b, x, lastSpan.top + 5, it.y - 64, it.y)
    for (const one of carvings) {
      const [u, y] = spotOf(it, one)
      const far = Math.abs(y + 16 - (it.y - 26))
      if (far > 78) continue
      const looks = one.rows === taller && w.on(it.land, 'mason')
      const [light, shade] = far < 44 ? [peach, '#8d4f4c'] : ['#a07060', '#3a3047']
      carve(b, one.rows, u, y, light, shade, looks)
    }
  },
  paint(it, b, w) {
    const near = Math.min(1,Math.max(0,(160-Math.abs(w.hero.x-it.x))/90))
    emit(b.ctx, it.x, it.y - 26, 30+66*near, undefined, 0.3+0.8*near)
    cage(b.ctx, it.x, it.y + 1)
    b.d(cream, it.x - 1, it.y - 44, 3, 4)
    if (near < 1) {
      b.ctx.save()
      b.ctx.globalAlpha*=(1-near)*0.53
      b.d('#281d36',it.x-13,it.y-45,26,37)
      b.ctx.restore()
    }
  },
  near: (it, b) => bars(b.ctx, it.x, it.y + 1),
})
