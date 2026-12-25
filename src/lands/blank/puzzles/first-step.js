// The Next Step and the Hat with a Feather. A plank ends, and whoever simply walks on is held. The Hat that
// lies on the end of it is no obstacle but a direction: from its tip the way goes on up, as the Cat knows.
import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { cat, perches } from '../parts/cat.js'
import { hat } from '../parts/hat.js'
import { wire } from '../look/places.js'

/** Finished as soon as she stands on a stroke of the line that `there` likes. */
const reached = (there) => ({
  always: true,
  step(it, w) {
    if (w.kept(it)) return
    const { foot } = it.land.state
    const h = w.hero
    if (h.ground === foot && foot.on && there(foot.on)) done(w, it, { x: h.x, y: h.y - 16 })
  },
})

const fewSteps = reached(({ col, row }) => row === 40 && col > 154 && col < 162)
const onTheWire = reached(({ col, row }) => row === wire.row && col >= wire.left && col < wire.right)

export const firstStep = [
  // Its feet at columns 166 and 170, its tip between them.
  at(168, 39, hat({ id: 'hat', dx: -8 })),
  at(...perches.first, cat({ id: 'cat' })),
  at(161, 40, { kind: fewSteps, id: 'next-step', free: true }),
  // From then on there is wind up there, see `look/sights.js`.
  at(148, wire.row, { kind: onTheWire, id: 'feather', sets: 'wind', free: true }),
]
