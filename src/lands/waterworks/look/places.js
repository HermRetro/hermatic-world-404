// Squares of this land as pixels of the world, for whatever is painted at one certain place.
const [left, top] = [-720, 964]
export const px = (col) => left + 16 * col
export const py = (row) => top + 16 * row
export const colAt = (x) => Math.floor((x - left) / 16)
export const rowAt = (y) => Math.floor((y - top) / 16)

/** As high as the water of the Nave stood for years: a thick line of lime. */
export const lime = { nave: py(45) + 3, well: py(67) + 3, tank: py(37) + 3 }

/** The great round window between the Drowned Stair and the Tank: its middle and how far the glass goes. */
export const eye = { x: px(74), y: py(44), r: 86, ring: 96 }
