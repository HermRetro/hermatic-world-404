import { ink } from '../../../art/brush.js'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { odds } from '../../odds.js'
import { landNamed } from '../../places.js'
import { decor, still } from '../../kit/paint/decor.js'
import { curio } from '../../kit/parts/finds/curios.js'
import { plot } from '../../kit/parts/loads/pictures.js'

const R = Math.round
const across = 5
const [wide, tall] = [22, 24]

// Every colour a thing can have becomes the colour of its shadow.
const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz']
const shadow = Object.fromEntries(letters.map((one) => [one, '#1b1026']))

// Where a thing lies, as the moles write it on a tag.
const marks = {
  waterworks: ['..#..', '.###.', '#####', '#####', '.###.'],
  undercroft: ['.###.', '#...#', '#...#', '#...#', '#...#'],
  mines: ['..#..', '.###.', '#####', '.###.', '..#..'],
  clockwork: ['#.#.#', '.###.', '##.##', '.###.', '#.#.#'],
  canopy: ['.###.', '#####', '.###.', '..#..', '..#..'],
  marsh: ['#...#', '#.#.#', '#.#.#', '..#..', '#####'],
  harbour: ['.###.', '#####', '.###.', '.....', '..#..'],
  edge: ['###..', '###..', '##...', '##..#', '##...'],
  sleeper: ['#####', '#.#.#', '#####', '#####', '#...#'],
  overflow: ['#.#.#', '#####', '.###.', '.###.', '.###.'],
  samehill: ['.....', '.#...', '###.#', '#####', '#####'],
  thumbnail: ['#####', '#...#', '#.#.#', '#...#', '#####'],
  seam: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  underside: ['#####', '.###.', '..#..', '..#..', '..#..'],
  still: ['#####', '.###.', '..#..', '.###.', '#####'],
  unfinished: ['#.#.#', '.....', '#...#', '.....', '#.#.#'],
  deadair: ['#.#.#', '.###.', '..#..', '..#..', '..#..'],
  blank: ['.....', '.....', '.....', '.....', '.....'],
  road: ['####.', '#####', '####.', '.#...', '.#...'],
} // prettier-ignore

const boards = still(across * wide, 4 * tall + 2, (b, w, h) => {
  b.d(ink, 0, 0, w, h)
  for (let v = 1, n = 0; v < h - 1; v += 12, n++) {
    b.d('#6e4a5c', 1, v, w - 2, 11)
    b.d('#86606a', 1, v, w - 2, 1)
    b.d('#553548', 1 + ((n * 37) % (w - 20)), v + 1, 1, 10)
    b.d('#5f3d50', 9 + ((n * 53) % (w - 50)), v + 6, 26, 1)
  }
})

const chalk = { '#': '#1f1830' }

const kind = {
  layer: -2,
  paint(it, b, w) {
    const left = R(it.x) - (across * wide) / 2 + wide / 2
    const top = R(it.y) - it.h
    boards(b.ctx, it.x, it.y + 1)
    for (const [n, [land, { id, art }]] of Object.entries(odds).entries()) {
      const x = left + wide * (n % across)
      const y = top + tall * Math.floor(n / across)
      // A thing of its size hangs from its middle. What is still out there has left only its shadow.
      const { draw, h } = curio(art)
      const foot = y + 3 + ((h + 20) >> 1)
      if (w.found.has(id)) draw(b, x, foot, 1)
      else draw(b, x, foot, 1, shadow)
      b.d(ink, x - 1, y, 4, 5)
      b.d('#d08a5c', x, y + 1, 2, 3)
      b.d(ink, x + 2, y + 15, 9, 9)
      b.d(landNamed(land)?.tint ?? '#d2a24a', x + 3, y + 16, 7, 7)
      plot(b, marks[land], chalk, x + 4, y + 17)
    }
  },
}

/** Nineteen pegs. On each the shadow of an odd thing is painted, and a tag says in which land it is. */
export const pegs = (more = {}) => ({ kind, w: across * wide, h: 4 * tall, ...more })

const desk = still(38, 40, (b) => {
  b.d(ink, 0, 22, 38, 5)
  b.d('#a65d4a', 1, 23, 36, 3)
  b.d('#ffcc87', 1, 23, 36, 1)
  for (const u of [3, 31]) {
    b.d(ink, u - 1, 27, 5, 13)
    b.d('#7b4442', u, 27, 3, 12)
  }
  // The very good lamp: green glass, a brass foot, and a cord with a bead.
  b.d(ink, 18, 18, 11, 4)
  b.d('#d08a5c', 19, 19, 9, 2)
  b.d(ink, 22, 8, 3, 11)
  b.d('#ffcf6d', 23, 9, 1, 9)
  b.d(ink, 14, 2, 19, 8)
  b.d('#4a9392', 15, 3, 17, 5)
  b.d('#99e3ca', 17, 3, 12, 1)
  b.d('#fff3bb', 16, 8, 15, 1)
  b.d('#d9655a', 29, 11, 1, 3)
  // A book in which somebody has begun to count.
  b.d(ink, 3, 18, 13, 4)
  b.d('#f3e0bb', 4, 19, 11, 2)
  b.d('#9f514b', 4, 21, 11, 1)
})

/** The table of whoever keeps the list, and a very good lamp. */
export const desklamp = (more = {}) => ({
  kind: decor({
    w: 38,
    h: 40,
    layer: -1,
    paint: (b) => desk(b.ctx, 19, 40),
    light: { x: 4, y: -28, radius: 120, color: gold, power: 0.9 },
  }),
  w: 38,
  h: 40,
  ...more,
})
