import { smooth } from '../../kit/behind/marks.js'
import { alongOf, groundAt, seen, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { fliesFar, stroke } from '../look/greatbird.js'

// Once in a game somebody flies one round behind everything there is. She went off into the east, and with the wind
// behind her she comes back from there: a few strokes, then a while on open wings, as all finches do.
const R = Math.round
const S = Math.sin
const half = 240
const edge = 320 + half
const pace = 34
// In seconds: a round of four strokes, and how long all of it lasts.
const [beats, round] = [3.6, 6.2]
const [each, pictures] = [4, 5]

const act = {
  name: 'great-flight',
  large: true,
  passes: true,
  fade: 1.2,
  lasts: each * pictures,
  begin(it, w) {
    it.middle = alongOf(it, w) * it.layer.rate
    it.x = it.middle + edge + 40
    // Low over the crowns, wherever she looks from: above the land's upper edge nothing is painted.
    it.y -= seen(it, w).y
    it.t = 0
    it.clear = 1
  },
  hold(it) {
    const n = Math.min(pictures - 1, Math.floor(it.age / each))
    const u = it.age - n * each
    it.x = it.middle + (2 - n) * 130
    it.t = beats + 0.1
    it.clear = Math.min(1, smooth(u / 0.8), smooth((each - u) / 0.8))
  },
  step(it, w, dt) {
    // As long as the look is still at the nest she has not come round yet.
    if (w.gaze && it.t === 0) return
    const before = it.t
    it.t += dt
    it.x -= pace * dt
    if (it.t % round < beats && Math.floor(before / 0.9) !== Math.floor(it.t / 0.9))
      sound(it, w, 'wings', { volume: 0.5, range: 1600 })
    if (seen(it, w).x < -edge - 40) it.over = true
  },
  paint(it, { ctx, d }, s) {
    const t = it.t % round
    const beating = t < beats
    const now = beating
      ? [stroke.down, stroke.middle, stroke.up, stroke.middle][Math.floor(t / 0.225) % 4]
      : stroke.glide
    // Up with every stroke, and slowly down again on open wings.
    const rise = beating ? smooth(t / beats) : 1 - smooth((t - beats) / (round - beats))
    const y = it.y + 28 - 14 * rise
    ctx.save()
    ctx.globalAlpha *= it.clear
    leaves(it, d, s)
    fliesFar(ctx, R(it.x), R(y), now, true)
    ctx.restore()
  },
}

// Where she has just been the crowns lie down, all the leaves in them the same way.
function leaves(it, d, { left, right }) {
  for (let n = 0; n < 90; n++) {
    const from = -150 + n * 6.4
    const x = it.x + from
    if (x < left - 20 || x > right + 20) continue
    const fresh = 1 - Math.abs(from - 60) / 520
    const deep = speck(n, 1, 77) * 46
    const y = groundAt(it, x) + 6 + deep
    const long = 5 + 13 * fresh * speck(n, 2, 77)
    d(n % 3 ? '#b0705f' : '#d48a59', x, y + 2 * S(n), long, 1)
    if (n % 4 === 0) d('#f0a468', x + long, y - 1, 3)
  }
}

/** The great flight, on the layer `on`, once the signal `when` has been set and for the only time. */
export const flight = ({ when, ...more }) => ({ act, comes: { when, once: true, after: 0 }, ...more })
