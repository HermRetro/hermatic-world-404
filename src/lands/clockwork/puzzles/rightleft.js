import { at } from '../../kit/place.js'
import { cord } from '../../kit/parts/switches/cord.js'
import { lift } from '../../kit/parts/movers/lift.js'
import { done } from '../../kit/parts/finds/done.js'
import { dust } from '../../kit/parts/movers/machinery.js'
import { cog } from '../parts/cog.js'
import { footprints } from '../parts/footprints.js'
import { pin } from '../parts/pin.js'
import { rackGate } from '../parts/rackgate.js'
import { train } from '../parts/train.js'

// Puzzle 1: a wheel is missing between two others, and there is no pin to hang it on. She has headphones.
// Puzzle 2: a lift that is driven down. It wants no lever but a longer way round.

// Three beats of the right way, and the spring of the lift is wound for good.
const wound = 3

const liftTrain = train({
  id: 'lift-train',
  dx: 0,
  h: 80,
  plan: [
    [112, 66, 32, { way: 1 }],
    [0, 66, 16, { name: 'lift' }],
  ],
  open: [
    [32, 66],
    [64, 66],
  ],
  ends: 'lift',
  plate: [-34, 66, true],
  bars: [[-20, 66, 150, 66]],
  adorn(it,b) {
    // Three studs in the lift shaft, straight beside the direction flag.
    for(let n=0;n<wound;n++) {
      b.disk('#17101c',it.x-40+n*7,it.y-51,3)
      b.disk(n<it.wound ? '#fff3bb' : '#814345',it.x-40+n*7,it.y-51,2)
    }
  },
  begun(it, w) {
    it.wound = w.kept(it) ? wound : 0
  },
  beats(it, w, way) {
    if (w.kept(it)) return
    const lift = it.land.things.find((one) => one.name === 'lift')
    if (way < 0) {
      // Pressed against the floor with every beat.
      if (lift) dust(w, lift.x, lift.y - 14, 26, 3)
      it.wound = 0
      w.noise('thud', it.x - 200, it.y, { volume: 0.4, range: 300 })
    } else if (way > 0) {
      it.wound++
      w.noise('ratchet', it.x, it.y - 66, { pitch: 0.8 + it.wound * 0.15 })
      if (it.wound >= wound) done(w, it, { x: it.x, y: it.y - 66, sets: 'lift' })
    } else it.wound = 0
  },
})

export const rightLeft = [
  // The missing one.
  at(
    43,
    35,
    train({
      id: 'gate-train',
      h: 70,
      plan: [
        [0, 50, 32, { way: 1 }],
        [80, 50, 16, { name: 'gate' }],
      ],
      open: [[48, 50]],
      ends: 'gate',
      bars: [
        [0, 50, 0, 90],
        [80, 50, 80, 90],
        [-14, 90, 94, 90],
      ],
    }),
  ),
  at(46, 35, footprints()),
  at(41, 35, cog({ id: 'wheel-a', dx: -4 })),
  at(50, 35, rackGate({ id: 'gate', era: 'now', by: 'gate-train', wheel: 'gate', sets: 'gate' })),

  // The lift, and what drives it down.
  at(67, 35, liftTrain),
  at(69, 35, pin({ id: 'pin-b', up: 66 })),
  at(71, 35, pin({ id: 'pin-c', up: 66 })),
  at(68, 35, pin({ id: 'bow-1', up: 38, dx: 0 })),
  at(69, 35, pin({ id: 'bow-2', up: 24, dx: 13 })),
  at(71, 35, pin({ id: 'bow-3', up: 35, dx: 11 })),
  at(69, 35, cog({ id: 'wheel-b', hangs: 'pin-b', tone: 'dark' })),
  at(71, 35, cog({ id: 'wheel-c', hangs: 'pin-c', tone: 'wood' })),
  at(
    54,
    36,
    lift({
      id: 'lift',
      era: 'now',
      when: ['lift', '!lift-call'],
      path: [[0, -5]],
      wide: 4,
      style: 'brass',
      dx: 8,
    }),
  ),
  // Whoever stands below pulls it down to her: its spring gives way for a while.
  at(52, 22, cord({ id: 'lift-cord', sets: 'lift-call', seconds: 5, long: 11, style: 'brass' })),
]
