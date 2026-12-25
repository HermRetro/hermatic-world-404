import { earth } from '../../kit/paint/matter.js'
import { speck, tint } from '../../kit/paint/raster.js'
import { sill, size } from '../../kit/tiles.js'
import { letters } from './letters.js'

// Lines of a page nobody can read any more, as layers of rock. A line is two squares high with one
// square of darker stone below it, and the first line begins with the cliff's own top.
const first = 196
const lines = 3
const scale = 4
export const long = 320

// Words of letters that mean nothing, a line of them for each of five lines.
const signs = [...'aceimnorsuvwxzhklt']
function wordsOf(salt) {
  const strip = Array.from({ length: 7 }, () => new Uint8Array(long))
  let n = 0
  let x = 0
  while (x < long - 8) {
    let left = 2 + Math.floor(speck(n++, salt, 61) * 7)
    while (left-- && x < long - 8) {
      const rows = letters.get(signs[Math.floor(speck(n++, salt, 62) * signs.length)])
      for (const [j, row] of rows.entries())
        for (let i = 0; i < row.length; i++) if (row[i] === '#') strip[j][x + i] = 1
      x += rows[0].length + 1
    }
    x += 3
  }
  return strip
}
export const text = [1, 2, 3, 4, 5].map(wordsOf)
const mod = (a, b) => ((a % b) + b) % b

/** Rock whose layers are lines of text, bright near the open and sinking into the dark behind it. */
export function written({ deep }) {
  const stone = earth({
    floor: ['#e4f0f5', '#a9bfd6', '#6f86ad', '#4a5d8c'],
    floorDepths: [2, 5, 8, 11],
    roof: ['#3d4f7c', '#28345f'],
    roofDepths: [2, 6],
    side: ['#8ea4c6', '#4a5d8c'],
    sideDepths: [2, 5],
    deep,
    joint: '#6f86ad',
    every: 24,
    stones: null,
  })
  const inks = ['#a9bfd6', '#8298bd', '#5a6f9b', '#3d4f7c'].map((one) => tint(one))
  const beds = ['#34447a', '#2c3a6a', '#24305a', '#1c2549'].map((one) => tint(one))
  const gaps = ['#1f2a50', '#1a2347', '#171f40', '#151c3c'].map((one) => tint(one))
  return {
    ...stone,
    tone(x, y, up, down, across) {
      const inside = Math.min(up, down, across)
      if (up < 9 || across < 4 || down < 4) return stone.tone(x, y, up, down, across)
      // Letter by letter it sinks into the dark, not along a line.
      const far = inside + speck(Math.floor(x / 20), Math.floor(y / 48), 63) * 16
      const depth = far < 28 ? 0 : far < 42 ? 1 : far < 56 ? 2 : 3
      const row = Math.floor((y - sill) / size) - first
      const line = Math.floor(row / lines)
      const v = y - sill - (first + line * lines) * size
      if (v >= 2 * size) return gaps[depth]
      const j = Math.floor((v - 4) / scale)
      const i = mod(Math.floor(x / scale) + line * 71, long)
      const on = j >= 0 && j < 7 && text[mod(line, 5)][j][i]
      if (!on) return beds[depth]
      // Each letter keeps a lit upper edge.
      const lit = (v - 4) % scale === 0 && (j === 0 || !text[mod(line, 5)][j - 1][i])
      return inks[lit ? Math.max(0, depth - 1) : Math.min(3, depth + 1)]
    },
  }
}
