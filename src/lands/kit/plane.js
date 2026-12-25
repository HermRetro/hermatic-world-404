import { contours } from './ground.js'
import { size, solid, ledge, water, climb, thorn, colOf, rowOf, leftOf, topOf } from './tiles.js'

// Every loaded land lies in one plane, so a walk from one to the next is only
// a walk. Pixels are the unit of collision: the painted edge and the edge she
// stands on come from the same lines.
export function plane() {
  const lands = []
  let last = null

  function under(col, row) {
    if (
      last &&
      col >= last.col0 &&
      col < last.col0 + last.sheet.cols &&
      row >= last.row0 &&
      row < last.row0 + last.sheet.rows
    )
      return last
    for (const land of lands) {
      const { col0, row0, sheet } = land
      if (col >= col0 && col < col0 + sheet.cols && row >= row0 && row < row0 + sheet.rows) {
        last = land
        return land
      }
    }
  }

  function lay(land, natural) {
    const { sheet, row0 } = land
    land.now = contours(sheet, row0, natural)
    land.then = sheet.then && contours(sheet.then, row0, natural)
    lands.push(land)
  }

  // Which page a spot belongs to. The lands where two pages lie on top of each
  // other answer for themselves.
  const pageAt = (land, x, y, old) => (land.split ? land.split(x, y) !== old : old)

  function bitsAt(col, row, old = false) {
    const land = under(col, row)
    if (!land) return solid
    const { sheet, col0, row0 } = land
    const page = sheet.then && pageAt(land, leftOf(col) + 8, topOf(row) + 8, old) ? sheet.then : sheet
    return page.bits[(row - row0) * sheet.cols + col - col0]
  }

  // Is there any ground in this pixel column between two heights?
  function filled(px, from, to, old = false) {
    const col = colOf(px)
    const u = px - leftOf(col)
    const end = rowOf(to - 1)
    for (let row = rowOf(from); row <= end; row++) {
      const land = under(col, row)
      if (!land) return true
      const { sheet, col0, row0 } = land
      const turned = sheet.then && pageAt(land, px, Math.max(from, topOf(row)), old)
      const page = turned ? sheet.then : sheet
      const { floors, roofs } = turned ? land.then : land.now
      const { cols, rows, bits, lean } = page
      const r = row - row0
      const i = r * cols + col - col0
      const top = topOf(row)
      const bottom = top + size
      if (bits[i] & solid) {
        const a = floors.get(i)?.[u] ?? top
        const b = roofs.get(i)?.[u] ?? bottom
        if (Math.max(from, a) < Math.min(to, b)) return true
        continue
      }
      if (lean[i]) {
        const a = floors.get(i)?.[u] ?? (lean[i] > 0 ? bottom - u : top + u + 1)
        if (Math.max(from, a) < Math.min(to, bottom)) return true
      }
      // A smoothed line can rise a little out of its own square.
      const mound = r + 1 < rows ? floors.get(i + cols)?.[u] : undefined
      if (mound !== undefined && mound < bottom && Math.max(from, mound) < to) return true
      const lip = r > 0 ? roofs.get(i - cols)?.[u] : undefined
      if (lip !== undefined && lip > top && from < Math.min(to, lip)) return true
    }
    return false
  }

  const has = (px, py, bit, old) => (bitsAt(colOf(px), rowOf(py), old) & bit) > 0
  return {
    lands,
    lay,
    landAt: (x, y) => under(colOf(x), rowOf(y)),
    bitsAt,
    filled,
    // Boards hold her only from above, at the very top of their square.
    boards: (px, y, old) => topOf(rowOf(y)) === y && has(px, y, ledge, old),
    wet: (px, py, old) => has(px, py, water, old),
    sharp: (px, py, old) => has(px, py, thorn, old),
    rope: (px, py, old) => has(px, py, climb, old),
  }
}
