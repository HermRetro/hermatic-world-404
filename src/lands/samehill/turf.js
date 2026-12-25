import { solid } from '../kit/tiles.js'

const size = 16
const rows = 40
const lines = new WeakMap()

/** The height of the open ground, for every four pixels from the west end, in pixels of the world. */
export function turf(land) {
  if (lines.has(land)) return lines.get(land)
  const { cols, bits, floors } = land.pages.get('now')
  const line = []
  for (let col = 0; col < cols; col++) {
    let row = 0
    while (row < rows && !(bits[row * cols + col] & solid)) row++
    for (let u = 2; u < size; u += 4)
      line.push(floors.get(row * cols + col)?.[u] ?? land.top + row * size)
  }
  lines.set(land, line)
  return line
}
