import { prompts } from '../../words.js'
import { touched } from '../puzzles/answer.js'

/**
 * Something small that answers when it is touched and is good for nothing else. `answer(it, w, h)` does it,
 * `it.since` is when that last was, for the picture. It leaves E alone for `rest` seconds.
 *
 *   t: { kind: touchable({ word: 'knock', answer, paint }), id: 'shutter', w: 20, h: 24 }
 *
 * @param {any} own
 */
export function touchable({ word = 'touch', rest = 0.6, answer, start, prompt, ...more }) {
  return {
    // Whatever matters more in the same place goes first, and with full hands she wants to put something down.
    first: () => -4,
    wants: () => null,
    ...more,
    start(it, w) {
      it.since = -9
      it.times = 0
      start?.(it, w)
    },
    prompt: (it, w) =>
      w.time - it.since < rest || w.hero.ride || w.meets(it) === false
        ? null
        : prompt
          ? prompt(it, w)
          : prompts[word],
    use(it, w, h) {
      it.since = w.time
      it.times++
      const event = answer(it, w, h)
      touched(it.land, w, it)
      return event ?? 'operate'
    },
  }
}

/** How strongly something still trembles after it was touched: 1 at once, 0 after `long` seconds. */
export const fresh = (it, w, long = 1) => Math.max(0, 1 - (w.time - it.since) / long)

/** A slow swing that dies away, in pixels. Without motion it leans a little and stands. */
export function swung(it, w, { wide = 3, long = 2.2, pace = 7 } = {}) {
  const u = fresh(it, w, long)
  if (!u) return 0
  return w.reduced ? (u > 0.6 ? 1 : 0) : wide * u * Math.sin((w.time - it.since) * pace)
}
