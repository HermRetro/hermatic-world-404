// What may show itself anywhere on the sheet is as large as the sheet with both its sides: things are painted
// only where their own place is near the picture.
import { size } from '../../kit/tiles.js'
import { down, fold, sheet } from '../look/places.js'

export const everywhere = {
  free: true,
  x: fold,
  y: down(sheet.rows),
  w: 2 * (sheet.right - sheet.left) * size,
  h: sheet.rows * size,
}
