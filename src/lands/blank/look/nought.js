// The big 0 of the sky and the small words under it: the same piece of scenery from both sides. In front it
// is the title's own gold, behind it is boards, struts and nails.
import { still } from '../../kit/paint/decor.js'
import { across, down } from './places.js'

const zero = [
  '.#####.',
  '#######',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '#######',
  '.#####.',
]
const four = [
  '..##.##',
  '..##.##',
  '.##..##',
  '.##..##',
  '##...##',
  '#######',
  '#######',
  '.....##',
  '.....##',
]
const stone = (figure, i, j) => figure[j]?.[i] === '#'
const each = (figure, visit) => {
  for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) if (stone(figure, i, j)) visit(i, j)
}
const night = '#1b1836'
const gold = ['#fff9d6', '#ffecad', '#ffdc92', '#ffbf73', '#e9995c', '#a8554c', '#522e48']
const dusk = ['#a8554c', '#8a4650', '#7c4250', '#6f3d4e', '#5c354a', '#46293f', '#2f2038']
const boards = ['#9f514b', '#6d3945', '#472a3c', '#2f1d30']

// The drawing of `scene/title.js`, with stones of exactly one square.
function front(figure, shades) {
  return (b) => {
    const [ox, oy, depth] = [4, 4, 8]
    each(figure, (i, j) => b.d(night, ox + i * 16 - 2, oy + j * 16 - 2, 20, 21 + depth))
    each(figure, (i, j) => {
      b.d(shades[6], ox + i * 16, oy + j * 16, 16, 17 + depth)
      b.d(shades[5], ox + i * 16, oy + j * 16, 15, 15 + depth)
    })
    each(figure, (i, j) => {
      const [x, y] = [ox + i * 16, oy + j * 16]
      const band = j < 3 ? 1 : j < 6 ? 2 : 3
      b.d(shades[4], x, y, 16, 16)
      b.d(shades[band], x, y, 15, 15)
      b.d(shades[band - 1], x, y, 15, 1)
      if (!stone(figure, i, j - 1)) b.d(shades[0], x, y, 16, 2)
      if (!stone(figure, i - 1, j)) b.d(shades[0], x, y, 1, 15)
      if (!stone(figure, i, j + 1)) b.d(shades[5], x, y + 15, 16, 1)
      if (b.rnd() < 0.5) b.d(shades[Math.min(4, band + 1)], x + 7, y + 7, 4, 4)
      if (b.rnd() < 0.22) b.d(shades[0], x + 1, y + 1, 2, 2)
    })
  }
}

// From behind: a board nailed over every row of stones, and the paint of the front only round the edges.
function raw(figure, tones, missing = null) {
  return (b) => {
    const [ox, oy] = [4, 4]
    const at = (i, j) => stone(figure, i, j) && !(missing?.[0] === i && missing[1] === j)
    each(figure, (i, j) => at(i, j) && b.d(night, ox + i * 16 - 2, oy + j * 16 - 2, 20, 20))
    each(figure, (i, j) => {
      if (!at(i, j)) return
      const [x, y] = [ox + i * 16, oy + j * 16]
      for (const half of [0, 1]) {
        const tone = b.rnd() < 0.35 ? tones[2] : tones[1]
        b.d(tone, x, y + half * 8, 16, 7)
        b.d(tones[3], x, y + half * 8 + 7, 16, 1)
        b.d(tones[2], x + Math.floor(b.rnd() * 8), y + half * 8 + 3, 5, 1)
      }
      if (!at(i, j - 1)) b.d(gold[3], x, y - 1, 16, 1)
      if (!at(i - 1, j)) b.d(gold[4], x - 1, y, 1, 16)
      if (!at(i + 1, j)) b.d(gold[3], x + 16, y, 1, 16)
      if (!at(i, j + 1)) b.d(tones[3], x, y + 15, 16, 2)
      if (i % 2 === j % 2) for (const v of [3, 11]) b.d(tones[0], x + 3, y + v, 1, 1)
    })
  }
}

const letters = {
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
}

const small = [24, 34]

// What one letter looks like on its square, without a shadow round it.
function face(d, sign, turned) {
  d(turned ? boards[1] : '#5a3350', 0, 0, 16, 16)
  d(turned ? boards[2] : '#46273f', 0, 13, 16, 3)
  d(turned ? gold[4] : gold[3], 0, 0, 16, 1)
  letters[sign].forEach((row, j) =>
    [...row].forEach((one, i) => {
      if (one !== '#') return
      const [u, v] = [3 + (turned ? 4 - i : i) * 2, 2 + j * 2 - (j > 5 ? 1 : 0)]
      d(turned ? boards[2] : gold[6], u, v + 1, 2, 2)
      d(turned ? boards[0] : gold[1], u, v, 2, 2)
    }),
  )
}

/** The same as rows of colours, for whoever turns it round. */
export function blockOf(sign, turned) {
  const rows = Array.from({ length: 16 }, () => Array(16).fill(''))
  face(
    (tone, x, y, w, h) => {
      for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) if (rows[v]) rows[v][u] = tone
    },
    sign,
    turned,
  )
  return rows
}

