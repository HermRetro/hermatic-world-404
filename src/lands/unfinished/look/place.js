import { leftOf, topOf } from '../../kit/tiles.js'

// Columns and rows of the land, in pixels of the world.
export const col = (c) => leftOf(845 + c)
export const row = (r) => topOf(-74 + r)
export const mod = (a, b) => ((a % b) + b) % b
