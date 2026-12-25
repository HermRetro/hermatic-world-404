import { at } from '../kit/place.js'
import { decor } from '../kit/paint/decor.js'
import { campfire } from '../kit/parts/fire/campfire.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { garden } from './look/garden.js'
import { greatPine } from './look/greatpine.js'
import { lost } from './look/lost.js'
import { twice } from './look/pair.js'
import { cave, sands, twoChairs } from './look/rooms.js'
import { basin, cabins, clock, pipes, showerhead } from './look/twice.js'
import { prints } from './parts/prints.js'

const land = { at: [1200, 2564] }

/** A fire that burnt before anybody came. */
const burning = (fire) => ({
  ...fire,
  kind: {
    ...fire.kind,
    start(it, w) {
      fire.kind.start(it, w)
      it.lit = true
    },
  },
})

export const furniture = [
  // The three fires. Nobody lit the third; its place in the cliff is found and not reached.
  at(24, 42, campfire({ n: 1 })),
  at(155, 33, campfire({ n: 2 })),
  at(92, 21, burning(campfire({ n: 3 }))),

  // The largest tree of the wood hangs far out into the sky below.
  greatPine({ land, col: 58, row: 13, tall: 330 }),
  // Somebody lights this lamp, forty squares from anywhere.
  at(53, 33, lamp({ look: 'street' })),

  // The bath house has everything twice.
  twice({ id: 'basins', land, col: 124.5, floor: 15, face: 4, ...basin }),
  twice({ id: 'cabins', land, col: 137.5, floor: 15, face: 4, ...cabins(2, 1) }),
  twice({ id: 'clocks', land, col: 145.5, floor: 15, face: 5, ...clock }),
  // And so have the showers.
  twice({ id: 'shower-heads', land, col: 149, floor: 34, face: 18, layer: 6, ...showerhead }),
  at(132, 33, { kind: decor({ ...pipes, layer: -6 }), w: pipes.w, h: pipes.h }),

  // Two chairs, for two who would sit head to head, and the light in the cave that one sees from below.
  twoChairs(land),
  cave(land),
  at(12, 19, lamp({ id: 'cave-lamp', look: 'paper', hang: true, cord: 8 })),

  // What lies in the middle of the lake, what grows over the falls, and what stands on the sand.
  lost(land),
  garden(land),
  sands(land),
  prints({ id: 'prints', land, from: 132, to: 141, face: 37 }),
]