/** One small letter, a block of one square. `struts` are what holds it to the planks from behind. */
export const letter = (sign, turned = false, struts = true) =>
  still(...small, (b) => {
    const [x, y] = [4, 2]
    b.d(night, x - 1, y - 1, 18, 18)
    face((tone, u, v, w, h) => b.d(tone, x + u, y + v, w, h), sign, turned)
    if (!struts) return
    b.line(night, x + 3, y + 17, x + 3, y + 31, 4)
    b.line(boards[turned ? 0 : 2], x + 4, y + 17, x + 4, y + 31, 2)
    if (turned) for (const v of [15, 29]) b.d(gold[1], x + 4, y + v, 1, 1)
  })

// Three of them are not nailed, and stand here as things: `parts/letters.js`.
const loose = [6, 7, 8]
const words = (text, col, turned) =>
  [...text].flatMap((sign, n) =>
    sign === ' ' || loose.includes(n)
      ? []
      : [
          {
            col: col + n + 0.5,
            row: 40,
            w: 24,
            h: 34,
            draw: letter(sign, turned),
          },
        ],
  )

const size = [120, 160]
const gilded = still(...size, front(zero, gold))
const nearFour = still(...size, front(four, dusk))
const back = still(...size, raw(zero, boards, [1, 4]))
const backFour = still(...size, raw(four, ['#6d3945', '#472a3c', '#35213a', '#24182f']))

// Two long struts lean from the deck against its back. The four beside it stands on poles.
const strut = still(160, 460, (b) => {
  for (const [x, y, X, Y] of [
    [24, 48, 97, 459],
    [136, 48, 63, 459],
  ]) {
    b.line('#1b1430', x - 1, y, X - 1, Y, 7)
    b.line(boards[2], x, y, X, Y, 5)
    b.line(boards[1], x, y, X, Y, 2)
  }
})
const stilts = still(120, 330, (b) => {
  for (const x of [28, 104]) {
    b.d('#1b1430', x - 3, 0, 8, 330)
    b.d(boards[2], x - 2, 0, 6, 330)
    b.d(boards[1], x - 2, 0, 2, 330)
  }
})
const turned = still(120, 330, (b) => {
  for (const x of [16, 92]) {
    b.d('#1b1430', x - 3, 0, 8, 330)
    b.d(boards[2], x - 2, 0, 6, 330)
    b.d(boards[1], x - 2, 0, 2, 330)
  }
})

// The nail for the folded paper.
const post = still(24, 104, (b) => {
  b.d('#1b1430', 9, 0, 6, 104)
  b.d(boards[2], 10, 1, 4, 103)
  b.d(boards[1], 10, 1, 1, 103)
  b.d(gold[3], 10, 0, 4, 1)
  b.d('#1b1430', 5, 11, 14, 5)
  b.d(boards[1], 6, 12, 12, 2)
})

// To the right the sky gives up its colours, square by square, until it is paper; to the left it is night.
const edges = { right: 15, left: 7 }
const dissolve = (tones, count, way) =>
  still(count * 16, 57 * 16, (b) => {
    for (let r = 1; r < 57; r++)
      for (let n = 0; n < count; n++) {
        const chance = b.rnd()
        const share = 1 - (n + 1) / (count + 1)
        const which = chance < share * share ? 0 : chance < share ? 1 : chance < share * 1.4 ? 2 : -1
        if (which >= 0) b.d(tones[which], (way > 0 ? n : count - 1 - n) * 16, r * 16, 16, 16)
      }
  })
const paling = dissolve(['#fffdf2', '#f4efdf70', '#e9e4d438'], edges.right, 1)
const darkening = dissolve(['#080b18', '#0b0f2288', '#0e153044'], edges.left, -1)

/**
 * Everything of it, from the farthest to the nearest: `col` is the middle and `row` the line it stands on,
 * in squares of the land.
 */
export const signPieces = { gilded, nearFour, strut, stilts }

export const nought = {
  behind: [
    { col: 170 + edges.right / 2, row: 57, draw: paling, w: edges.right * 16, h: 57 * 16 },
    { col: 186.5, row: 57, draw: turned, w: 120, h: 330 },
    { col: 186.5, row: 38.75, draw: backFour, w: 120, h: 160 },
    { col: 177.5, row: 57, draw: strut, w: 160, h: 460 },
    { col: 177.5, row: 38.75, draw: back, w: 120, h: 160 },
    ...words('LEVEL NOT FOUND', 0, true).map((one) => ({ ...one, col: 185 - one.col })),
  ],
  before: [
    { col: 30 - edges.left / 2, row: 57, draw: darkening, w: edges.left * 16, h: 57 * 16 },
    { col: 6, row: 40, draw: post, w: 24, h: 104 },
    { col: 13.5, row: 57, draw: stilts, w: 120, h: 330 },
    { col: 13.5, row: 38.75, draw: nearFour, w: 120, h: 160 },
    { col: 22.5, row: 57, draw: strut, w: 160, h: 460 },
    { col: 22.5, row: 38.75, draw: gilded, w: 120, h: 160 },
    ...words('LEVEL NOT FOUND', 15, false),
  ],
}

/** Paints what of it is in sight. */
export function paintNought(ctx, { ox, oy, W, H }) {
  for (const { col, row, draw, w, h } of [...nought.behind, ...nought.before]) {
    const [x, y] = [across(col), down(row)]
    if (x + w > ox && x - w < ox + W && y > oy && y - h < oy + H) draw(ctx, x, y)
  }
}
