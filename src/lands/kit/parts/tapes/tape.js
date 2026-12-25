import { red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { label } from '../../paint/handset.js'
import { speck } from '../../paint/raster.js'
import { got } from '../../text/gained.js'
import { callOf, colorOf } from '../../tunes.js'

const R = Math.round

/**
 * A loose cartridge with a tune on it, leaning in the grass. She takes it by
 * walking into it and keeps it for good.
 */
export function tape({ tune, ...rest }) {
  return { kind: loose, id: 'tape-' + tune, tune, call: callOf(tune), w: 12, h: 14, ...rest }
}

const loose = {
  layer: 1,
  start(it, w) {
    it.taken = w.found.has('tape:' + it.tune) ? -9 : null
  },
  touch(it, w) {
    if (it.taken !== null) return
    it.taken = w.time
    w.found.add('tape:' + it.tune)
    got(w, 'tape:' + it.tune)
    w.event = 'found'
    const colors = [colorOf(it.call), cream]
    w.puff({ x: it.x, y: it.y - 8, count: 10, vy: -30, gravity: 40, colors })
  },
  paint(it, b, w, t) {
    if (it.taken !== null) return
    const x = R(it.x)
    const y = R(it.y)
    label(b, it.call, x, y + 1)
    for (const [u, n] of [
      [-7, 5],
      [-4, 3],
      [5, 4],
      [7, 6],
    ]) {
      b.d(red, x + u, y - n, 1, n)
      b.d(peach, x + u, y - n)
    }
    const glint = w.reduced ? 1 : (t + speck(x, y)) % 3
    if (glint < 0.25) b.d(cream, x - 3 + R(glint * 24), y - 10, 1, 3)
    emit(b.ctx, x, y - 6, 20, colorOf(it.call), 0.45)
  },
  near(it, b, w) {
    const age = w.time - (it.taken ?? -9)
    if (age < 1.2) label(b, it.call, R(w.hero.x), R(w.hero.y) - 40 - R(Math.min(1, age * 4) * 6))
  },
}
