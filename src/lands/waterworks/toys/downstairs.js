import { label } from '../../kit/parts/notes/label.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { counter } from '../parts/counter.js'
import { signs } from '../texts.js'
import { leg, loose, ringing, wheeze } from './dry.js'
import {
  answered,
  barnacles,
  cuckoo,
  kettle,
  oilcan,
  shell,
  starfish,
  tugged,
  wireless,
  wish,
} from './kept.js'
import { cake, jam } from './wet.js'

// Whatever looks as if it would answer, answers: under the water line and on the low road.
const wall = { free: true }

const tank = [
  at(30, 59, jam()),
  at(36, 59, cake()),
  at(
    39,
    59,
    answered({
      w: 30,
      h: 30,
      noises: [
        ['glass-tap', 0],
        ['glass-chime', 0.3],
      ],
    }),
  ),
]

const stair = [at(48, 57, starfish()), at(55, 58, barnacles()), at(66, 57, tugged({ tall: 44 }))]

const nave = [
  at(93, 57, starfish()),
  at(91, 59, answered({ w: 60, h: 24, word: prompts.blow, noises: [['whoosh', 0], ['great-breath', 0.4]] })),
  at(114, 59, shell()),
  at(121, 58, answered({ w: 20, h: 26, word: prompts.turn, noises: [['creak', 0], ['ratchet', 0.3]] })),
  at(134, 58, starfish()),
  at(152, 58, barnacles()),
] // prettier-ignore

// Quiet in here. Only what is soft.
const cubby = [at(162, 43, wheeze()), at(160, 43, shell())]

const pumpHouse = [
  at(178, 55, oilcan()),
  at(
    181,
    55,
    answered({
      w: 40,
      h: 50,
      word: prompts.press,
      noises: [
        ['duck', 0],
        ['duck', 0.4],
      ],
    }),
  ),
  // Over the door, where neither the gauges nor the planks of the chain hide it.
  at(
    180,
    54,
    sign({ id: 'puddle-sign', text: signs.puddle, look: 'panel', font: 'small', up: 128, ...wall }),
  ),
  at(193, 55, ringing({ long: 56, up: 92, name: 'spanners' })),
  at(196, 55, leg()),
]

const laundry = [
  at(
    28,
    71,
    answered({
      w: 50,
      h: 30,
      word: prompts.poke,
      noises: [
        ['cloth', 0],
        ['mouse', 0.5],
      ],
    }),
  ),
]

const lost = [
  at(50, 71, counter()),
  at(50, 66, sign({ id: 'counter-sign', text: signs.counter, look: 'panel', up: 0, ...wall })),
  at(52, 71, label({ text: signs.service, look: 'card', width: 56, up: 38, ...wall })),
  at(70, 73, wireless()),
  at(72, 70, cuckoo()),
]

const crypt = [
  at(90, 72, loose({ tones: ['#1c4550', '#2f6f70', '#13303d'] })),
  at(100, 73, ringing({ long: 96, up: 58, count: 5 })),
  at(
    113,
    73,
    answered({
      w: 24,
      h: 30,
      word: prompts.knock,
      noises: [
        ['knock', 0],
        ['muffled', 0.8],
      ],
    }),
  ),
]

const home = [
  at(126, 73, shell({ w: 60 })),
  at(
    157,
    73,
    answered({
      w: 30,
      h: 40,
      noises: [
        ['clank', 0],
        ['cloth', 0.2],
      ],
    }),
  ),
  at(152, 66, kettle()),
]

const well = [
  at(168, 69, wish({ far: 72, fall: 64 })),
  at(
    167,
    68,
    answered({
      w: 30,
      h: 50,
      up: 40,
      word: prompts.poke,
      noises: [
        ['hop', 0],
        ['pop', 0.3],
      ],
    }),
  ),
  at(190, 73, tugged({ tall: 60 })),
]

export const downstairs = [tank, stair, nave, cubby, pumpHouse, laundry, lost, crypt, home, well]
