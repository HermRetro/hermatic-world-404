import { at } from '../kit/place.js'
import { label } from '../kit/parts/notes/label.js'
import { person } from '../kit/parts/folk/person.js'
import { choirChair } from './parts/furnishings.js'
import { gang } from './parts/gang.js'
import * as past from './look/past.js'
import { labels, talks } from './texts.js'

// The end of a shift, on the old page. Everybody is still here, nobody is in a hurry, and most of them go by
// sound. They are only seen through the handheld.
const then = { era: 'then' }
const [asks, answers] = talks.canteen

// Six chairs in a half circle, five who sing, and one who conducts and has fallen asleep over it.
const singers = ['wyn', 'odile', 'hodge', 'otis', 'fen'].map((look, n) =>
  at(
    9,
    55,
    person({
      id: 'singer-' + (n + 1),
      look,
      act: 'sit',
      seat: 13,
      face: n < 3 ? 1 : -1,
      dx: n * 26 + (n > 2 ? 42 : 0),
      ...then,
    }),
    choirChair({ turned: n > 2, dx: n * 26 + (n > 2 ? 42 : 0), ...then }),
  ),
)

export const shift = [
  at(87, 43, gang({ id: 'gang', voices: ['voice-1', 'voice-2', 'voice-3', 'voice-4'], speed: 160 })),
  singers,
  at(14, 55, person({ id: 'conductor', look: 'gentleman', act: 'doze', seat: 13, dx: 8, ...then })),
  at(14, 55, choirChair({ dx: 8, ...then })),
  // Somebody with cotton in his ears nails the felt on.
  at(30, 65, person({ id: 'nailer', look: 'carpenter', job: 'hammers', act: 'work', face: 1, ...then })),
  at(32, 65, past.felt(then)),
  // The queue of the canteen. Toma is the first in it and stays the first.
  at(134, 35, person({ id: 'toma', look: 'toma', act: 'wave', face: -1, ...then })),
  at(
    132,
    35,
    person({
      id: 'miner',
      look: 'delve',
      act: 'work',
      works: false,
      face: 1,
      says: [{ hail: true, say: [asks[1], { toma: answers[1] }] }],
      ...then,
    }),
  ),
  at(130, 35, person({ id: 'queue-1', look: 'digger', works: false, face: 1, ...then })),
  at(129, 35, person({ id: 'queue-2', look: 'nurse', act: 'carry', holds: 'tray', face: 1, ...then })),
  at(136, 35, past.counter({ id: 'canteen', ...then })),
  // Two fingers long, and nobody knows yet what it will be.
  at(14, 73, past.bucket({ id: 'bucket', ...then })),
  at(16, 73, label({ text: labels.bucket, look: 'stake', width: 60, ...then })),
  at(84, 74, past.ponyAt({ id: 'pony', ...then })),
  at(90, 74, past.ponyAt({ id: 'pony-2', facing: -1, ...then })),
  at(150, 10, past.coats({ id: 'five-on-nails', free: true, ...then })),
]
