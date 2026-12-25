import { mouse } from '../kit/parts/creatures/index.js'
import { at } from '../kit/place.js'
import { knocking } from './parts/den.js'
import { driftage, turtleBelly } from './parts/drifting.js'
import { dry } from './parts/line.js'
import { poems } from './parts/poems.js'
import { moths, silverfish } from './parts/small.js'

// Who else lives here. Nearly everybody is somebody else on the other side, and most of them can be met there if
// the line is led over them.
export const life = [
  // Books of poems: each shoal in a room with a floor to rain down on.
  at(72, 14, poems({ from: 0 })),
  at(103, 24, poems({ from: 2, many: 6 })),
  at(84, 54, poems({ from: 4, many: 4 })),
  at(127, 55, poems({ from: 6, many: 4, roam: 30 })),
  at(134, 33, poems({ from: 1 })),
  at(174, 13, poems({ from: 5 })),
  at(183, 33, poems({ from: 3, many: 4, roam: 30 })),
  at(163, 50, poems({ from: 7, many: 5, roam: 26 })),

  // Under lamps.
  ...[
    [45, 9],
    [90, 9],
    [110, 9],
    [88, 23],
    [60, 45],
    [108, 50],
    [126, 32],
    [144, 25],
    [170, 12],
    [181, 30],
    [188, 50],
    [139, 50],
  ].map(([col, row]) => at(col, row, moths({ many: 2 + (col % 3) }))),

  // Along the skirting boards.
  at(24, 17, silverfish({ many: 2, roam: 90 })),
  at(100, 17, silverfish()),
  at(66, 37, silverfish({ many: 2 })),
  at(20, 57, silverfish()),
  at(60, 57, silverfish()),
  at(100, 57, silverfish({ many: 2, roam: 90 })),
  at(127, 57, silverfish()),
  at(150, 57, silverfish({ many: 4 })),
  at(152, 4, silverfish({ many: 2 })),
  at(154, 37, silverfish()),
  at(181, 17, silverfish({ many: 2, roam: 100 })),
  at(182, 37, silverfish()),

  at(12, 57, mouse({ page: dry })),
  at(34, 17, mouse({ page: dry })),
  at(16, 24, turtleBelly()),
  at(138, 36, driftage({ cols: 44 })),
  at(120, 20, knocking()),
]
