import { limb } from '../../kit/behind/marks.js'
import { decor } from '../../kit/paint/decor.js'
import { grass, wood } from '../look/colours.js'

const ink = '#11172f'

// Trees that have been dead for a long time and hold something all the same.
function bare(b, trunk, arms) {
  for (const [tone, grow, dx] of /** @type {[string, number, number][]} */ ([
    [ink, 1.5, 0],
    [wood[1], 0, 0],
    [wood[2], -1.6, -1],
  ]))
    for (const points of [trunk, ...arms]) limb(b, tone, points, grow, dx)
}

/** The tree behind the path, with the nest in its fork: `tall` rows up lies a floor eight squares wide. */
const nesting = decor({
  w: 176,
  h: 330,
  layer: -6,
  paint(b, w, h) {
    // The nest's floor is 16 rows above its foot, and its middle is eight pixels right of the trunk.
    const y = h - 16 * 16
    const x = 80
    bare(
      b,
      [
        [x, h + 3, 13],
        [x + 5, h - 80, 9],
        [x - 3, h - 170, 7],
        [x + 4, y + 16, 6],
        [x + 14, y - 34, 2.5],
        [x + 11, y - 60, 1],
      ],
      [
        [
          [x - 1, y + 50, 5],
          [x - 30, y + 24, 4],
          [x - 52, y + 10, 2.5],
          [x - 66, y - 22, 1],
        ],
        [
          [x + 2, y + 44, 5],
          [x + 38, y + 22, 4],
          [x + 60, y + 10, 2.5],
          [x + 78, y - 30, 1],
        ],
        [
          [x + 2, h - 110, 3.5],
          [x + 28, h - 138, 2],
          [x + 34, h - 160, 0.8],
        ],
      ],
    )
    for (let n = 0; n < 190; n++) {
      const u = 26 + b.rnd() * 122
      const v = y + b.rnd() ** 1.4 * 15
      const tone = n % 7 === 0 ? '#d8c3b4' : n % 3 ? wood[2] : wood[3]
      b.line(n % 4 ? tone : ink, u, v, u + 8 + b.rnd() * 14, v + (b.rnd() - 0.5) * 7, 1)
    }
    b.d(wood[4], 24, y, 128, 2)
    b.d('#d8c3b4', 30, y, 40, 1)
    b.d('#d8c3b4', 96, y, 34, 1)
  },
})
export const nestTree = () => ({ kind: nesting, id: 'dead-tree', w: 176, h: 330 })

const leaning = decor({
  w: 120,
  h: 150,
  layer: -6,
  paint(b, w, h) {
    const x = 60
    bare(
      b,
      [
        [x, h + 3, 8],
        [x - 4, h - 60, 6],
        [x + 3, h - 110, 3.5],
        [x + 10, h - 142, 1],
      ],
      [
        [
          [x - 3, h - 62, 3],
          [x + 22, h - 78, 2],
          [x + 36, h - 74, 0.8],
        ],
        [
          [x - 1, h - 88, 3],
          [x - 24, h - 106, 1.8],
          [x - 34, h - 103, 0.8],
        ],
        [
          [x + 2, h - 104, 2],
          [x + 24, h - 122, 0.9],
        ],
      ],
    )
    // Its last needles.
    for (const [u, v] of [
      [94, h - 74],
      [27, h - 104],
      [82, h - 122],
      [70, h - 141],
    ])
      for (let n = 0; n < 7; n++)
        b.d(n % 3 ? grass[3] : grass[4], u - 7 + b.rnd() * 13, v - 1 + b.rnd() * 5, 4, 1)
  },
})
/** The pine the clothesline ends at. */
export const deadPine = () => ({ kind: leaning, id: 'dead-pine', w: 120, h: 150 })

const forked = decor({
  w: 22,
  h: 126,
  layer: -4,
  paint(b, w, h) {
    b.line(ink, 11, h, 11, 12, 5)
    b.line(wood[3], 11, h, 11, 12, 3)
    b.line(wood[4], 10, h, 10, 12, 1)
    for (const side of [-1, 1]) {
      b.line(ink, 11, 16, 11 + side * 7, 2, 4)
      b.line(wood[3], 11, 16, 11 + side * 7, 2, 2)
    }
  },
})
/** The long forked pole that lifts the line over the shelter. */
export const prop = () => ({ kind: forked, id: 'prop', w: 22, h: 126 })
