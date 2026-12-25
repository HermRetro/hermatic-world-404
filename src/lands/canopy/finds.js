import { below } from './secrets/below.js'
import { hilltop } from './secrets/hilltop.js'
import { loft } from './secrets/loft.js'
import { mothWall } from './secrets/moths.js'
import { squares } from './secrets/squares.js'
import { street } from './secrets/street.js'
import { wing } from './secrets/wing.js'

// Everything there is to find that is no puzzle, one file for each corner of the land.
export const finds = [loft, wing, hilltop, mothWall, squares, street, below].flat()
