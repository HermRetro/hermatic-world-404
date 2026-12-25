import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { load } from '../../kit/parts/loads/load.js'
import { done } from '../../kit/parts/finds/done.js'

const R = Math.round

/**
 * A white cap in a pot that does not fold for her: it knows her. It weighs as much as a lantern and gives a little
 * light of its own, all the way to wherever she takes it.
 */
export const tameCap = (more = {}) =>
  load({
    name: 'shycap',
    w: 16,
    h: 20,
    weight: 0.5,
    light: (it) => ({ x: it.x, y: it.y - 14, radius: 46 }),
    paint(b) {
      b.d(ink, 3, 12, 10, 8)
      b.d('#9f514b', 4, 13, 8, 6)
      b.d('#c57351', 4, 13, 3, 6)
      b.d(ink, 2, 11, 12, 3)
      b.d('#c57351', 3, 12, 10, 1)
      b.d(ink, 6, 6, 4, 6)
      b.d('#dfeee0', 7, 6, 2, 6)
      for (let v = 0; v < 8; v++) {
        const half = R(8 * Math.sqrt(1 - ((7 - v) / 8) ** 2))
        b.d(ink, 8 - half - 1, v - 2, 2 * half + 2, 2)
      }
      for (let v = 1; v < 7; v++) {
        const half = R(8 * Math.sqrt(1 - ((7 - v) / 8) ** 2)) - 1
        b.d(v < 4 ? '#fff9df' : '#c9d7e8', 8 - half, v - 1, 2 * half, 1)
      }
      b.d('#8993ae', 4, 5, 8, 1)
    },
    live(it, b, w, t, x, y) {
      emit(b.ctx, x, y - 14, 46, '#e8f0ff', w.reduced ? 0.5 : 0.5 + 0.06 * Math.sin(t * 1.1))
    },
    ...more,
  })

const kind = {
  start: (it) => (it.t = 0),
  step(it, w, dt) {
    if (w.kept(it)) return
    const h = w.hero
    const there = Math.abs(h.x - it.x) < it.w / 2 && Math.abs(h.y - it.y) < 24 && !h.ride
    it.t = there && (!it.sits || h.sit > 0) ? it.t + dt : 0
    if (it.t < 0.6) return
    if (it.view) w.glance(it.view.x, it.view.y, 3)
    done(w, it, { y: it.y - 24 })
  },
}
/**
 * A place where nothing is wanted of her: being there is the whole of it, or with `sits` sitting down. `view` is what
 * she is shown from there.
 * @param {{ id: string, sits?: boolean, view?: { x: number, y: number }, [more: string]: any }} options
 */
export const stillness = ({ sits = true, ...more }) => ({ kind, sits, w: 44, h: 40, ...more })
