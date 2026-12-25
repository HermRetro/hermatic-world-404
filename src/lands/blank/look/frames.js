// How the eighteen windows are made and where they hang. Like every shutter these have a little sign cut into
// them, so that a thread of light comes out. It is the sign of the land the window looks into. Whether one is
// open, and what is seen through it, stands in `parts/windows/`.
import { opposite, pane, sheet, windows } from './places.js'

const [wide, tall] = [pane.wide * 16, pane.tall * 16]

// `build` is how the shutters are made, `head` how the frame ends above, `cut` the sign.
const made = {
  deadair: {
    build: 'boards',
    head: 'aerial',
    cut: ['#.....#', '.#...#.', '..#.#..', '#######', '#.....#', '#.....#', '#######'],
  },
  thumbnail: {
    build: 'panels',
    head: 'flat',
    cut: ['##.##.#', '##.##.#', '.......', '##.##.#', '##.##.#', '.......', '##.##.#'],
  },
  samehill: {
    build: 'slats',
    head: 'gable',
    cut: ['.......', '...#...', '..###..', '..###..', '.#####.', '#######', '.......'],
  },
  canopy: {
    build: 'boards',
    head: 'round',
    cut: ['....##.', '..####.', '.#####.', '.####..', '.###...', '#......', '#......'],
  },
  sleeper: {
    build: 'panels',
    head: 'round',
    cut: ['#######', '#..#..#', '#..#..#', '#######', '#######', '.#...#.', '.......'],
  },
  unfinished: {
    build: 'boards',
    head: 'flat',
    cut: ['##.#.##', '#.....#', '.......', '#.....#', '.......', '#.....#', '##.#.##'],
  },
  harbour: {
    build: 'slats',
    head: 'flat',
    cut: ['..###..', '..#.#..', '...#...', '.#####.', '#..#..#', '##.#.##', '..###..'],
  },
  marsh: {
    build: 'boards',
    head: 'gable',
    cut: ['.#...#.', '.#.#.#.', '.#.#.#.', '...#...', '.#.#.#.', '.#.#.#.', '.#.#.#.'],
  },
  burrows: {
    build: 'panels',
    head: 'round',
    cut: ['..###..', '.#####.', '#######', '##...##', '#.....#', '#.....#', '#.....#'],
  },
  waterworks: {
    build: 'slats',
    head: 'flat',
    cut: ['...#...', '...#...', '..###..', '.#####.', '.#####.', '.#####.', '..###..'],
  },
  undercroft: {
    build: 'boards',
    head: 'round',
    cut: ['..###..', '.##.##.', '..###..', '...#...', '...##..', '...#...', '...##..'],
  },
  mines: {
    build: 'slats',
    head: 'gable',
    cut: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
  },
  clockwork: {
    build: 'panels',
    head: 'flat',
    cut: ['.#.#.#.', '#######', '.##.##.', '##...##', '.##.##.', '#######', '.#.#.#.'],
  },
  edge: {
    build: 'boards',
    head: 'gable',
    cut: ['......#', '......#', '....###', '....#..', '..###..', '..#....', '###....'],
  },
  overflow: {
    build: 'panels',
    head: 'round',
    cut: ['...#...', '...#...', '...#...', '#######', '.#####.', '..###..', '...#...'],
  },
  underside: {
    build: 'slats',
    head: 'round',
    cut: ['..####.', '.##....', '##.....', '##.....', '##.....', '.##....', '..####.'],
  },
  seam: {
    build: 'boards',
    head: 'flat',
    cut: ['.......', '##...#.', '######.', '.#####.', '######.', '##...#.', '.......'],
  },
  still: {
    build: 'panels',
    head: 'gable',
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
