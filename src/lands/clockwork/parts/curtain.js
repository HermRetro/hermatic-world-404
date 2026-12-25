import { icicles } from '../../kit/parts/movers/icicles.js'

// The curtain of drops, when the pipe above it is in the cold: a row of icicles, hung there anew whenever she looks
// back. They stop nobody: whoever walks into them has broken them.
const plain = icicles()

const kind = {
  ...plain.kind,
  box: () => null,
  start(it, w) {
    plain.kind.start(it, w)
    it.cold = !!w.on(it.land, 'cold')
    it.broken = !it.cold
  },
  step(it, w, dt) {
    const cold = !!w.on(it.land, 'cold')
    if (cold !== it.cold) {
      it.cold = cold
      // What was drops grows down from the roof; what thaws is gone with the first gush.
      if (cold) it.age = it.back - 0.8
      else {
        it.broken = true
        it.age = 9
      }
    }
    if (cold) plain.kind.step(it, w, dt)
  },
}

export const curtain = (more) => ({ ...icicles({ back: 1.6, force: 1, ...more }), kind })
