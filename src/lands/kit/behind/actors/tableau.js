import { toward } from '../marks.js'

const R = Math.round

/**
 * A place far away that is another one each time she comes: a wheel, then a scaffold round it, then two
 * men. `stages` are painters `(b, s, it)` round the foot at (0, 0), or null for nothing.
 * `at: (w) => number` says which one, from 0; left out, it goes by her visits to the land, one stage for
 * each and the last one for good. It changes while nobody sees it, or with `live` before her eyes: the
 * old one fades over the new one for a second and a half.
 */
export function tableau({ stages, at = null, live = false, ...rest }) {
  const last = stages.length - 1
  const wanted = (it, w) => {
    const n = at ? Number(at(w)) : (w.visits?.(it.land.id) ?? it.visits) - 1
    return Math.max(0, Math.min(last, Math.floor(n || 0)))
  }
  return {
    act: {
      name: 'tableau',
      // So many visits are worth remembering.
      visits: () => (at ? 0 : stages.length),
      start(it, w) {
        it.stage = it.old = wanted(it, w)
        it.fading = 0
        it.settled = false
      },
      hold(it, w, dt) {
        this.step(it, w, dt)
      },
      step(it, w, dt) {
        it.fading = toward(it.fading, 0, dt / 1.5)
        const next = wanted(it, w)
        // What she finds on arriving was like that before she came.
        const watched = it.near && it.settled
        it.settled = it.near
        if (next === it.stage || it.fading || (watched && !live)) return
        it.fading = watched ? 1 : 0
        it.old = it.stage
        it.stage = next
      },
      paint(it, b, s) {
        const { ctx } = b
        const show = (n, alpha) => {
          if (!stages[n] || alpha <= 0) return
          ctx.save()
          ctx.globalAlpha *= alpha
          ctx.translate(R(it.x), R(it.y))
          stages[n](b, s, it)
          ctx.restore()
        }
        show(it.stage, 1)
        show(it.old, it.fading)
      },
    },
    ...rest,
  }
}
