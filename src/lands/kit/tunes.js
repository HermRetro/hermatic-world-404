import { speck } from './paint/raster.js'

// Every tune she can play, as plain data. Nothing here makes a sound: a tune is
// called out as 'tune:' and its name, and whoever plays sounds looks it up here.
// The language is that of the score: eighths at 82 bpm, and steps of the D major
// pentatonic scale, five to an octave, where 0 is the D above middle C.
const scale = [62, 64, 66, 69, 71]
export const eighth = 60 / 82 / 2

/** The midi key of a step of the scale. */
export const keyOf = (degree) => {
  const octave = Math.floor(degree / scale.length)
  return scale[degree - octave * scale.length] + 12 * octave
}

/**
 * `notes` maps an eighth to a step, `eighths` is how long the whole tune takes,
 * `voice` is one of the four voices of the score: flute, harp, reed or bell.
 * `color` and `mark` are its label.
 */
export const tunes = {
  evergreen: {
    voice: 'flute',
    eighths: 8,
    notes: { 0: 0, 1: 3, 3: 2, 4: 1, 6: 0 },
    color: '#6affb7',
    mark: ['...#...', '..###..', '...#...', '.#####.', '...#...', '#######', '...#...'],
  },
  tide: {
    voice: 'harp',
    eighths: 8,
    notes: { 0: 0, 1: 1, 2: 3, 3: 4, 4: 5, 6: 3 },
    color: '#61daff',
    mark: ['.......', '.##....', '#..#..#', '....##.', '.##....', '#..#..#', '....##.'],
  },
  ember: {
    voice: 'reed',
    eighths: 8,
    notes: { 0: 4, 2: 3, 3: 4, 4: 2, 6: 1 },
    color: '#ff9560',
    mark: ['...#...', '..##...', '..###..', '.##.##.', '##...##', '##...##', '.#####.'],
  },
  amethyst: {
    voice: 'bell',
    eighths: 8,
    notes: { 0: 5, 2: 7, 3: 6, 5: 8 },
    color: '#e8a2ff',
    mark: ['...#...', '..#.#..', '.#..##.', '#...###', '.#..##.', '..#.#..', '...#...'],
  },
  starlight: {
    voice: 'bell',
    eighths: 7,
    notes: { 0: 5, 1: 8, 2: 10 },
    color: '#ffeb83',
    mark: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  },
  // Not on any cartridge from the shop: somebody hummed these onto a tape.
  lullaby: {
    voice: 'harp',
    eighths: 8,
    notes: { 0: 2, 2: 1, 3: 0, 4: 2, 6: 0 },
    color: '#9fb6ff',
    mark: ['..###..', '.##....', '##.....', '##.....', '##....#', '.##..##', '..####.'],
  },
  homeward: {
    voice: 'flute',
    eighths: 8,
    notes: { 0: 0, 1: 0, 2: 3, 4: 4, 5: 3, 6: 5 },
    color: '#ffc6a0',
    mark: ['...#...', '..###..', '.#####.', '#######', '.##.##.', '.##.##.', '.##.##.'],
  },
  errand: {
    voice: 'reed',
    eighths: 6,
    notes: { 0: 3, 1: 2, 2: 3, 3: 5, 4: 3 },
    color: '#ffb0c4',
    mark: ['.......', '#######', '##...##', '#.#.#.#', '#..#..#', '#######', '.......'],
  },
  nightwatch: {
    voice: 'bell',
    eighths: 8,
    notes: { 0: -2, 3: -2, 4: 1, 6: -2 },
    color: '#c9d7e8',
    mark: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'],
  },
  // The barrel in the Clockwork plays one tune, and turned the other way the same one from its end.
  'clockwork/tune': {
    voice: 'bell',
    eighths: 8,
    notes: { 0: 0, 1: 2, 2: 3, 4: 5, 5: 4, 6: 7 },
    color: '#e0a35a',
    mark: ['....###', '....#.#', '..#.###', '..#....', '#.#....', '#.#....', '#......'],
  },
  'clockwork/tune-back': {
    voice: 'bell',
    eighths: 8,
    notes: { 0: 7, 2: 4, 3: 5, 4: 3, 6: 2, 7: 0 },
    color: '#c9a0dc',
    mark: ['###....', '#.#....', '###.#..', '....#..', '....#.#', '....#.#', '......#'],
  },
}

/** The five cartridges of the old trails, in the order the atlas numbers them. */
export const cartridges = ['evergreen', 'tide', 'ember', 'amethyst', 'starlight']

/** The tune in something that was called out, or undefined for a bell or a frog. */
export const tuneOf = (call) => (call.startsWith('tune:') ? tunes[call.slice(5)] : undefined)

/** What to listen for: a tune by its short name, or any other sound as it is called. */
export const callOf = (name) => (Object.hasOwn(tunes, name) ? 'tune:' + name : name)

const read = new Map()
/** The notes of a call in seconds: `[{ at, long, degree, key }]`. Other sounds are one short note. */
export function notesOf(call) {
  if (read.has(call)) return read.get(call)
  const tune = tuneOf(call)
  const starts = tune ? Object.keys(tune.notes).map(Number) : [0]
  const notes = starts.map((at, i) => {
    const degree = tune ? tune.notes[at] : 2
    const next = starts[i + 1] ?? tune?.eighths ?? 2
    return { at: at * eighth, long: (next - at) * eighth, degree, key: keyOf(degree) }
  })
  read.set(call, notes)
  return notes
}

/** How many seconds a call takes. */
export const lengthOf = (call) => (tuneOf(call)?.eighths ?? 2) * eighth

/** The colour on the label. Whatever she recorded herself has a plain one. */
export const colorOf = (call) => tuneOf(call)?.color ?? '#fff3bb'

const marks = new Map()
/** Seven rows of seven for a label. Every sound that is not a tune has a pattern of its own. */
export function markOf(call) {
  const tune = tuneOf(call)
  if (tune) return tune.mark
  if (marks.has(call)) return marks.get(call)
  let salt = 0
  for (const char of call) salt = (salt * 31 + char.charCodeAt(0)) % 9973
  const rows = Array.from({ length: 7 }, (_, y) => {
    const half = [0, 1, 2, 3].map((x) => (speck(x, y, salt) < 0.3 + 0.11 * x ? '#' : '.'))
    return [...half, half[2], half[1], half[0]].join('')
  })
  // Nothing at all can be recorded too.
  marks.set(call, call === 'silence' ? rows.map(() => '.......') : rows)
  return marks.get(call)
}
