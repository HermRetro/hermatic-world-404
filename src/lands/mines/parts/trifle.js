import { linger } from './linger.js'

// Something small that answers when she presses E, and wants nothing. It has a word, a picture that may move for
// as long as it `lasts`, and a sound, and in this mine every sound goes on its way as a ring.
const R = Math.round

const kind = {
  reach: 9,
  start(it) {
    it.at = -99
    it.times = 0
  },
  prompt: (it, w) => (w.time - it.at < it.rests || !w.meets(it) ? null : it.word),
  wants: () => null,
  // Whatever belongs to a puzzle answers before it.
  first: () => -20,
  use(it, w, h) {
    it.at = w.time
    it.times++
    const y = it.y - it.up
    if (it.sound) w.noise(it.sound, it.x, y, it.how)
    if (it.calls) w.call(it.calls, it.x, y, it, it.range, it.voiced)
    if (it.note !== undefined)
      w.play(it, it.note, { name: 'chime', range: it.range, up: it.up, over: it.h + 22 })
    if (it.dust) w.puff({ x: it.x, y, count: 7, spread: 34, vy: -14, gravity: 60, ...it.dust })
    const did = it.does?.(it, w, h) ?? 'operate'
    if (did === 'operate') linger(w)
    return did
  },
  // It may know a tune, and moves by a pixel as long as that lasts.
  hear(it, w, { name }) {
    if (name === it.knows) it.tips = w.time + 6
  },
  step: (it, w, dt) => it.goes?.(it, w, dt),
  paint(it, b, w) {
    if (!it.draw || !w.meets(it)) return
    const past = w.time - it.at
    const left = Math.max(0, 1 - past / it.lasts)
    it.draw(b, R(it.x), R(it.y), { left, past, still: w.reduced, it, w })
  },
}

/** How far something swings that has been touched: `far` pixels, dying away. */
export const swing = ({ left, past, still }, far = 3, fast = 9) =>
  still ? 0 : R(Math.sin(past * fast) * far * left)

/**
 * - `word` on the button, `draw(b, x, y, { left, past, still, it, w })` its picture; `left` goes from 1 to 0
 *   while it `lasts`. Without one it is a place on something that somebody else has drawn
 * - `sound` a noise and `how` it sounds; `calls` a call with a ring that goes `range` far; `note` 0 to 4
 * - `dust` what flies up, `does(it, w, h)` whatever else happens, `goes(it, w, dt)` what goes on afterwards
 * - `knows` a call at which `it.tips` is set, the time until which it stirs
 * - `rests` so long it does not answer again, `up` how high over its foot it sounds
 * @param {{ word: string, [more: string]: any }} options
 */
export function trifle({ w = 16, h = 16, ...options }) {
  const drawn = options.draw ? {} : { free: true }
  return { kind, w, h, up: h / 2, lasts: 1.2, rests: 0.5, range: 96, layer: -1, ...drawn, ...options }
}
