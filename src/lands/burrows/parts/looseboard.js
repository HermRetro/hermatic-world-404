import { done } from '../../kit/parts/finds/done.js'

const patience = 0.4

const kind = {
  start(it) {
    it.since = null
  },
  step(it, w) {
    if (w.on(it.land, it.sets)) return
    const h = w.hero
    // It creaks under her first step and gives a moment later, whether she still stands there or not.
    if (it.since === null) {
      if (!h.ground || Math.abs(h.x - it.x) > 14 || Math.abs(h.y - it.y) > 3) return
      it.since = w.time
      w.call('creak', it.x, it.y, it, 160)
    }
    if (w.time - it.since < patience) return
    done(w, it)
  },
}

/** Lies over a flap that is loose from above: whoever steps on it opens it, for good. `sets` is its signal. */
export const looseBoard = ({ sets, ...more }) => ({ kind, sets, w: 30, h: 8, ...more })
