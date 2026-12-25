import { size } from '../../kit/tiles.js'

// The squares of the land and the pixels of the world.
export const [left, top] = [2480, 964]
export const xOf = (col) => left + col * size
export const yOf = (row) => top + row * size
