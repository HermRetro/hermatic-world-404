import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// The snail, as large as her shoe. On its shell sit a green speck, two dark ones and a yellow one: a tree, a
// bench and a lamp, in the order in which they stand on the hill.
const tones = {
  k: '#11172f',
  v: '#41234b',
  o: '#9f514b',
  r: '#c57351',
  p: '#ffcc87',
  b: '#694459',
  m: '#a98a94',
  l: '#d8c3b4',
  w: '#fff3bb',
  g: '#7fa37a',
  n: '#241d36',
}
// Heading to the left. The lowest row lies on the ground, the middle column is the middle of its foot.
const shell = [
  '......g..nn..y....',
  '......gkkkkkkk....',
  '.....kkrrrrrrkk...',
  '....krrppppprrrk..',
  '....krpooooopprk..',
  '...krrpovvvooprrk.',
  '...krpoovppvoprok.',
  '...krpoovvpvoprok.',
  '...krrpooooooprok.',
]
const sole = { creeping: ['..lkkrrpppprrrkkm.'], other: ['.lmkkrrpppprrrkkbm'] }
const heads = {
  // Two rows of eyes, a neck, and the foot along the ground.
  creeping: ['w..w', 'l..l', 'ml.m', 'mlml', '.mll', '.mll', '.mll'],
  looking: [
    'kwkkw',
    'wwwww',
    '.l..l',
    '.l..l',
    '.l..l',
    '.m..l',
    '.ml.m',
    '.mlml',
    '..mll',
    '..mll',
    '..mll',
  ],
  stretched: [
    'ww.ww',
    'wk.wk',
    '.l..l',
    '.l..l',
    '.l..l',
    '.l..l',
    '.l..l',
    '.l..l',
    '.l..l',
    '.m..l',
    '.m..m',
    '.ml.m',
    '.mlml',
    '..mll',
    '..mll',
    '..mll',
  ],
}
// A drawing reaches so far to every side of the place it stands on.
const wide = 26
const ahead = 8

/** Puts its pixels down as `(along, up, sign)`: along the ground towards its head, and away from the ground. */
function cells({ head = null, frame = 0, tucked = false }, put) {
  const rows = (list, left, up) =>
    list.forEach((row, n) =>
      [...row].forEach(
        (sign, x) => sign !== '.' && put(ahead - left - x, up + list.length - 1 - n, sign),
      ),
    )
  if (!tucked) rows(frame ? sole.other : sole.creeping, 0, 0)
  if (head && !tucked) rows(heads[head], head === 'creeping' ? -2 : -3, 1)
  rows(shell, 0, tucked ? 0 : 1)
}

const faces = { up: [0, -1], right: [1, 0], left: [-1, 0] }
/** Where such a pixel lies when the ground faces that way: westwards on the level, up the eastern bank. */
function turned(face, way) {
  const [nx, ny] = faces[face]
  const [ax, ay] = [ny * way, -nx * way]
  const near = (n) => (n < 0 ? -1 : 0)
  return (a, up) => [ax * a + nx * up + near(nx), ay * a + ny * up + near(ny)]
}

const drawings = {}
const drawingOf = (what, face, way) =>
  (drawings[[what.head, what.frame, what.tucked, face, way].join()] ??= still(
    2 * wide,
    2 * wide,
    ({ d }) => {
      const at = turned(face, way)
      cells(what, (a, up, sign) => {
        const [u, v] = at(a, up)
        if (sign !== 'y') d(tones[sign], wide + u, wide + v)
      })
    },
  ))

/**
 * The snail on a piece of ground at (x, y) that faces (nx, ny).
 * @param {{ ctx: any, d: any }} b
 * @param {{ x: number, y: number, nx?: number, ny?: number, way?: number, lit?: boolean }} at
 *   `way` 1 heads westwards, -1 eastwards
 * @param {{ head?: string | null, frame?: number, tucked?: boolean }} what
 */
export function drawSnail(b, { x, y, nx = 0, ny = -1, way = 1, lit = true }, what) {
  const face = ny < -0.5 ? 'up' : nx > 0 ? 'right' : 'left'
  const [left, top] = [Math.round(x), Math.round(y)]
  drawingOf(what, face, way)(b.ctx, left, top + wide)
  const lamp = turned(face, way)
  cells(what, (a, up, sign) => {
    if (sign !== 'y') return
    const [u, v] = lamp(a, up)
    b.d(lit ? '#fff3bb' : '#4d6078', left + u, top + v)
    if (lit) emit(b.ctx, left + u, top + v, 11, undefined, 0.5)
  })
}
