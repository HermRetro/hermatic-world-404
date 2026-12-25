import { lamp } from '../../kit/parts/lamps/lamp.js'
import { breathOf } from './breath.js'

// So far a jar is drawn towards him while he breathes in.
const pull = 2.4
/** He draws while he breathes in; it swings back as soon as he lets go. */
const drawn = ({ way, t }) => (way === 1 ? Math.sin((Math.min(3, t) / 3) * Math.PI) : 0)

/**
 * A jam jar with a light in it. All of them lean the same way at the same moment, down and to the left, every
 * eight seconds, from the first room on. Nobody says why.
 */
export function jam({ radius = 70, cord = 20, ...more } = {}) {
  const spec = lamp({ look: 'jar', color: 0xff9a51, radius, cord, ...more })
  const { kind } = spec
  return {
    ...spec,
    kind: {
      ...kind,
      start(it, w) {
        it.lean = 0
        kind.start(it, w)
      },
      step(it, w, dt) {
        it.sway -= it.lean
        kind.step(it, w, dt)
        const breath = breathOf(w)
        it.lean = breath && !w.reduced ? -pull * drawn(breath) : 0
        it.sway += it.lean
      },
    },
  }
}
