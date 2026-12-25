import { bathers } from './bathers.js'
import { bathhouse } from './bathhouse.js'
import { beach } from './beach.js'
import { cat } from './cat.js'
import { dryer } from './dryer.js'
import { falls } from './falls.js'
import { isle } from './isle.js'
import { lake } from './lake.js'
import { mirrored } from './mirrored.js'
import { perchers } from './perchers.js'
import { pier } from './pier.js'
import { plughole } from './plughole.js'
import { reef } from './reef.js'
import { showers } from './showers.js'
import { sky } from './sky.js'
import { skyfish } from './skyfish.js'
import { swing } from './swing.js'
import { twoMoons } from './twomoons.js'
import { wood } from './wood.js'

const land = { at: [1200, 2564] }

// Everybody small, and everything that answers besides the puzzles: one file for each room, and one for whoever
// goes about in several of them.
export const life = [
  plughole,
  wood,
  falls,
  bathhouse,
  cat(),
  dryer,
  swing,
  sky,
  lake,
  showers,
  isle,
  reef,
  pier,
  beach,
  bathers,

  // The air, on the right of the trough, around the lamp and beside the lake, belongs to the fish.
  skyfish({ land, col: 36, row: 27, wide: 10, tall: 9 }),
  skyfish({ land, col: 46, row: 27, wide: 14, tall: 10, many: 11 }),
  skyfish({ land, col: 78, row: 29, wide: 8, tall: 10 }),
  mirrored({ land, col: 100, line: 28, far: 2.4 }),
  mirrored({ land, col: 108.6, line: 28, far: 2 }),

  // Small birds, on whatever is their ground.
  perchers({ land, col: 21, face: 8, many: 3 }),
  perchers({ land, col: 143, face: 37, many: 5 }),
  perchers({ land, col: 98, floor: 46, many: 2 }),
  perchers({ land, col: 108, floor: 45, many: 3 }),
  twoMoons({ land, col: 78, from: [90, 45] }),
]
