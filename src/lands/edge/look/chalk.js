import { drift, speck, tint } from '../../kit/paint/raster.js'
import { masonry, timber } from '../../kit/paint/matter.js'

// Chalk, lit from the west by a sun that is already down. Its light sits on the edges and goes out towards the
// middle, so that a cliff reads as one great soft body and not as a pattern.
const inks = (...all) => all.map((one) => tint(one))
const mod = (a, b) => ((a % b) + b) % b

// The rows of flint lie 58 pixels apart and rise and fall a little, as the sea floor did. Every few steps the
// ground has slipped along a slanting crack, and there the rows do not meet any more: it has moved before.
const bed = 58
const slip = 344
const cracked = (x, y) => x + y * 0.42 + 13 * Math.sin(y * 0.021) + 5 * Math.sin(y * 0.083)

// One of the needles has been folded, several times and neatly, before it was put there.
const fold = { left: (605 + 128) * 16, right: (605 + 146) * 16, top: (60 - 74) * 16 }
const folded = (x, y) =>
  x > fold.left && x < fold.right && y > fold.top ? y + 1.3 * Math.abs(mod(x - y * 0.12, 72) - 36) : y

/** How high a place lies in the old order of things: the same number is the same summer. */
function layer(x, y) {
  const part = Math.floor(cracked(x, y) / slip)
  return folded(x, y) + 7 * Math.sin(x * 0.013) + 3 * Math.sin(x * 0.041) + 46 * speck(part, 1, 60)
}

/**
 * - `body` from the lit rim inwards, `depths` where each of them ends
 * - `beds` the tones of the layers further in, three of them, and `core` the same in the middle of a great rock
 * - `top` the tones of the floor line, from above
 * - `flint` the dark nodules, which lie in rows as they do in real chalk
 */
function chalk({ body, depths, beds, core, crack, top, flint, line, deep }) {
  const tones = inks(...body)
  const inner = [inks(...beds), inks(...core)]
  const split = tint(crack)
  const cap = inks(...top)
  const [stone, shine] = inks(...flint)
  const rim = tint(line)
  const last = tones.length - 1

  function nodule(x, high) {
    const row = Math.floor(high / bed)
    const v = high - row * bed - 30
    if (v < -4 || v > 5) return 0
    const cell = Math.floor((x + row * 17) / 23)
    const u = x + row * 17 - cell * 23
    const chance = speck(cell, row, 51)
    if (chance > 0.52) return 0
    const [middle, wide, high2] = [6 + 11 * speck(cell, row, 52), 3 + 7 * chance, 1.6 + 4 * chance]
    const far = ((u - middle) / wide) ** 2 + (v / high2) ** 2
    if (far > 1) return 0
    return v < -high2 * 0.3 && u < middle ? 2 : 1
  }

  return {
    soft: true,
    mingles: true,
    deep,
    stones: null,
    tone(x, y, up, down, across) {
      if (up < 5) return cap[Math.min(cap.length - 1, Math.floor(up + speck(x, 3, 8) * 1.4))]
      const edge = Math.min(up + 3, down * 1.4 + 1, across)
      if (edge < 1) return rim
      const high = edge > 5 ? layer(x, y) : 0
      const found = high ? nodule(x, high) : 0
      if (found) return found === 2 ? shine : stone
      // Strokes down, and slow clouds, move the border between two tones about.
      const stroke = (speck(x, Math.floor((y + speck(x, 1, 4) * 40) / 11), 6) - 0.5) * 5
      const cloud = (drift(x * 0.02, y * 0.031, 12) - 0.5) * 26 * Math.min(1, edge / 16)
      const n = depths.findIndex((one) => edge + stroke + cloud < one)
      if (n >= 0 && n < last) return tones[n]
      if (edge > 12 && mod(cracked(x, y), slip) < 1.2 && drift(x * 0.05, y * 0.05, 14) > 0.4)
        return split
      // Thick layers and thin ones, their borders frayed by the strokes of the chisel.
      const lies = high + (speck(x >> 1, y >> 1, 9) - 0.5) * 3
      const row = Math.floor(lies / bed)
      const part = lies - row * bed < 17 ? 0 : lies - row * bed < 41 ? 1 : 2
      return inner[edge + cloud * 0.7 > 45 ? 1 : 0][Math.floor(3 * speck(row, part, 15))]
    },
  }
}

