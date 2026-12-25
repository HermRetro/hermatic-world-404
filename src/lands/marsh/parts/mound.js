import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { stall } from '../look/fair.js'
import { edgeOf, middleOf } from './spot.js'

// There is a shape in the mud between the wheel and the cabin, and a stall stands on it. Under water one can
// take it for a heap that happens to rise and fall. Without the water one hears it as well. It does not mind
// anybody; it is only cold all of a sudden, and pulls the mud over itself and turns round.
const R = Math.round
const wide = 190
const tall = 30
const tones = ['#16222c', '#22343a', '#2f4a48', '#44634f']

const hill = still(wide, tall + 6, (b, w, h) => {
  for (let x = 0; x < w; x++) {
    const u = (x / w) * 2 - 1
    const top = tall * (1 - u * u) ** 0.8 * (1 + 0.12 * Math.sin(x * 0.09)) * 0.86
    b.d(ink, x, h - top - 1, 1, top + 1)
    b.d(tones[0], x, h - top, 1, top)
    b.d(tones[1], x, h - top, 1, Math.min(top, 9 + 3 * Math.sin(x * 0.21)))
    b.d(tones[2], x, h - top, 1, Math.min(top, 3 + Math.sin(x * 0.4)))
    if ((x * 7) % 13 < 5) b.d(tones[3], x, h - top, 1, 1)
  }
  // Long folds, as in a blanket.
  for (const [from, to, up] of [
    [30, 92, 12],
    [74, 150, 7],
    [110, 172, 13],
  ])
    for (let x = from; x < to; x++)
      b.d(ink, x, h - up - 5 * Math.sin(((x - from) / (to - from)) * Math.PI), 1, 1)
})
const hoopla = still(100, 80, (b, w, h) => stall(66, -7)(b, w / 2, h - 6))

const turning = 6
const kind = {
  always: true,
  layer: -3,
  start(it) {
    it.x = middleOf(it.land, it.col)
    it.y = edgeOf(it.land, it.at)
    Object.assign(it, { breath: 0, turned: 0, facing: 1, wakes: 0, near: 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    const dry = w.levelAt(it.x, it.y - 8) === null
    // Slower than she breathes, and slower still when nobody is there.
    const before = it.breath
    it.breath = (it.breath + dt / 5.2) % 1
    const close = Math.abs(h.x - it.x) < 70 && Math.abs(h.y - it.y) < 40
    if (dry && close && before > it.breath) w.noise('snore', it.x, it.y, { size: 3 })
    if (it.turned > 0) {
      it.turned = Math.max(0, it.turned - dt / turning)
      if (w.ticks % 24 === 0 && it.turned > 0.3)
        w.puff({
          x: it.x + ((w.ticks * 5) % 120) - 60,
          y: it.y - 8,
          count: 3,
          spread: 22,
          colors: tones.slice(1),
        })
      if (it.turned === 0) it.facing *= -1
      return
    }
    it.near = dry && close ? it.near + dt : 0
    if (it.near < 1.6 || w.time - it.wakes < 25) return
    it.wakes = w.time
    it.turned = 1
    w.noise('heave', it.x, it.y, { size: 3 })
    w.noise('scrape', it.x, it.y, { volume: 0.5 })
  },
  paint(it, b, w) {
    const { ctx } = b
    const lung = w.reduced ? 0.5 : 0.5 - 0.5 * Math.cos(it.breath * 2 * Math.PI)
    const u = 1 - it.turned
    // Up on one side, down on the other, and a long sigh.
    const over = it.turned > 0 ? Math.sin(u * Math.PI) : 0
    const up = R(3 * lung + 7 * over)
    const aside = R(w.reduced ? 0 : 5 * Math.sin(u * 2 * Math.PI) * Number(it.turned > 0))
    hoopla(ctx, it.x - 6 + aside * 2, it.y + 6 - 18 - up)
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - wide / 2 - 12, it.y - 80, wide + 24, 81)
    ctx.clip()
    ctx.translate(it.x + aside, 0)
    ctx.scale(it.facing, 1)
    hill(ctx, 0, it.y + 7 - up)
    ctx.restore()
  },
}

/** `col`, `at`: its middle and the row of the bed. */
export const mound = ({ col, at }) => ({
  id: 'mound',
  kind,
  free: true,
  x: 0,
  y: 0,
  w: wide,
  h: tall,
  col,
  at,
})
