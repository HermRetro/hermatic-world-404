import { arrow } from '../parts/arrow.js'
import { shelves } from '../parts/cabinet.js'
import { dashedLine } from '../parts/lake.js'
import { mouse } from '../parts/mouse.js'

const cabinet = { x: -2640 + 19.5 * 16, y: 2564 + 36 * 16 }

// 5, The last thing it was told. Outside an arrow as large as a house carries a piece of a lake to a basket
// without a bottom, all day. It does what the mouse in the Margin does, and the mouse only wants its supper in
// its sock. With the sock on the shelf that is the cliff the lake is set down there, and stays.
export const told = [
  ...shelves(cabinet),
  dashedLine(),
  mouse(cabinet),
  arrow({ id: 'arrow', x: -760, y: 3402 }),
]
