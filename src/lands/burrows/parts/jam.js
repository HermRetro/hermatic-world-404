import { emit } from '../../../lighting/lights.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { breathOf } from './breath.js'

// So far a jar is drawn towards him while he breathes in.
const pull = 2.4
/** He draws while he breathes in; it swings back as soon as he lets go. */
const drawn = ({ way, t }) => (way === 1 ? Math.sin((Math.min(3, t) / 3) * Math.PI) : 0)

/**
 * A jam jar with a light in it. All of them lean the same way at the same moment, down and to the left, every
 * eight seconds, from the first room on. Nobody says why. Once he has looked at her they glow warmer when she sits.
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
        it.taut = false
        it.warm = 0
        kind.start(it, w)
      },
      step(it, w, dt) {
        it.sway -= it.lean
        kind.step(it, w, dt)
        const breath = breathOf(w)
        const taut = breath?.way === 1 && breath.level >= 0.5
        if (taut && !it.taut && it.cord && Math.abs(w.hero.x - it.x) < 100)
          w.noise('glass-tap', it.x, it.y, { pitch: 0.82, volume: 0.24, range: 150 })
        it.taut = taut
        it.lean = breath && !w.reduced ? -pull * drawn(breath) : 0
        it.sway += it.lean
        const goal = w.hero.sit > 0.6 && w.found.has('burrows/eye') ? 1 : 0
        it.warm += Math.max(-dt, Math.min(dt * 0.6, goal - it.warm))
      },
      paint(it, b, w, t) {
        kind.paint(it, b, w, t)
        const shine = it.warm > 0.02 && kind.light(it)
        if (shine) emit(b.ctx, shine.x, shine.y, 1.3 * shine.radius, '#ff9a51', 0.5 * it.warm)
      },
    },
  }
}
