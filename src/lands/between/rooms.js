import { look } from './look.js'

// Every room is nothing but one hollow, `x, y` its upper left corner in the world. Around it lies a rim of rock one
// square thick, and beyond that whatever was there before.
const at = { x: -1712, y: 244 }
const room = { cols: 40, rows: 20 }
const square = 16

function hollow({ x, y, map, tall = 1, soil, ...more }) {
  const lines = map
    .trim()
    .split('\n')
    .map((line) => line.trim())
  const rim = '#'.repeat(lines[0].length + 2)
  const cut = [rim, ...lines.map((line) => '#' + line + '#'), rim]
  const col = (x - at.x) / square - 1
  const row = (y - at.y) / square - 1
  const [i, j] = [Math.floor(col / room.cols), Math.floor(row / room.rows)]
  const [left, top] = [col - i * room.cols, row - j * room.rows]
  const rows = Array.from({ length: room.rows * tall }, (_, r) =>
    (cut[r - top] ?? '').padStart(left + (cut[r - top] ? rim.length : 0), '*').padEnd(room.cols, '*'),
  )
  return { at: [i, j], map: rows.join('\n'), materials: look.soils[soil], ...more }
}

/** Two hollows in the same room: whatever is not cut out by the second stays as the first has it. */
const both = (one, other) => ({
  ...one,
  map: one.map.replace(/\S/g, (tile, i) => (other.map[i] === '*' ? tile : other.map[i])),
})

const four = (cols) => Array(4).fill('.'.repeat(cols)).join('\n')
const five = (cols) => Array(5).fill('.'.repeat(cols)).join('\n')
const three = (cols) => Array(3).fill('.'.repeat(cols)).join('\n')

/** The columns of the hole that is only there when the mole has come so far. */
export const dug = { left: -832, right: -720 }

export const rooms = [
  // The larder beside the earth bucket, and the room inside the sequoia's root.
  both(
    hollow({ x: -1472, y: 276, map: four(6), soil: 'red', back: 'red' }),
    hollow({ x: -1696, y: 292, map: five(7), soil: 'red', back: 'red' }),
  ),
  hollow({
    x: -816,
    y: 324,
    map: three(5),
    soil: 'red',
    back: 'red',
    pages: { before: [{ at: [15, 4], map: Array(5).fill('*'.repeat(7)).join('\n') }] },
  }),
  hollow({ x: 1392, y: 452, map: four(5), soil: 'teal', back: 'teal' }),
  hollow({ x: 1616, y: 420, map: four(6), soil: 'teal', back: 'tiles' }),
  hollow({ x: 3600, y: 372, map: four(5), soil: 'teal', back: 'teal' }),
  hollow({ x: 4352, y: 436, map: four(5), soil: 'teal', back: 'salt' }),
  hollow({ x: 4704, y: 580, map: four(6), soil: 'violet', back: 'violet' }),
  hollow({ x: 5584, y: 532, map: four(5), soil: 'violet', back: 'violet', tall: 2 }),
]
