// Nobody lives here. But a few came before her, and stayed: a cat (it stands with the first puzzle, for it is
// the first hint), birds as small as commas, and whatever lives in paper. And somebody on the other side.
import { at } from '../kit/place.js'
import { owl, pigeon } from '../kit/parts/creatures/index.js'
import { beyond } from './parts/beyond.js'
import { birds } from './parts/birds.js'
import { doodle } from './parts/doodle.js'
import { atTheWords, inTheDark } from './parts/in-the-dark.js'
import { leftBehind } from './parts/left-behind.js'
import { marks } from './parts/marks.js'
import { moths } from './parts/moths.js'
import { onWhite } from './parts/on-white.js'
import { seat } from './parts/seat.js'
import { silverfish } from './parts/silverfish.js'
import { worm } from './parts/worm.js'

export const life = [
  beyond,
  // On the white
  birds,
  onWhite,
  doodle,
  worm,
  marks,
  // Behind it
  moths,
  silverfish,
  inTheDark,
  // At the planks and under the words
  atTheWords,
  leftBehind,
  seat,
  at(173, 56, pigeon({ id: 'pigeon' })),
  at(27, 56, owl({ id: 'owl', sleepy: true })),
]
