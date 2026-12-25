import { drift, speck } from '../../kit/paint/raster.js'

// A puddle under a crack in the roof. It feels a sound before it is there: its skin shivers when the ring is
// still two squares away. And every few seconds a drop makes a ring of its own in it, too small for any stone.
const R = Math.round
const [ahead, falls, shivers] = [32, 260, 0.45]
const [rim, skin, deep, glint] = ['#0b0e20', '#2f7f97', '#1d3a5c', '#b6f2f5']

/** Seconds from the roof to the water. */
const sinks = (it) => Math.sqrt((2 * it.high) / falls)

const kind = {
  layer: -1,
  start(it, w) {
    it.level = R(it.y)
    // It lies where the ground really is: rounded by nature it does not keep to the squares.
    while (it.level > it.y - 16 && w.plane.filled(it.x, it.level - 1, it.level)) it.level--
    it.high = 24
    while (it.high < 300 && !w.plane.filled(it.x, it.y - it.high, it.y - it.high + 1)) it.high += 4
    it.wait = it.every * speck(it.homeX, it.homeY, 3)
    it.shook = it.fell = -9
  },
  step(it, w, dt) {
    for (const { x, y, at, range, wave } of w.waves) {
      const left = Math.hypot(x - it.x, y - it.y) - (w.time - at) * wave.law.speed
      if (range > 90 && left > ahead - 3 && left < ahead && !wave.law.deaf?.(it.x, it.y, w, it.land))
        it.shook = w.time
    }
    if (it.falling && w.time >= it.fell) {
      it.falling = false
      w.noise('drip', it.x, it.y, { range: 300, volume: 0.6 })
    }
    it.wait -= dt
    if (it.wait > 0) return
    it.wait += it.every
    it.fell = w.time + sinks(it)
    it.falling = true
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), it.level]
    const half = it.w / 2
    const still = w.reduced
    const shaken = w.time - it.shook < shivers
    const past = w.time - it.fell
    for (let u = -half; u < half; u++) {
      const edge = 1 - (u / half) ** 2
      const deepness = 1 + R(2 * edge)
      d(rim, x + u, y, 1, deepness + 1)
      d(deep, x + u, y, 1, deepness)
      if (edge > 0.08) d(skin, x + u, y, 1, 1)
      if (drift((x + u) * 0.09, still ? 0 : w.time * 0.4, 8) > 0.62) d(glint, x + u, y, 1, 1)
      // All of it at once, in short upright strokes: something is coming.
      if (shaken && edge > 0.15 && (u + (still ? 0 : R(w.time * 9))) % 4 === 0)
        d(glint, x + u, y - 2, 1, 3)
    }
    if (past < 0 && !still)
      d(glint, x, y - it.high + (falls / 2) * (w.time - it.fell + sinks(it)) ** 2, 1, 3)
    if (past < 0 || past > 0.9) return
    const far = still ? half * 0.6 : past * 34
    for (const side of [-1, 1]) if (far < half - 2) d(glint, x + side * far - 1, y, 3, 1)
    if (past < 0.18 && !still) for (const side of [-3, 2]) d(glint, x + side, y - 4, 1, 2)
  },
}

/**
 * On the floor of its square, `wide` pixels. The drop falls from the rock over it.
 * @param {{ wide?: number, every?: number, [more: string]: any }} [options]
 */
export const puddle = ({ wide = 46, every = 7, ...more } = {}) => ({
  kind,
  w: wide,
  h: 6,
  every,
  ...more,
})
