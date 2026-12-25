import { drift, speck, tint } from '../../kit/paint/raster.js'
import { masonry, timber } from '../../kit/paint/matter.js'

// Chalk, lit from the west by a sun that is already down. Its light sits on the edges and goes out towards the
// middle, so that a cliff reads as one great soft body and not as a pattern.
const inks = (...all) => all.map((one) => tint(one))
const mod = (a, b) => ((a % b) + b) % b

/**
 * - `body` from the lit rim inwards, `depths` where each of them ends
 * - `top` the tones of the floor line, from above
 * - `flint` the dark nodules, which lie in rows as they do in real chalk
 */
function chalk({ body, depths, top, flint, line, stones, deep }) {
  const tones = inks(...body)
  const cap = inks(...top)
  const [stone, shine] = inks(...flint)
  const rim = tint(line)
  const last = tones.length - 1

  function nodule(x, y) {
    // The rows lie 58 pixels apart and rise and fall a little, as the sea floor did.
    const high = y + 7 * Math.sin(x * 0.013) + 3 * Math.sin(x * 0.041)
    const row = Math.floor(high / 58)
    const v = high - row * 58 - 30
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
    round: true,
    deep,
    stones,
    tone(x, y, up, down, across, near) {
      if (up < 5) return cap[Math.min(cap.length - 1, Math.floor(up + speck(x, 3, 8) * 1.4))]
      if (Math.min(down, across) < 1) return rim
      // Round every corner, so that a ledge leaves no line across the cliff.
      const edge = near + 1
      const found = edge > 5 ? nodule(x, y) : 0
      if (found) return found === 2 ? shine : stone
      // Strokes down, and slow clouds, move the border between two tones about.
      const stroke = (speck(x, Math.floor((y + speck(x, 1, 4) * 40) / 11), 6) - 0.5) * 5
      const cloud = (drift(x * 0.02, y * 0.031, 12) - 0.5) * 26 * Math.min(1, edge / 16)
      const n = depths.findIndex((one) => edge + stroke + cloud < one)
      return tones[n < 0 ? last : n]
    },
  }
}

// Where the chalk of the last step tears off, in pixels of the world. Further down it comes later.
const torn = (y) => 9680 + 231 * 16 + 14 + Math.max(0, (y + 1180) / 16 - 53) * 5.6

/** Paper that somebody has ruled in blue, and on it meadow in pencil. The rock before it runs out over it. */
function paper() {
  const rock = inks('#94879d', '#a998ab', '#cfbcc2', '#ead9d3', '#7c7290')
  const sheet = inks('#fff6ea', '#f8e8dc')
  const [rule, red, edge, pencil] = inks('#9fb4e0', '#d99aa4', '#7c7290', '#a998ab')
  return {
    soft: true,
    deep: '#f8e8dc',
    stones: null,
    tone(x, y, up, down, across) {
      const past =
        x - torn(y) - 7 * Math.sin(y * 0.06) - 5 * Math.sin(y * 0.21) - 4 * speck(3, y >> 1, 5)
      if (past < 2 && up > 2)
        return rock[past > 0 ? 4 : past > -3 ? 3 : past > -9 ? 2 : past > -26 ? 1 : 0]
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

export const materials = {
  // Outside: cliffs, needles and the island.
  1: chalk({
    body: ['#fff3e2', '#ead9d3', '#cfbcc2', '#a998ab', '#94879d'],
    depths: [3, 9, 17, 27],
    top: meadow,
    flint: ['#524d6d', '#7c7290'],
    line: '#5c5273',
    stones: ['#41395a', '#524d6d', '#6a6180', '#7c7290'],
    deep: '#94879d',
  }),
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
  // Inside: the same chalk three tones down, where the evening does not reach.
  4: chalk({
    body: ['#cfbcc2', '#a998ab', '#94879d'],
    depths: [2, 9],
    top: bare,
    flint: ['#41395a', '#5c5273'],
    line: '#41395a',
    stones: ['#352f4e', '#41395a', '#524d6d', '#5c5273'],
    deep: '#94879d',
  }),
  5: paper(),
}
