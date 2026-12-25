import { magpie } from '../../kit/parts/creatures/index.js'
import { jay as feathers } from '../../kit/parts/creatures/coats.js'
import { at } from '../../kit/place.js'

// The jay of the Nine Nests lets go of what it has as soon as it gets something that shines more. Once the square
// of dark earth is out of its nest and home, it takes nothing any more.
const spec = magpie({ id: 'jay', nest: [0, 0], keen: 200, dye: feathers, face: -1 })
const sated = (w) => w.found.has('home:canopy-3')

export const jay = at(41, 14, {
  ...spec,
  kind: {
    ...spec.kind,
    step(it, w, dt) {
      it.keen = sated(w) ? 0 : spec.keen
      spec.kind.step(it, w, dt)
    },
  },
})
