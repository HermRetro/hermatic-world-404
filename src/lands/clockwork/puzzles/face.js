import { at } from '../../kit/place.js'
import { bowler } from '../parts/bowler.js'
import { lifeline } from '../parts/lifeline.js'
import { cog } from '../parts/cog.js'
import { pin } from '../parts/pin.js'
import { train } from '../parts/train.js'
import { driven, treadmill, treadwheel } from '../parts/treadwheel.js'

// Puzzle 5: a train that is not short of a wheel. It has one too many, and that one has won a prize.
export const oneTooMany = [
  at(102, 37, treadmill({ id: 'treadwheel', by: 'hour-train' })),
  at(
    102,
    37,
    train({
      id: 'hour-train',
      h: 100,
      plan: [
        [0, treadwheel.up, treadwheel.r, { way: 1, hidden: true }],
        [119, 88, 16, { name: 'dial', tone: 'polished' }],
      ],
      bars: [
        [56, 66, 104, 66],
        [119, 88, 104, 66],
      ],
      ...driven,
    }),
  ),
  at(106, 37, pin({ id: 'pin-t', up: 66 })),
  at(108, 37, pin({ id: 'pin-u', up: 66 })),
  at(107, 37, pin({ id: 'pin-m', up: 38 })),
  at(106, 37, cog({ id: 'wheel-t', hangs: 'pin-t', tone: 'polished' })),
  at(108, 37, cog({ id: 'wheel-u', hangs: 'pin-u', tone: 'polished' })),
  at(107, 37, cog({ id: 'wheel-m', hangs: 'pin-m', tone: 'polished', ribbon: true, after: 'hour' })),
  // Down at his bench Mott hears it go, and lets down a rope from the room that turns.
  at(58, 70, lifeline({ id: 'lifeline', when: 'hour', h: 218 })),
  at(107, 37, bowler({ id: 'bowler', on: 'pin-m', up: 38 })),
]
