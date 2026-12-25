import { contours } from './ground.js'
import { size, solid, ledge, water, climb, thorn, air, colOf, rowOf, leftOf, topOf } from './tiles.js'

/**
 * What lies around the lands: `filled` and `sky` as for their own ground, `boards` hold only from
 * above, and `ledge` names the ground at a height.
 * @typedef {{
 *   filled(x: number, from: number, to: number): boolean,
 *   sky(x: number, y: number): boolean,
 *   boards(x: number, y: number): boolean,
 *   ledge(x: number, y: number): any,
 * }} Outside
 */

// What nobody has drawn is rock.
/** @type {Outside} */
const nowhere = { filled: () => true, sky: () => false, boards: () => false, ledge: () => null }

function owns({ sheet, col0, row0 }, col, row) {
  const c = col - col0
  const r = row - row0
  return c >= 0 && c < sheet.cols && r >= 0 && r < sheet.rows && sheet.owner[r * sheet.cols + c] >= 0
}

/**
 * Every loaded land lies in one plane, so a walk from one to the next is only
 * a walk. Pixels are the unit of collision: the painted edge and the edge she
 * stands on come from the same lines. Wherever no land has a room lies what is
 * `outside`: the old trails, with the sky above them and the rock below.
 */
export function plane(outside = nowhere) {
  const lands = []
  let last = null

  function under(col, row) {
    if (last && owns(last, col, row)) return last
    for (const land of lands) if (owns(land, col, row)) return (last = land)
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
    if (!land) {
      const x = leftOf(col) + size / 2
      const y = topOf(row) + size / 2
      return outside.filled(x, y - 1, y + 1) ? solid : outside.sky(x, y) ? air : 0
    }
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
      if (!land) {
        if (outside.filled(px, Math.max(from, topOf(row)), Math.min(to, topOf(row + 1)))) return true
        continue
      }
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
    boards: (px, y, old) =>
      under(colOf(px), rowOf(y))
        ? topOf(rowOf(y)) === y && has(px, y, ledge, old)
        : outside.boards(px, y),
    // The part of an old trail at this height, or null in the lands.
    ledge: (px, y) => (under(colOf(px), rowOf(y)) ? null : outside.ledge(px, y)),
    wet: (px, py, old) => has(px, py, water, old),
    sharp: (px, py, old) => has(px, py, thorn, old),
    rope: (px, py, old) => has(px, py, climb, old),
  }
}
