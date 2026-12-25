// Whatever looks as if it would answer answers: it moves, it is heard, and it has nothing to say. What a puzzle
// needs comes before it.
const R = Math.round

const kind = {
  layer: -1,
  reach: 12,
  // With something on her head E lays that down, and does not play with what stands there.
  both: true,
  start(it, w) {
    it.at = -99
    it.times = 0
    it.due = null
    it.begins?.(it, w)
  },
  // Below zero it leaves the way to everything that stands beside it.
  first: () => -14,
  prompt: (it, w) => (it.word && w.meets(it) && !it.busy?.(it, w) ? it.word : null),
  use(it, w, h) {
    it.at = w.time
    it.times++
    it.due = [it.sounds].flat().map((one) => (Array.isArray(one) ? one : [0, one]))
    it.does?.(it, w, h)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.due?.length) {
      const age = w.time - it.at
      for (const [, name, more] of it.due.filter(([after]) => age >= after))
        w.noise(name, it.x, it.y - it.h / 2, more)
      it.due = it.due.filter(([after]) => age < after)
    }
    it.lives?.(it, w, dt)
  },
  hear(it, w, call) {
    it.hears?.(it, w, call)
  },
  light: (it) => it.shines?.(it) ?? null,
  paint(it, b, w, t) {
    if (w.meets(it)) it.draw?.(b, R(it.x), R(it.y), ageOf(it, w), it, w, w.reduced ? 0 : t)
  },
}

/** Seconds since she touched it, counted no further than `lasts`; with reduced motion it is over at once. */
const ageOf = (it, w) => (w.reduced ? it.lasts : Math.min(it.lasts, w.time - it.at))

/**
 * Something small that answers E.
 *
 * - `word` on the button; without it nothing can be done to it
 * - `sounds` a name, or `[seconds, name, more]`, or a list of these
 * - `draw(b, x, y, age, it, w, t)` with its foot at x, y; `age` stops at `lasts`
 * - `does(it, w, h)` more than that, `lives(it, w, dt)` each step, `hears(it, w, call)`, `begins(it, w)`
 * - `when` it is only there while that holds, `busy(it, w)` when it does not answer
 * @param {any} options
 */
export const small = (options) => ({ kind, w: 14, h: 16, lasts: 1, sounds: [], ...options })

/** A number that goes out from 0 and back to it, a little less far each time: for whatever has been knocked. */
export const sway = (age, lasts, far, pace = 9) =>
  age >= lasts ? 0 : far * (1 - age / lasts) * Math.sin(age * pace)
