import { leftOf, size, topOf } from '../tiles.js'
import { drift } from './raster.js'

// Past the last square of a land there is nothing, and a view from its outermost rooms shows where it is cut
// off. `look.beyond` lets its rock go on to all sides as far as one likes. Where the old road or a neighbour lies
// close by there is only room for a piece here and there, and `look.fringe` lists those: only as a picture, nobody
// walks on it.
//
//   fringe: [{ at: [-30, 0], size: [30, 100], frays: 'left' }]
//
// `at` and `size` are squares of the land, `frays` names the sides that crumble away into the dark. A piece that
// goes up to the bottom of another land says so, `joins: 'waterworks'`: there both go over raggedly into each other.
const deep = 40

/** The pieces of rock that go on past the land, in world pixels. */
export const fringeOf = (land) =>
  (land.look?.fringe ?? []).map(({ at: [col, row], size: [cols, rows], frays = '', joins }) => ({
    left: leftOf(land.col0 + col),
    top: topOf(land.row0 + row),
    right: leftOf(land.col0 + col + cols),
    bottom: topOf(land.row0 + row + rows),
    frays,
    joins,
  }))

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

/** The land whose rock goes on at a place between the lands, among `[land, piece]` of several. */
export const goingOn = (pieces, x, y) =>
  pieces.find(
    ([, one]) => x >= one.left && x < one.right && y >= one.top && y < one.bottom && !frayed(one, x, y),
  )?.[0]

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
