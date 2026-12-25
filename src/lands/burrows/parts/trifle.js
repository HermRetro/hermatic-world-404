const R = Math.round

const kind = {
  reach: 12,
  start(it) {
    it.at = -99
    it.n = 0
    it.answered = true
  },
  // Whoever sits down with the handheld wants to listen, not to be answered.
  prompt: (it, w) =>
    w.meets(it) && !(w.hero.low && w.gear.has('handheld'))
      ? typeof it.word === 'function'
        ? it.word(it, w)
        : it.word
      : null,
  use(it, w, h) {
    it.at = w.time
    it.n++
    it.answered = false
    if (it.noise) w.noise(it.noise, it.x, it.y - it.up)
    it.does?.(it, w, h)
    return it.event ?? 'operate'
  },
  step(it, w, dt) {
    it.runs?.(it, w, dt)
    if (it.answered || !it.answer || w.time - it.at < it.after) return
    it.answered = true
    it.answer(it, w)
  },
  paint: (it, b, w, t) => shown(it, w) && it.art?.(b, R(it.x), R(it.y), state(it, w, t)),
  near: (it, b, w, t) => shown(it, w) && it.front?.(b, R(it.x), R(it.y), state(it, w, t)),
}
const shown = (it, w) => w.meets(it)
const state = (it, w, t) => ({ since: w.time - it.at, n: it.n, calm: w.reduced, t, w, it })

/**
 * Something small that answers E and means nothing by it.
 *
 * - `word` on the button, or `(it, w) => word | null`
 * - `art(b, x, y, { since, n, calm, t })` draws it: seconds since she touched it, how often she did, and whether
 *   less is to move. `front` the same before her
 * - `noise` what is heard at once, `up` pixels over its foot
 * - `does(it, w, h)` whatever else happens at once, `answer(it, w)` what comes `after` seconds
 * - `runs(it, w, dt)` in every step
 * @param {{ word: string | Function, art?: Function, front?: Function, noise?: string, up?: number, after?: number,
 *   does?: Function, answer?: Function, runs?: Function, event?: string, [more: string]: any }} options
 */
export const trifle = ({ up = 8, after = 0.7, ...more }) => ({ kind, up, after, ...more })

/** How far something swings `since` it was pushed: from 1 to nothing in about `lasts` seconds. */
export const swing = ({ since, calm }, lasts = 1.6, speed = 9) =>
  calm || since > lasts ? 0 : Math.sin(since * speed) * (1 - since / lasts)

/** From 0 to 1 and back within `lasts` seconds after she touched it. */
export const hop = ({ since }, lasts = 0.5) =>
  since > lasts ? 0 : Math.sin((Math.max(0, since) / lasts) * Math.PI)
