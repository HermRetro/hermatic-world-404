import { earth, plate, timber } from '../../kit/paint/matter.js'
import { fittings, growth } from '../../kit/paint/fittings.js'
import { clockChain } from '../../kit/paint/links.js'
import { buried, taken } from './buried.js'
import { cabinet } from './cabinet.js'
import { dropped, ice, jambs, loose } from './joinery.js'
import { overhead } from './overhead.js'
import { dusted, quiet } from './quiet.js'
import { trains } from './trains.js'
import { back, backs } from './walls.js'
import { windows } from './panes.js'

// The inside of a mountain that is a clock. Umber rock with wheels in it, dark red wood like the case of a clock,
// brass wherever something is walked on or turned, and in every picture one cold blue thing.
const deep = '#191420'

/**
 * The clock is slower the farther she walks into the Long Quiet, and at its end it stands.
 * @returns {number}
 */
const slowed = (x, y, _w) => {
  const far = quiet(x, y)
  return far < 1 ? [1, 2, 3, 5, 8][Math.floor(far * 5)] : Infinity
}

// Walls on which the works show.
const works = trains({
  walls: [
    [40, 21, 79, 30],
    [51, 31, 52, 35],
    [1, 60, 39, 73],
    [59, 63, 79, 71],
    // Not behind the chain to the mines.
    [24, 82, 29, 91],
    [33, 82, 39, 91],
    [40, 78, 58, 93],
    [101, 81, 135, 92],
    [161, 66, 172, 74],
  ],
  but: taken,
  pace: slowed,
})

export const look = {
  materials: {
    // The mountain. Where it meets the wood the line between them wanders.
    1: {
      ...overhead(
        dusted(
          earth({
            floor: ['#ffe3a0', '#d9a45c', '#8a6040', '#5a4034', '#3b2c2c'],
            floorDepths: [2, 4, 9, 17, 28],
            roof: ['#7a5a40', '#4d3a32', '#2f2529'],
            roofDepths: [2, 7, 15],
            side: ['#a8744a', '#5a4034', '#33282b'],
            sideDepths: [2, 7, 15],
            deep,
            joint: '#3b2c2c',
            fleck: '#fff6cf',
          }),
        ),
      ),
      mingles: true,
    },
    2: { ...overhead(cabinet({ deep })), mingles: true },
    // Floors that are walked on, laid lengthwise.
    3: timber({
      face: '#6b4238',
      light: '#8f5a42',
      rim: '#ffd98a',
      gap: '#2a1a22',
      dark: '#573431',
      nail: '#ffcc87',
      deep,
    }),
    // The mountain where winter comes in.
    4: earth({
      floor: ['#f4fbf4', '#cfe6e6', '#8fb3c4', '#4d6c8a', '#2b3a58'],
      floorDepths: [3, 6, 11, 19, 30],
      roof: ['#a9d3d8', '#4d6c8a', '#26324e'],
      roofDepths: [2, 6, 15],
      side: ['#a9d3d8', '#4d6c8a', '#26324e'],
      sideDepths: [2, 6, 15],
      deep,
      joint: '#4d6c8a',
      fleck: '#ffffff',
    }),
    // Round the fire: coal and ash.
    5: earth({
      floor: ['#e8b48a', '#8f6a66', '#4a3a44', '#30262f'],
      floorDepths: [2, 5, 12, 20],
      roof: ['#6b4a48', '#3a2a32', '#261c26'],
      side: ['#7a5450', '#3a2a32', '#261c26'],
      deep,
      joint: '#4a3a44',
      fleck: '#ffd986',
    }),
    // Brass.
    6: plate({
      face: '#a8624a',
      light: '#d98a52',
      rim: '#fff0c0',
      seam: '#4a2836',
      dark: '#8a4d45',
      deep,
      across: 32,
      fade: 40,
    }),
  },
  back,
  backs,
  passes: [
    jambs({ but: windows }),
    fittings({
      plank: ['#b8754a', '#8f5442', '#5c344a'],
      rim: '#ffe3a0',
      cord: '#b8754a',
      vine: clockChain,
      prop: ['#4a2836', '#b8754a'],
    }),
    growth({
      spike: ['#1e171f', '#4d3a32'],
      spikes: 0.35,
      roots: 0,
      stones: 0,
      roof(b, s) {
        ice(b, s)
        loose(b, s)
      },
      floor: dropped,
    }),
  ],
  life(ctx, scene) {
    buried(ctx, scene)
    works(ctx, scene)
  },
  water: { skin: '#d5f2ea', glint: '#68b3bf', shallow: '#2f6d80', deep: '#152a4a' },
}
