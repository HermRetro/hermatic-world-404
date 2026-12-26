import def from '../../src/lands/unfinished/index.js'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
export const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
export const colOf = (x) => Math.floor((x - def.at[0]) / 16)
export const rowOf = (y) => Math.round((y - def.at[1]) / 16)
export const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

export function at2(col, row) {
  const { x, y } = at(col, row)
  return [x, y]
}

// On a full computer it takes long, and whoever is stopped on the way seems to be lost.
export const patience = 900
