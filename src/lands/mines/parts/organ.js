import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { afterglow, listening } from './passing.js'

// Four columns of the wall are hollow, and the wind of the shaft has broken a mouth into each of them. A sound
// that goes by blows them one after the other. When nobody makes one, a gust from the clockwork does it.
const R = Math.round

const kind = {
  ...listening,
  layer: -7,
  start(it) {
    listening.start(it)
    it.wait = 6 + it.n * 0.42
  },
  hear(it, w, { voice, range }) {
    if (!voice && range < 128) return
    blow(it, w)
  },
  step(it, w, dt) {
    it.wait -= dt
    if (it.wait > 0) return
    it.wait += it.every
    blow(it, w)
  },
  paint(it, b, w) {
    const [x, top] = [R(it.x), R(it.y - it.h)]
    const { d } = b
    const glow = afterglow(it, w, 1.8)
    // A pipe that stands a little before the others, open at the top, with a lip at breast height.
    const lip = R(it.h * 0.62)
    d(ink, x - 9, top + 3, 18, it.h - 3)
    d('#2a2653', x - 8, top + 4, 16, it.h - 4)
    d('#3f3872', x - 8, top + 4, 5, it.h - 4)
    d('#51478a', x - 8, top + 4, 1, it.h - 4)
    d('#191735', x + 5, top + 4, 3, it.h - 4)
    d(ink, x - 8, top + 1, 16, 5)
    d('#51478a', x - 7, top, 14, 2)
    d('#0b0c1e', x - 5, top + 2, 10, 3)
    for (let y = 20; y < it.h - 8; y += 23) d('#232048', x - 7 + R(6 * speck(it.n, y, 4)), top + y, 7, 1)
    d(ink, x - 6, top + lip - 5, 12, 11)
    d('#51478a', x - 6, top + lip + 5, 12, 2)
    d(glow > 0.4 ? '#d9b8f2' : glow ? '#8f62b8' : '#0b0c1e', x - 4, top + lip - 3, 8, 7)
    d('#3f3872', x - 5, top + lip - 6, 10, 2)
    if (!glow) return
    emit(b.ctx, x, top + lip, 40, 0x8f62b8, glow)
    emit(b.ctx, x, top, 34, 0x8f62b8, glow * 0.8)
    // What it blows out at the top goes up in dashes.
    const past = w.reduced ? 0.5 : w.time - it.reached
    for (let n = 0; n < 4; n++) {
      const up = past * 44 - n * 9
      if (up > 0 && up < 44) d(up < 24 ? '#d9b8f2' : '#694aa0', x - 4 + n * 2, top - up, 3, 1)
    }
  },
}

function blow(it, w) {
  it.reached = w.time
  w.noise('flute', it.x, it.y - it.h, { note: it.note, volume: 0.35, range: 420 })
}

/**
 * Pipes side by side from their square on, the longest first. They answer in turn, as the sound reaches them.
 * @param {{ tall?: number[], every?: number, [more: string]: any }} [options]
 */
export const organ = ({ tall = [150, 128, 104, 84], every = 26, ...more } = {}) =>
  tall.map((h, n) => ({
    kind,
    id: 'organ-' + n,
    n,
    h,
    w: 18,
    note: n * 2 - 3,
    every,
    dx: n * 20,
    free: true,
    ...more,
  }))
