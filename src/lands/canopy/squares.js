// The land's own way of counting: columns and rows from its upper left corner, as everybody who builds here
// says them. A row is the height of its upper edge, which is where feet stand.
export const [left, top] = [-4560, -1596]
export const [col0, row0] = [left / 16, (top - 4) / 16]

/** World pixels of a place in squares; whole columns are the left edges of their squares. */
export const xOf = (col) => left + col * 16
export const yOf = (row) => top + row * 16
