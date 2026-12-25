// The one rule of this land: small things get lost unless light is on them. It is cut into blocks of two by
// two squares. A block with light on it is exactly as drawn; without light the whole of it is one thing.

/** The land's upper left corner, the side of a block, and how many blocks there are. */
export const corner = [-9680, -1916]
export const block = 32
export const across = 120
export const down = 40

const rock = new Set('#&@=%+[]/\\')
const cols = across * 2
const rows = down * 2

/** Lamps reach a little farther than their radius says. */
export const reach = 1.125

/** Which block a place in the world lies in, with the lines moved `shift` squares to the right. */
export const blockAt = (x, y, shift = 0) => [
  Math.floor((x - corner[0] - shift * 16) / block),
  Math.floor((y - corner[1]) / block),
]

/**
 * What becomes of a map in the dark, computed and never written by hand. Three or four squares of rock make a
 * block of rock, one or none make air. Two of them ask the six by six squares round the block: half and half
 * becomes what is round about. Boards and ropes are too thin to count.
 */
export function coarseMap(map, shift = 0) {
  const at = (col, row) =>
    map[Math.max(0, Math.min(rows - 1, row))][Math.max(0, Math.min(cols - 1, col))]
  const solid = (col, row) => (rock.has(at(col, row)) ? 1 : 0)
  const count = (col, row, from, to) => {
    let sum = 0
    for (let r = from; r < to; r++) for (let c = from; c < to; c++) sum += solid(col + c, row + r)
    return sum
  }
  const lines = Array.from({ length: rows }, () => Array(cols))
  for (let row = 0; row < rows; row += 2)
    for (let col = shift ? shift - 2 : 0; col < cols; col += 2) {
      const own = count(col, row, 0, 2)
      const full = own === 2 ? count(col, row, -2, 4) >= 18 : own > 2
      const sign = most(col, row, at, full)
      for (const [c, r] of around) if (col + c >= 0 && col + c < cols) lines[row + r][col + c] = sign
    }
  return lines.map((line) => line.join(''))
}
const around = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
]

// The commonest matter of the block; where it has none of that kind, the nearest beside it.
function most(col, row, at, full) {
  const tally = new Map()
  const add = (sign, weight) => {
    const one = plain[sign] ?? sign
    if (rock.has(one) === full) tally.set(one, (tally.get(one) ?? 0) + weight)
  }
  for (const [c, r] of around) add(at(col + c, row + r), 10)
  if (!tally.size) for (let r = -2; r < 4; r++) for (let c = -2; c < 4; c++) add(at(col + c, row + r), 1)
  if (!tally.size) return full ? '&' : '.'
  return [...tally].sort((a, b) => b[1] - a[1])[0][0]
}
// Slopes are poured glass; ropes, boards and thorns belong to whatever is behind them.
const plain = { '[': '=', ']': '=', '|': '.', '!': ':', '-': '.', _: ':', $: '.', '^': '.' }
