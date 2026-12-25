import { withBackdrop } from '../kit/behind/index.js'
import { animals } from './animals.js'
import { behind } from './behind.js'
import { finds, strangers } from './finds.js'
import { furniture } from './furniture.js'
import { look } from './look.js'
import { passages } from './passages.js'
import { inhabitants } from './people.js'
import { first } from './puzzles/first.js'
import { second } from './puzzles/second.js'
import { rooms } from './rooms/index.js'
import { music, sound, voices } from './sound.js'
import { downstairs } from './toys/downstairs.js'
import { upstairs } from './toys/upstairs.js'
import { water } from './water.js'
import { fresh } from './waters.js'

// A bath house under the lake that owns five marks of water. Whatever is let out of one room comes up in
// another.
export default withBackdrop(
  {
    id: 'waterworks',
    at: [-720, 964],
    rooms,
    look,
    sound,
    music,
    fresh,
    things: [
      water,
      passages,
      furniture,
      voices,
      first,
      second,
      inhabitants,
      animals,
      finds,
      upstairs,
      downstairs,
    ],
  },
  { ...behind, actors: [...(behind.actors ?? []), ...strangers] },
)
