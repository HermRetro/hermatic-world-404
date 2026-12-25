import { at } from '../kit/place.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { listener } from '../kit/parts/tapes/listener.js'
import { rings } from '../kit/parts/instruments/rings.js'
import { note } from '../kit/parts/notes/note.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { lanternFar } from '../kit/behind/actors/wanderer.js'
import { lampPost, pool } from './parts/lamppost.js'
import { ears, inDial, radio } from './parts/radio.js'
import { snowlike } from './parts/relic.js'
import { clearing } from './parts/wire.js'
import { xOf, yOf } from './places.js'

// What there is to find, and what each of them mends.
const lampLit = 'home:harbour-3'

export const finds = [
  // First Snow. The square of grey snow from the harbour is what the lamp post misses. Its light also falls on the
  // hatch for two.
  at(91, 93, lampPost({ id: 'lamp-post', after: lampLit })),
  at(91, 93, hole({ art: 'harbour-3', view: 'snow', clears: 15 })),
  at(100, 93, pool({ after: lampLit, clears: 44, dx: 8 })),

  // Under the hatch, where Dot sleeps when nobody is there. It does not come to anybody through the rock.
  at(102, 97, square({ art: 'deadair-1', roam: 0, trust: 'two', clears: 24 })),

  // Please Stand By. The middle of the blackboard, where somebody has not been able to go on.
  at(125, 93, hole({ art: 'deadair-1', view: 'page', dx: 8, dy: -8 })),

  // The Dead Spot. The cone has ears, but they are only drawn on.
  at(113, 35, radio({ id: 'radio-box', opens: 'radio', dx: 6 })),
  at(111, 35, listener({ id: 'radio-cone', tune: 'starlight', look: 'cone', sets: 'radio', dx: -2 })),
  at(111, 33, ears({ dx: 8, dy: 6 })),
  at(
    113,
    35,
    square({
      art: 'deadair-2',
      trust: 'radio',
      dx: 6,
      // Behind the glass until the tune has been played to it.
      place: (w, it) => [it.homeX + inDial[0], it.homeY + inDial[1]],
    }),
  ),

  // The Deck. The stay wire of the mast can be struck.
  at(121, 15, snowlike(rings({ id: 'stay', of: 'wire', seconds: 20, sets: 'hums', to: [7, -12] }))),
  at(121, 15, clearing({ id: 'stay-heard', while: 'hums' })),

  // Between two floors of the mast. A lamp flits by while one falls, or while the cage passes.
  at(135, 45, note({ id: 'page:visitors-7', lies: 'leaning' })),
  at(136, 42, lamp({ look: 'bulb', cord: 6, radius: 58 })),
]

/** Far behind the snow somebody goes to and fro with a lamp: the one point in it that does not twinkle. */
export const lantern = lanternFar({
  on: 'lantern',
  id: 'lantern:deadair',
  from: { x: xOf(93), y: yOf(94) },
  hint: { x: xOf(101), y: yOf(94) },
  rooms: 'First Snow',
  clears: 11,
})
