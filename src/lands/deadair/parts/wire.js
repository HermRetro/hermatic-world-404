import { done } from '../../kit/parts/finds/done.js'

// The stay wire of the mast. As long as it hums there is no noise wherever she is.
const reach = 150

/** A clear place that goes with her while `hums` is on. It is kept that she has heard it, so that Sol can say so. */
export const clearing = (options) => ({
  kind: {
    always: true,
    start(it) {
      it.clears = it.wide = 0
    },
    step(it, w, dt) {
      const on = !!w.meets(it, it.while)
      it.wide = Math.max(0, Math.min(1, it.wide + (on ? dt / 0.8 : -dt / 2.5)))
      it.clears = Math.round((w.reduced ? Number(on) : it.wide) * reach)
      it.x = w.hero.x
      it.y = w.hero.y - 16
      if (on === it.on) return
      it.on = on
      if (!on) return
      w.call('great-breath', it.x, it.y, it, 120)
      done(w, it)
    },
  },
  w: 2,
  h: 2,
  free: true,
  ...options,
})
