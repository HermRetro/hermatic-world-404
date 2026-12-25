import { size } from '../../kit/tiles.js'
import { drawFish } from './shoal.js'
import { inSea } from './swim.js'

// The small fish of the hall come to the end of the sea and press their noses flat against it. One of them hangs
// where the gallery is and looks at the lamps there: so high one can come in the water.
const R = Math.round
const rows = [13, 16.6, 21, 26, 31, 35]
const curious = 1

const kind = {
  always: true,
  layer: 7,
  start(it) {
    it.off = rows.map(() => 6)
  },
  step(it, w, dt) {
    const { state } = it.land
    it.x = state.line
    it.y = w.hero.y
    if (Math.abs(w.hero.x - state.line) > 700) return
    // When the line moves they are off, and back after a while.
    const moving = w.ticks - state.led < 3
    for (const n of rows.keys()) {
      const goal = moving ? 46 + 9 * n : 6
      it.off[n] += Math.max(-(12 + 3 * n) * dt, Math.min(170 * dt, goal - it.off[n]))
    }
  },
  over(it, b, w, t) {
    const { land } = it
    const { line } = land.state
    // Only the hall has a gallery and a sea as high as that.
    if (line > land.left + 118 * size) return
    for (const [n, row] of rows.entries()) {
      const drift = w.reduced ? 0 : 5 * Math.sin(t * 0.5 + n * 2.1)
      const y = land.top + row * size + (n === curious ? drift / 3 : drift)
      const x = line + 8 + it.off[n]
      if (!inSea(w, x, y - 4) || !inSea(w, x, y + 6) || w.plane.filled(R(x), R(y) - 9, R(y) + 3))
        continue
      drawFish(b.ctx, n === curious ? 'reader' : 'poem', x, y, it.off[n] > 14 ? 1 : -1)
    }
  },
}
export const noses = () => ({ kind, id: 'noses', x: 0, y: 0, w: 1, h: 1, free: true })
