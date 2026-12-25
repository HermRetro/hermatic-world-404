import { label } from '../../kit/parts/notes/label.js'
import { at } from '../../kit/place.js'
import { cog } from '../parts/cog.js'
import { counter, drummer } from '../parts/drummer.js'
import { pin } from '../parts/pin.js'
import { train } from '../parts/train.js'
import { labels } from '../texts.js'

// Puzzle 3: nobody has to catch the drummer. Somebody only has to stop winding him.

/** A card that is there only as long as the signal `drummer` is, or is not, on. */
function card(text, sat) {
  const made = label({ text, look: 'card', width: 120, up: 58 })
  const { step, paint } = made.kind
  const shown = (it, w) => !!w.on(it.land, 'drummer') === sat
  return {
    ...made,
    kind: {
      ...made.kind,
      step: (it, w) => shown(it, w) && step(it, w),
      paint: (it, b, w) => shown(it, w) && paint(it, b, w),
    },
  }
}

export const letHimSit = [
  at(188, 35, drummer({ id: 'drummer', by: 'winding', word: 'Take', dx: -10 })),
  at(194, 35, counter({ id: 'counter' })),
  at(
    192,
    35,
    train({
      id: 'winding',
      h: 44,
      plan: [
        [64, 24, 16, { way: 1 }],
        [0, 24, 16, { name: 'winds' }],
      ],
      open: [[32, 24]],
      bars: [[0, 24, -30, 2]],
    }),
  ),
  at(194, 35, pin({ id: 'pin-w', up: 24 })),
  at(194, 35, cog({ id: 'wheel-w', hangs: 'pin-w' })),
  at(194, 35, { ...card(labels.drummer, false), era: 'now' }),
  at(194, 35, { ...card(labels.drummerThen, true), era: 'now' }),
]
