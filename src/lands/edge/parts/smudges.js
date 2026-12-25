import { speck } from '../../kit/paint/raster.js'

// What comes off the soot square: dabs on whatever it lies on, and flakes that go up from it and take their time.
const R = Math.round
const tones = ['#2b2b48', '#524d6d', '#7c7290']
const [dabs, flakes, high] = [16, 7, 34]

const kind = {
  always: true,
  layer: 1,
  start(it) {
    const square = it.land.things.find((one) => one.art === it.of && one.kind.square)
    Object.defineProperty(it, 'square', { value: square, configurable: true })
  },
  step(it) {
    ;[it.x, it.y] = [it.square.x, it.square.y]
  },
  paint(it, { d }, w, t) {
    const { square } = it
    if (square.mode === 'home' || square.mode === 'away') return
    const [x, y] = [R(it.x), R(it.y)]
    // On the ground only while it lies there.
    if (!square.move && square.mode !== 'follow' && w.carried !== square)
      for (let n = 0; n < dabs; n++) {
        const u = R((speck(n, 1, 41) - 0.5) * 46)
        d(tones[Math.abs(u) > 15 ? 2 : 1], x + u, y - (n % 3 ? 1 : 2), 2 + R(3 * speck(n, 2, 41)), 1)
      }
    for (let n = 0; n < flakes; n++) {
      const up = w.reduced ? speck(n, 3, 41) : (speck(n, 3, 41) + t * 0.09) % 1
      const u = (speck(n, 4, 41) - 0.5) * 26 + 4 * Math.sin(up * 6 + n)
      d(tones[up < 0.35 ? 0 : up < 0.7 ? 1 : 2], x + R(u), y - 12 - R(up * high), up < 0.5 ? 2 : 1, 1)
    }
  },
}
/** Goes wherever the loose square `of` goes. */
export const smudges = (options) => ({ kind, era: 'now', free: true, w: 48, h: 48, ...options })
