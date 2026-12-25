// The measures of a piece of the country. Its drawing begins two rows below the upper edge of the land.
export const from = 2
export const tall = 46 * 16
export const wide = 640
/** The height in a drawing of the upper edge of a row of the land. */
export const at = (row) => (row - from) * 16
