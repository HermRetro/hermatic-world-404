import { leftOf, size, topOf } from '../tiles.js'
import { drift } from './raster.js'

// Past the last square of a land there is nothing, and a view from its outermost rooms shows where it is cut
// off. `look.beyond` lets its rock go on out there: only as a picture, nobody walks on it.
//
//   beyond: [{ at: [-30, 0], size: [30, 100], frays: 'left' }]
//
// `at` and `size` are squares of the land, `frays` names the sides that crumble away into the dark.
const deep = 40

/** The rectangles somebody has painted rock for beyond the land, in world pixels. */
export const beyondOf = (land) =>
  (land.look?.beyond ?? []).map(({ at: [col, row], size: [cols, rows], frays = '' }) => ({
    left: leftOf(land.col0 + col),
    top: topOf(land.row0 + row),
    right: leftOf(land.col0 + col + cols),
    bottom: topOf(land.row0 + row + rows),
    frays,
  }))

/** Everything there is to paint of a land: itself first, then what goes on beyond it. */
export const grounds = (land) => [land, ...beyondOf(land)]

/** Whether the rock has crumbled away at a place near one of the sides that fray. */
export function frayed({ left, top, right, bottom, frays = '' }, x, y) {
  if (!frays) return false
  const reach = deep * drift(x * 0.045, y * 0.045, 27) + 7 * drift(x * 0.21, y * 0.21, 28)
  return (
    (frays.includes('left') && x - left < reach) ||
    (frays.includes('right') && right - 1 - x < reach) ||
    (frays.includes('top') && y - top < reach) ||
    (frays.includes('bottom') && bottom - 1 - y < reach)
  )
}

/** Whether a square is far enough from a crumbling side for something to lie in it. */
export function sound({ left, top, right, bottom, frays = '' }, x, y) {
  const far = deep + 3 * size
  return !(
    (frays.includes('left') && x - left < far) ||
    (frays.includes('right') && right - x < far) ||
    (frays.includes('top') && y - top < far) ||
    (frays.includes('bottom') && bottom - y < far)
  )
}
