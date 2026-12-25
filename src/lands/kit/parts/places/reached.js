import { done } from '../finds/done.js'

const kind = {
  start: (it) => (it.sat = 0),
  step(it, w, dt) {
    if (w.kept(it)) return
    const h = w.hero
    // Seen through the handheld it is not the place she has come to, unless it lies on that page.
    const there = !h.old === (it.era !== 'then') && w.touching(it, h, -6) && w.meets(it)
    if (!there || !(h.ground || (it.sits && h.sit))) return void (it.sat = 0)
    it.sat = h.sit > 0 ? it.sat + dt : 0
    if (it.sat < it.sits) return
    done(w, it, { x: h.x, y: h.y - 20 })
  },
}

/**
 * A place that is an answer in itself: once she has stood there it is found, for good. Nothing marks it, so something
 * else has to say why one goes there.
 *
 *     at(30, 6, reached({ id: 'roof', sets: 'was-up-there' }))
 *
 * - `id` its name in the save, `sets` a signal, kept
 * - `wide`, `tall` in squares, its own square being the middle of the lowest row
 * - `sits` she has to sit there for so many seconds
 * - `when` it counts only while this holds
 * @param {{ id: string, sets?: string, wide?: number, tall?: number, sits?: number, when?: any, [more: string]: any }} options
 */
export function reached({ wide = 3, tall = 3, sits = 0, ...more }) {
  if (!more.id) throw Error('A place to reach is kept for good and needs an id')
  return { kind, w: wide * 16, h: tall * 16, sits, ...more }
}
