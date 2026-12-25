// Small things that somebody left lying at work. Each does one thing when it is touched, and none of them
// means anything by it.
const kind = {
  reach: 10,
  start(it) {
    it.at = -99
    it.count = 0
    it.begins?.(it)
  },
  prompt: (it) => it.word,
  wants: () => null,
  use(it, w, h) {
    it.at = w.time
    it.count++
    it.does?.(it, w, h)
    return 'operate'
  },
  step(it, w, dt) {
    it.goes?.(it, w, dt)
  },
  paint(it, b, w, t) {
    it.draw(b, Math.round(it.x), Math.round(it.y), it, w, t)
  },
}

/** Seconds since it was touched last. */
export const age = (it, w) => w.time - it.at

/** How far something still swings `seconds` after a push: from 1 to -1, less and less. Still with reduced motion. */
export const swing = (it, w, turns = 5, lasts = 1.2) => {
  const u = age(it, w) / lasts
  return u >= 1 || w.reduced ? 0 : Math.sin(u * turns * 2 * Math.PI) * (1 - u) ** 2
}

/**
 * - `word` on the button
 * - `draw(b, x, y, it, w, t)` paints it from the middle of its foot
 * - `does(it, w, h)` when it is touched, `goes(it, w, dt)` in each step, `begins(it)` sets its own fields
 */
export const trifle = ({ word = 'Touch', ...more }) => ({ w: 16, h: 14, word, kind, ...more })
