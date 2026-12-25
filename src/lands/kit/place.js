/**
 * Things set down by square instead of by a letter in a map. Squares are counted from the land's upper left
 * corner, across all its rooms, and a thing stands in its square just as it would on a letter there: on a
 * floor whose first solid row is 30 it is at row 29.
 *
 *   things: [at(12, 29, lever({ sets: 'gate' })), at(20, 29, crate(), lamp({ dx: 8 }))]
 */
export const at = (col, row, ...things) =>
  things.flat(Infinity).map((thing) => ({ ...thing, square: [col, row] }))
