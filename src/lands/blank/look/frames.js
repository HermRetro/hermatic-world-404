// The eighteen windows as long as nobody has opened them. In front each is no more than a paler place in the
// paper. Behind it is a wooden frame with its shutters closed, and like every shutter these have a little
// sign cut into them, so that a thread of light comes out. It is the sign of the land the window looks into.
import { opposite, pane, sheet, windows } from './places.js'

const [wide, tall] = [pane.wide * 16, pane.tall * 16]
const wood = ['#7d5269', '#523058', '#371f42', '#22152d']
const night = '#05070f'
const glow = ['#fff3bb', '#ffcc87', '#c57351']

// `build` is how the shutters are made, `top` how the frame ends above, `cut` the sign.
const made = {
  deadair: {
    build: 'boards',
    top: 'aerial',
    cut: ['#.....#', '.#...#.', '..#.#..', '#######', '#.....#', '#.....#', '#######'],
  },
  thumbnail: {
    build: 'panels',
    top: 'flat',
    cut: ['##.##.#', '##.##.#', '.......', '##.##.#', '##.##.#', '.......', '##.##.#'],
  },
  samehill: {
    build: 'slats',
    top: 'gable',
    cut: ['.......', '...#...', '..###..', '..###..', '.#####.', '#######', '.......'],
  },
  canopy: {
    build: 'boards',
    top: 'round',
    cut: ['....##.', '..####.', '.#####.', '.####..', '.###...', '#......', '#......'],
  },
  sleeper: {
    build: 'panels',
    top: 'round',
    cut: ['#######', '#..#..#', '#..#..#', '#######', '#######', '.#...#.', '.......'],
  },
  unfinished: {
    build: 'boards',
    top: 'flat',
    cut: ['##.#.##', '#.....#', '.......', '#.....#', '.......', '#.....#', '##.#.##'],
  },
  harbour: {
    build: 'slats',
    top: 'flat',
    cut: ['..###..', '..#.#..', '...#...', '.#####.', '#..#..#', '##.#.##', '..###..'],
  },
  marsh: {
    build: 'boards',
    top: 'gable',
    cut: ['.#...#.', '.#.#.#.', '.#.#.#.', '...#...', '.#.#.#.', '.#.#.#.', '.#.#.#.'],
  },
  burrows: {
    build: 'panels',
    top: 'round',
    cut: ['..###..', '.#####.', '#######', '##...##', '#.....#', '#.....#', '#.....#'],
  },
  waterworks: {
    build: 'slats',
    top: 'flat',
    cut: ['...#...', '...#...', '..###..', '.#####.', '.#####.', '.#####.', '..###..'],
  },
  undercroft: {
    build: 'boards',
    top: 'round',
    cut: ['..###..', '.##.##.', '..###..', '...#...', '...##..', '...#...', '...##..'],
  },
  mines: {
    build: 'slats',
    top: 'gable',
    cut: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  },
  clockwork: {
    build: 'panels',
    top: 'flat',
    cut: ['.#.#.#.', '#######', '.##.##.', '##...##', '.##.##.', '#######', '.#.#.#.'],
  },
  edge: {
    build: 'boards',
    top: 'gable',
    cut: ['......#', '......#', '....###', '....#..', '..###..', '..#....', '###....'],
  },
  overflow: {
    build: 'panels',
    top: 'round',
    cut: ['...#...', '...#...', '...#...', '#######', '.#####.', '..###..', '...#...'],
  },
  underside: {
    build: 'slats',
    top: 'round',
    cut: ['..####.', '.##....', '##.....', '##.....', '##.....', '.##....', '..####.'],
  },
  seam: {
    build: 'boards',
    top: 'flat',
    cut: ['.......', '##...#.', '######.', '.#####.', '######.', '##...#.', '.......'],
  },
  still: {
    build: 'panels',
    top: 'gable',
    cut: ['#######', '.#####.', '..###..', '...#...', '..#.#..', '.#...#.', '#######'],
  },
}

/** Every window with its frame, by its name. `front` and `back` are the columns of its left end. */
export const frames = Object.entries(windows).map(([name, [col, row]]) => ({
  name,
  row,
  front: col,
  back: opposite(col) - pane.wide + 1,
  ...made[name],
}))
const keyed = (side) => new Map(frames.map((one) => [one[side] + ' ' + one.row, one]))
const [inFront, behind] = [keyed('front'), keyed('back')]

function sign(b, tone, cut, x, y, size, turned = false) {
  cut.forEach((line, v) =>
    [...line].forEach((one, u) => {
      if (one === '#') b.d(tone, x + (turned ? 6 - u : u) * size, y + v * size, size, size)
    }),
  )
}

