import { leftOf, topOf } from '../../kit/tiles.js'

/** The middle of a column of the land, in the world. */
export const middleOf = (land, col) => leftOf(land.col0 + col) + 8
/** The upper edge of a row of the land, in the world. */
export const edgeOf = (land, row) => topOf(land.row0 + row)

/** Which column and row of the land a place in the world is in, with their fractions. */
export const colAt = (land, x) => x / 16 - land.col0
export const rowAt = (land, y) => (y - topOf(land.row0)) / 16