// Where the chalk of the last step tears off, in pixels of the world. Further down it comes later.
export const torn = (y) => 9680 + 231 * 16 + 14 + Math.max(0, (y + 1180) / 16 - 53) * 5.6

/** Whether the ground here is paper already. */
export const onPaper = (x, y) => x > torn(y)

/** Paper that somebody has ruled in blue, and on it meadow in pencil. The `rock` before it runs out over it. */
function paper(rock) {
  const lip = inks('#a998ab', '#cfbcc2', '#ead9d3', '#7c7290')
  const sheet = inks('#fff6ea', '#f8e8dc')
  const [rule, red, edge, pencil] = inks('#9fb4e0', '#d99aa4', '#7c7290', '#a998ab')
  return {
    soft: true,
    deep: '#f8e8dc',
    stones: null,
    tone(x, y, up, down, across) {
      const past =
        x - torn(y) - 7 * Math.sin(y * 0.06) - 5 * Math.sin(y * 0.21) - 4 * speck(3, y >> 1, 5)
      if (past < 2 && past > -14 && up > 2) return lip[past > 0 ? 3 : past > -3 ? 2 : past > -8 ? 1 : 0]
      if (past < 2) return rock.tone(x, y, up, down, across)
      if (Math.min(up, down, across) < 1) return edge
      if (up < 3 && speck(x, 2, 3) < 0.6) return pencil
      if (mod(y, 16) === 3) return rule
      if (mod(x, 640) === 330) return red
      return drift(x * 0.03, y * 0.03, 4) > 0.58 ? sheet[1] : sheet[0]
    },
  }
}

const meadow = ['#ffcc87', '#e6b7a4', '#cfbcc2', '#a998ab', '#a998ab']
const bare = ['#fff3e2', '#ead9d3', '#cfbcc2', '#a998ab', '#8f8399']

// Outside: cliffs, needles and the island.
const cliff = chalk({
  body: ['#fff3e2', '#ead9d3', '#cfbcc2', '#a998ab', '#94879d'],
  depths: [3, 9, 17, 27],
  beds: ['#94879d', '#9b8ea3', '#8c7f97'],
  core: ['#83768f', '#8a7d95', '#7b6f8a'],
  crack: '#6a6085',
  top: meadow,
  flint: ['#524d6d', '#7c7290'],
  line: '#5c5273',
  deep: '#83768f',
})

export const materials = {
  1: cliff,
  // What is left of the paving.
  2: masonry({
    face: '#cfbcc2',
    light: '#ead9d3',
    rim: '#fff3e2',
    mortar: '#7c7290',
    worn: '#a998ab',
    cap: ['#fff3e2', '#ead0b4'],
    deep: '#a998ab',
    course: 12,
    brick: 32,
  }),
  3: timber({
    face: '#a67a78',
    light: '#c9a08f',
    rim: '#ead0b4',
    gap: '#524d6d',
    dark: '#7c5a68',
    nail: '#ead0b4',
    deep: '#7c5a68',
  }),
  // Inside: the same chalk, where the evening does not reach.
  4: chalk({
    body: ['#cfbcc2', '#a998ab', '#94879d'],
    depths: [2, 9],
    beds: ['#8c7f97', '#94879d', '#83768f'],
    core: ['#7b6f8a', '#83768f', '#736883'],
    crack: '#5c5273',
    top: bare,
    flint: ['#41395a', '#5c5273'],
    line: '#41395a',
    deep: '#7b6f8a',
  }),
  5: paper(cliff),
}
