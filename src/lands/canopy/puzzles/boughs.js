import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { flock } from '../../kit/parts/creatures/index.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { stone } from '../../kit/parts/loads/stone.js'
import { arrival } from '../parts/arrival.js'
import { boot, nail } from '../parts/boot.js'
import { dents } from '../parts/dents.js'
import { finches } from '../parts/finches.js'
import { homing } from '../parts/homing.js'

// Four times the same sentence, and every time it means something else: what stays, flies.

// 1. The joke at the Landing. Whoever walks back quietly sees nothing.
const joke = [
  at(178, 49, boot({ id: 'boot', dx: 2 })),
  at(186, 45, nail({ id: 'nail', catches: 'boot', dx: -2 })),
]

// 2. First Weights: the stone goes and she is the boot. Older dents in the moss tell where stones end up.
const weights = [
  at(155, 49, stone({ id: 'weight', dx: -4, solid: false, seat: 14 })),
  at(155, 49, homing({ of: 'weight' })),
  at(156, 56, dents({ id: 'dents' })),
  at(160, 44, arrival({ id: 'ledge', sets: 'ledge', wide: 8, dx: 8, art: heel })),
  at(161, 44, lamp({ look: 'storm', when: 'ledge' })),
]

function heel(b, x, y) {
  // Somebody has always come down here on the same heel.
  b.d('#5b3044', x - 14, y, 9, 2)
  b.d('#5b3044', x - 11, y + 2, 5, 1)
  b.d(ink, x - 12, y, 5, 1)
  b.d('#ffcc87', x - 14, y - 1, 9, 1)
  b.d('#ffe8ab', x - 16, y - 3, 3, 2)
}

// 3. The bench of Ash. Two of them have always sat on its arm; they weigh nothing to speak of.
const bench = [
  at(175, 24, finches({ bough: 'bench' })),
  at(168, 24, arrival({ id: 'balcony', sets: 'balcony', wide: 10, art: lit })),
]

// The house nobody is in: from now on there is a lamp behind its windows.
function lit(b, x, y, done) {
  if (!done) return
  for (const u of [-31, 31]) {
    b.d('#ffbe74', x + u - 5, y - 32, 10, 13)
    b.d('#fff3bb', x + u - 5, y - 32, 10, 4)
    b.d(ink, x + u, y - 32, 1, 13)
    emit(b.ctx, x + u, y - 25, 38, undefined, 0.6)
  }
}

// 6. The same before the Eye, only that nobody comes as long as it blows there. Afterwards three of them live on
// the ropes of the shelf.
const eye = [
  at(70, 26, finches({ bough: 'eye' })),
  at(80, 27, arrival({ id: 'shelf', sets: 'shelf', by: 'eye' })),
  at(
    81,
    27,
    flock({ id: 'shelf-finches', n: 3, home: [8, 0], weighs: 0, keep: () => true, when: 'shelf' }),
  ),
]

export const boughPuzzles = [joke, weights, bench, eye].flat(3)
