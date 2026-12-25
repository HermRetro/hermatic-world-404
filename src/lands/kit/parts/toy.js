import { prompts } from '../../words.js'

// Whatever looks as if it would answer, answers. A toy is touched with E, does its one small thing and is
// what it was before. Nothing is kept, nothing hangs on it and nobody explains it.
const R = Math.round

const kind = {
  reach: 14,
  layer: -1,
  // Whatever matters goes before it.
  first: () => -8,
  start(it) {
    it.at = -99
    it.times = 0
  },
  // With her hands full she wants to put something down, not to play.
  prompt: (it, w) =>
    !w.carried && w.meets(it) && w.time - it.at >= it.lasts * it.busy ? it.word : null,
  use(it, w, h) {
    it.at = w.time
    it.times++
    return it.does?.(it, w, h) || 'operate'
  },
  step(it, w, dt) {
    it.lives?.(it, w, dt)
  },
  paint(it, b, w, t) {
    if (w.meets(it)) it.art(b, R(it.x), R(it.y), answer(it, w), it, w.reduced ? 0 : t)
  },
}

/** How far its answer has got: 0 while it is still, and halfway all the while where nothing may move. */
function answer(it, w) {
  const u = (w.time - it.at) / it.lasts
  return u >= 1 ? 0 : w.reduced ? 0.5 : Math.max(0.001, u)
}

/**
 * Something small that answers when she touches it: a till that opens, a coat that shakes hands.
 *
 *   at(12, 35, toy({ w: 10, h: 8, word: prompts.ring, does: (it, w) => void w.call('bell', it.x, it.y, it),
 *     paint: (b, x, y, u) => b.d('#ffcc87', x - 5, y - 8 - (u ? 2 : 0), 10, 8) }))
 *
 * - `paint(b, x, y, u, it, t)` every frame, `x`, `y` its foot; `u` goes from 0 to 1 while it answers and is 0
 *   otherwise. With reduced motion it is one half for as long as that lasts. `it.times` counts its answers
 * - `does(it, w, h)` once with E: a sound, a call, dust; it may answer an event for the sound
 * - `word` on the button, one of `prompts` in `words.js`, `lasts` seconds, `busy` the part of it (0 to 1) during which it cannot be touched again
 * - `lives(it, w, dt)` every step, `layer`, `reach`, `when` and all that every thing takes
 *
 * @param {{ paint: Function, w: number, h: number, word?: string, lasts?: number, busy?: number,
 *   does?: Function, lives?: Function, [more: string]: any }} options
 */
export const toy = ({ paint, word = prompts.touch, lasts = 1, busy = 0.6, ...more }) => ({
  kind,
  art: paint,
  word,
  lasts,
  busy,
  ...more,
})
