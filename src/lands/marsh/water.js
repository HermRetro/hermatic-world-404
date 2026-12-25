import { mirror } from '../kit/parts/water/mirror.js'
import { vessel } from '../kit/parts/water/vessel.js'
import { casts } from './parts/cloakroom.js'
import { besideLake, lakeRow } from './parts/tide.js'

/** The row the water stands at everywhere in the land. */
export const waterRow = 30

// The Long Water is one vessel, because its level can fall. The room in the ticket cabin has air in it and is
// left out.
const longWater = vessel({
  id: 'long-water',
  parts: [
    [141, 30, 239, 47],
    [141, 48, 213, 58],
    [221, 48, 224, 53],
    [214, 55, 224, 58],
    [222, 54, 224, 54],
  ],
  level: (w, land) => lakeRow(land),
  period: 0,
})

// The air in the ticket cabin holds the water under its door down.
const cabinWater = vessel({
  id: 'cabin-water',
  parts: [[216, 54, 217, 54]],
  level: besideLake(54),
  period: 0,
})

// The cave where the small lights sleep has air of its own, and so its own level.
const caveWater = vessel({
  id: 'cave-water',
  parts: [[225, 50, 256, 57]],
  level: besideLake(50),
  period: 0,
})

// One for each stretch between two shafts: a cellar under a grating has no picture in the water.
const stretches = [
  { id: 'reeds-mirror', from: 17, to: 59 },
  { id: 'still-mirror', from: 80, to: 112 },
  { id: 'lake-mirror', from: 143, to: 238, y: 'long-water' },
  { id: 'yard-mirror', from: 278, to: 283 },
  { id: 'hall-mirror', from: 296, to: 332 },
]

export const waters = [
  longWater,
  cabinWater,
  caveWater,
  ...stretches.map((one) => mirror({ y: waterRow, twin: casts, ...one })),
]
