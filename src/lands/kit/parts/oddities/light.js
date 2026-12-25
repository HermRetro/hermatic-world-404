import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, violet, rose, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { topOf } from '../../tiles.js'
import { make, inside } from './shared.js'
import { birdPoses } from './stuck.js'
import { prompts } from '../../../words.js'

const R = Math.round

const lantern = {
  layer: -1,
  start(it) {
    it.on = it.lit
  },
  prompt: (it) => (it.on ? prompts.putOut : prompts.light),
  use(it) {
    it.on = !it.on
    return 'light'
  },
  light: (it) => (it.on ? { x: it.x, y: it.y - 34, radius: it.size * 0.6 } : null),
  paint(it, b, w, t) {
    const { d, ctx } = b
    const x = R(it.x)
    const { y } = it
    if (it.on) {
      ctx.save()
      for (const [part, alpha] of [
        [1, 0.1],
        [0.72, 0.13],
        [0.44, 0.18],
      ]) {
        const n = R(it.size * part)
        ctx.globalAlpha = alpha
        d('#ffb45c', x - (n >> 1), y - 34 - (n >> 1), n, n)
      }
      ctx.restore()
      // In the dark it opens a square, too, as well as round lights can.
      if (w.dark > 0.05)
        for (const u of [-1, 0, 1])
          for (const v of [-1, 0, 1])
            emit(ctx, x + (u * it.size) / 3, y - 34 + (v * it.size) / 3, it.size / 4, gold, 0.4)
    }
    d(ink, x - 3, y - 26, 6, 28)
    d('#6d3945', x - 2, y - 26, 4, 26)
    d(rose, x - 2, y - 26, 1, 26)
    d(ink, x - 6, y - 42, 12, 17)
    d(rose, x - 5, y - 41, 10, 2)
    d(rose, x - 5, y - 27, 10, 1)
    d(it.on ? '#ffb45c' : '#2d2a4c', x - 4, y - 38, 8, 10)
    if (!it.on) return
    d(cream, x - 2, y - 36, 4, 6)
    for (let i = 0; i < 3; i++)
      moth(d, x, y - 34, it.size * (0.24 + 0.07 * i), t * 0.13 + i * 0.37, t + i)
  },
}
// Moths fly round a light as it is.
function moth(d, x, y, r, at, t) {
  const u = (at % 1) * 4
  const side = Math.floor(u)
  const along = (u - side) * 2 * r - r
  const [dx, dy] = [
    [along, -r],
    [r, along],
    [-along, r],
    [-r, -along],
  ][side]
  d('#e8d9c0', x + dx, y + dy, Math.floor(t * 5) % 2 ? 3 : 1, 1)
}
/** A lamp whose light is a square, `size` pixels wide, and the moths fly round it in squares. E lights it and puts it out; `lit` */
export const squareLamp = make(lantern, { w: 12, h: 42, size: 104, lit: true })

const fall = {
  layer: -2,
  start(it) {
    it.beat = 0
  },
  step(it, w, dt) {
    if (!inside(it, w.hero)) return
    it.beat += dt * 6
    if (it.beat < 1) return
    it.beat = 0
    w.noise('drip', it.x, w.hero.y - 30, { volume: 0.5 })
    w.puff({
      x: w.hero.x,
      y: w.hero.y - 34,
      vy: -24,
      spread: 40,
      count: 3,
      colors: ['#a5f3ee'],
      life: 0.4,
    })
  },
  paint(it, b, w, t) {
    const { d } = b
    const x = R(it.x)
    const top = it.y - it.h
    const hole = topOf(Math.round((top + it.h * it.gap - 4) / 16))
    stream(d, x, top, hole, t, 0)
    stream(d, x, hole + 16, it.y, t, 5)
    // Nothing runs through this one square, and somebody has noticed.
    d(ink, x - 9, hole + 15, 18, 3)
    d(violet, x - 8, hole + 15, 16, 1)
    birdPoses.up(b, x, hole + 15, it.x < w.hero.x ? 1 : -1)
    d('#2f7f97', x - 15, it.y - 1, 30, 2)
    for (let n = 0; n < 9; n++)
      d(n % 3 ? '#a5f3ee' : cream, x - 13 + n * 3, it.y - 2 - (R(t * 7 + n * 5) % 4), 2, 1)
  },
}
function stream(d, x, top, end, t, salt) {
  d('#2f7f97', x - 8, top, 16, end - top)
  d('#1f5a7d', x - 8, top, 2, end - top)
  d('#1f5a7d', x + 1, top, 3, end - top)
  for (const [n, u] of [-6, -4, -1, 0, 5, 6].entries())
    for (let v = (R(t * 80) + n * 11 + salt) % 29; v < end - top - 2; v += 29)
      d(n % 2 ? '#a5f3ee' : '#5fb7c6', x + u, top + v, 1, Math.min(8 + n * 2, end - top - v))
}
/**
 * A narrow waterfall, `h` high, with one square in which there is no water: it stops above and goes on
 * below, and a small bird sits there perfectly dry. `gap` is how far down, 0 to 1.
 */
export const gapFall = make(fall, { w: 16, h: 150, gap: 0.45 })