// What the frame ends in above, `n` rows of pixels over it.
const heads = {
  flat(b, x, y) {
    b.d(wood[3], x - 7, y - 7, wide + 14, 5)
    b.d(wood[1], x - 6, y - 6, wide + 12, 3)
    b.d(wood[0], x - 6, y - 6, wide + 12, 1)
  },
  gable(b, x, y) {
    for (let n = 0; n < 14; n++) {
      const half = 43 - n * 3
      b.d(wood[3], x + wide / 2 - half - 1, y - 4 - n, 2 * half + 2, 1)
      b.d(n < 2 ? wood[2] : wood[1], x + wide / 2 - half + 2, y - 4 - n, 2 * half - 4, 1)
      for (const side of [-1, 1])
        b.d(wood[0], x + wide / 2 + side * half - (side > 0 ? 3 : 0), y - 4 - n, 3, 1)
    }
  },
  round(b, x, y) {
    for (let n = 0; n < 12; n++) {
      const half = Math.round(43 * Math.sqrt(1 - (n / 12.5) ** 2))
      b.d(wood[3], x + wide / 2 - half - 1, y - 4 - n, 2 * half + 2, 1)
      b.d(wood[1], x + wide / 2 - half + 1, y - 4 - n, 2 * half - 2, 1)
      b.d(wood[0], x + wide / 2 - half + 1, y - 4 - n, 3, 1)
      b.d(wood[0], x + wide / 2 + half - 4, y - 4 - n, 3, 1)
    }
    b.d(wood[0], x + 30, y - 15, 20, 1)
  },
  // Somebody has put up a wire to hear better.
  aerial(b, x, y) {
    heads.flat(b, x, y)
    b.d('#8f8c94', x + 40, y - 26, 1, 20)
    b.line('#8f8c94', x + 30, y - 30, x + 40, y - 20)
    b.line('#8f8c94', x + 50, y - 30, x + 40, y - 20)
  },
}

const shutters = {
  slats(b, x, y, w, h) {
    for (let v = 4; v < h - 3; v += 4) {
      b.d(wood[2], x + 3, y + v, w - 6, 2)
      b.d(wood[0], x + 3, y + v + 2, w - 6, 1)
    }
  },
  boards(b, x, y, w, h, half) {
    for (let u = 7; u < w - 2; u += 8) b.d(wood[2], x + u, y + 1, 1, h - 2)
    for (const v of [5, h - 8]) {
      b.d(wood[2], x + 1, y + v + 3, w - 2, 1)
      b.d(wood[0], x + 1, y + v, w - 2, 1)
    }
    b.line(wood[2], x + (half ? w - 4 : 3), y + h - 9, x + (half ? 3 : w - 4), y + 9, 2)
  },
  panels(b, x, y, w, h) {
    for (const [v, high] of [
      [4, 24],
      [31, h - 35],
    ]) {
      b.d(wood[2], x + 4, y + v, w - 8, high)
      b.d(wood[1], x + 5, y + v + 1, w - 9, high - 1)
      b.d(wood[0], x + 5, y + v + high - 1, w - 9, 1)
    }
  },
}

function closed(b, { build, top, cut }, x, y) {
  heads[top](b, x, y)
  b.d(wood[3], x - 4, y - 4, wide + 8, tall + 8)
  b.d(wood[1], x - 3, y - 3, wide + 6, tall + 6)
  b.d(wood[0], x - 3, y - 3, wide + 6, 1)
  b.d(wood[0], x - 3, y - 3, 1, tall + 6)
  b.d(night, x, y, wide, tall)
  // Light comes through the gap in the middle, and along the sill.
  b.d(glow[2], x + wide / 2 - 1, y + 1, 2, tall - 2)
  b.d(glow[1], x + wide / 2 - 1, y + 10, 2, tall - 18)
  for (const half of [0, 1]) {
    const w = wide / 2 - 2
    const u = x + (half ? wide / 2 + 1 : 1)
    b.d(wood[1], u, y + 1, w, tall - 2)
    shutters[build](b, u, y + 1, w, tall - 2, half)
    b.d(wood[0], u, y + 1, w, 1)
    // The sign, on a plain square of the board.
    const s = u + Math.floor((w - 14) / 2)
    b.d(wood[2], s - 2, y + 8, 18, 18)
    b.d(wood[1], s - 1, y + 9, 16, 16)
    sign(b, glow[1], cut, s, y + 10, 2, half > 0)
    b.d(glow[2], u + (half ? 1 : w - 3), y + 30, 2, 5)
  }
  // The sill, and what falls on it.
  b.d(wood[3], x - 8, y + tall + 2, wide + 16, 6)
  b.d(wood[1], x - 7, y + tall + 3, wide + 14, 4)
  b.d(wood[0], x - 7, y + tall + 3, wide + 14, 1)
  b.d(glow[2], x + wide / 2 - 9, y + tall + 3, 18, 1)
}

/** Paints the window that begins in this square, if one does. */
export function window(b, s, c, r) {
  const x = s.x - 8
  const shown = inFront.get(c + ' ' + r)
  if (shown) {
    b.d('#f0ead8', x, s.y, wide, tall)
    b.d('#f8f3e4', x + 2, s.y + 2, wide - 4, tall - 4)
    b.d('#f0ead8', x + wide / 2 - 1, s.y + 2, 2, tall - 4)
    for (const half of [0, 1]) sign(b, '#fffdf2', shown.cut, x + 13 + half * 40, s.y + 10, 2, !half)
  }
  const back = behind.get(c + ' ' + r)
  if (back) closed(b, back, x, s.y)
}

// How far a pixel of the black side is from the nearest window, for the light that lies round it.
const near = new Map()
const spread = 2
for (const { back, row } of frames)
  for (let c = back - spread; c < back + pane.wide + spread; c++)
    for (let r = row - spread; r < row + pane.tall + spread; r++)
      near.set((c - sheet.left) * 100 + r, [back, row])

/** Pixels from here to the nearest window behind, 60 if there is none about. Counts in pixels of the land. */
export function fromWindow(u, v) {
  const at = near.get((Math.floor(u / 16) - sheet.left) * 100 + Math.floor(v / 16))
  if (!at) return 60
  const [x, y] = [at[0] * 16, at[1] * 16]
  return Math.hypot(Math.max(x - u, 0, u - x - wide), Math.max(y - v, 0, v - y - tall))
}
