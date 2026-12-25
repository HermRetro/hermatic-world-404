import { leftOf, topOf } from '../../kit/tiles.js'

/** The middle of a column of the land, in the world. */
export const middleOf = (land, col) => leftOf(land.col0 + col) + 8
/** The upper edge of a row of the land, in the world. */
export const edgeOf = (land, row) => topOf(land.row0 + row)
