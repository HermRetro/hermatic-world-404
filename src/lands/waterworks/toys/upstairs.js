import { sign } from '../../kit/parts/notes/sign.js'
import { broken } from '../../kit/text/write.js'
import { label } from '../../kit/parts/notes/label.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { cubicle } from '../parts/cubicles.js'
import { duckRow } from '../parts/ducks.js'
import { tableForOne } from '../parts/tableforone.js'
import { only } from '../parts/only.js'
import { signs } from '../texts.js'
import { clap, gladly, loose, manners, seaside, speaking, wheeze } from './dry.js'
import { answered, kettle, music, shell, wish } from './kept.js'
import { boots, cake, drum, jam, shower, soaked, tap } from './wet.js'

// Whatever looks as if it would answer, answers: the two upper floors, room by room.
const wall = { free: true }

const dampDoor = [
  at(2, 15, sign({ id: 'museum', text: signs.museum, points: -1 })),
  at(6, 15, clap({ dx: -12 })),
  // The cap on the third hook is not dry, nor is what is in it.
  at(14, 15, soaked({ w: 40, h: 40, spots: [[8, -66], [11, -64], [7, -63]], noise: 'slither' })),
  at(21, 14, loose()),
] // prettier-ignore

const baths = [
  at(49, 11, sign({ id: 'deep-west', text: signs.poolEnds, look: 'panel', stuff: 'white', font: 'small', up: 2, ...wall })), // prettier-ignore
  at(68, 11, sign({ id: 'deep-east', text: signs.poolEnds, look: 'panel', stuff: 'white', font: 'small', up: 2, ...wall })), // prettier-ignore
  at(53, 7, sign({ id: 'bath-rules', text: broken(signs.bathRules), look: 'panel', stuff: 'white', font: 'small', up: 0, ...wall })), // prettier-ignore
  at(66, 19, sign({ id: 'closed', text: signs.poolDry, look: 'board', era: 'now' })),
  at(56, 19, cake()),
  at(75, 11, shower({ era: 'now' })),
  // The half room.
  at(73, 18, tap()),
  at(72, 19, jam({ dx: -4 })),
]

const landing = [
  at(82, 15, duckRow()),
  at(91, 15, only(label({ text: signs.lift, look: 'card', up: 8, when: (w, it) => !w.on(it.land, 'lift'), ...wall }))), // prettier-ignore
  at(
    108,
    12,
    sign({ id: 'five-marks', text: signs.gauges, look: 'panel', font: 'small', up: 0, ...wall }),
  ),
  at(111, 15, speaking()),
  at(114, 15, seaside({ dx: -4 })),
  at(85, 21, tableForOne()),
]

const table = [
  at(158, 13, manners({ dx: 8 })),
  at(156, 13, wheeze({ noise: 'hiccup' })),
  at(131, 13, answered({ w: 20, h: 60, word: prompts.pull, noises: [['cloth', 0], ['ratchet', 0.2]] })),
] // prettier-ignore

// Rain on whatever stands under it. Together they are nearly a tune.
const rain = [
  at(161, 13, boots()),
  at(164, 13, gladly({ dx: 4 })),
  at(167, 13, drum({ note: 0, tone: '#2f6f70', light: '#79b8a8' })),
  at(169, 13, drum({ note: 2, tone: '#a45658', light: '#d98a7c' })),
  at(178, 13, drum({ note: 1, tone: '#5d3560', light: '#8b5a7d' })),
  at(180, 13, drum({ note: 4, tone: '#c98446', light: '#ffcc87' })),
]

const boilers = [
  at(21, 35, wheeze({ noise: 'purr', tone: '#6a6285' })),
  at(24, 35, answered({ w: 30, h: 30, word: prompts.kick, noises: [['rubble', 0], ['cough', 0.6]], tone: '#857d96' })), // prettier-ignore
  at(32, 35, answered({ w: 40, h: 40, word: prompts.knock, up: 40, noises: [['clank', 0], ['clank', 0.4], ['groan', 0.8]] })), // prettier-ignore
  at(
    37,
    35,
    answered({
      w: 40,
      h: 40,
      word: prompts.knock,
      up: 40,
      noises: [
        ['clank', 0],
        ['knock', 0.7],
      ],
    }),
  ),
]

const doors = [44, 57].flatMap((col, half) =>
  [-40, 0, 40].map((off, n) => at(col, 35, cubicle({ n: half * 3 + n, dx: 8 + off }))),
)

const nave = [
  at(83, 21, kettle()),
  at(94, 29, loose({ tones: ['#42596f', '#6d8799', '#2c3f56'] })),
  // Behind the organ, and on the ledge under the bell.
  at(126, 21, music({ dx: 4 })),
  at(134, 21, shell()),
  at(153, 35, wish({ far: -44, fall: 210 })),
]

const eastGate = [
  at(175, 35, answered({ w: 40, h: 26, word: prompts.poke, noises: [['paper', 0], ['creak', 0.3]] })),
  at(170, 34, soaked({ w: 40, h: 40, spots: [[-20, -14], [-14, -12], [12, -22], [15, -20]] })),
  at(191, 35, boots()),
  at(195, 35, answered({ w: 26, h: 50, word: prompts.shake, up: 30, noises: [['clank', 0], ['chain', 0.2], ['ratchet', 0.5]] })),
] // prettier-ignore

export const upstairs = [dampDoor, baths, landing, table, rain, boilers, doors, nave, eastGate]
