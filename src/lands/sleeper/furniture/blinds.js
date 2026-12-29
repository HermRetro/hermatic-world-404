import { ink, peach, cream } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { toward } from '../../kit/numbers.js'
import { prompts } from '../../words.js'
import { sheet } from '../country/sheet.js'

// A roller blind over a window, with a cord and a wooden acorn. Pulled down it shows broad daylight: whoever hung
// it wanted something else to look at than the evening. What falls in through the window stays out as long.
const size = 16
const hem = 9
const R = Math.round

const views = {
  // Hills at noon.
  noon({ d, disk }, w, h) {
    d('#8fc4e0', 0, 0, w, h)
    d('#b8dcec', 0, h * 0.4, w, h)
    disk('#fff3bb', w * 0.76, 15, 7)
    for (const [x, y, r] of [
      [20, 15, 7],
      [30, 13, 9],
      [41, 16, 6],
    ])
      disk('#f4f8f0', x, y, r, r * 0.6)
    for (let x = 0; x < w; x++) {
      const far = h * 0.62 - 7 * Math.sin(x * 0.06 + 1)
      const near = h * 0.76 + 5 * Math.sin(x * 0.045)
      d('#8ab88a', x, far, 1, h - far)
      d('#e0c060', x, near, 1, h - near)
      if (x % 4 === 0) d('#b89040', x, near + 3 + (x % 7), 1, 4)
    }
  },
  // The sea, with one sail.
  sea({ d }, w, h) {
    d('#a8d8e8', 0, 0, w, h)
    d('#4a9ab0', 0, h * 0.52, w, h)
    for (let n = 0; n < 40; n++)
      d('#9fd4d8', drift(n * 3.1, 1, 95) * w * 1.2 - 8, h * (0.55 + 0.4 * drift(n * 2.3, 2, 95)), 7, 1)
    const x = R(w * 0.3)
    for (let v = 0; v < 18; v++) d(cream, x, h * 0.52 - 21 + v, 1 + R(v * 0.6), 1)
    d('#8a4650', x - 6, h * 0.52 - 3, 19, 4)
  },
  // The same window by day, and behind it a garden wall.
  wall({ d }, w, h) {
    d('#d89878', 0, 0, w, h)
    for (let y = 0; y < h; y += 7) {
      d('#e8c0a0', 0, y, w, 1)
      for (let x = (y % 2) * 7; x < w; x += 14) d('#e8c0a0', x, y, 1, 7)
    }
    for (let x = 0; x < w; x++) {
      const y = 13 + 9 * drift(x * 0.08, 3, 95)
      if (x > w * 0.45) d('#5d8a5e', x, 0, 1, y + (x - w * 0.45) * 0.5)
    }
    for (let n = 0; n < 9; n++) d('#f0a0a8', w * 0.55 + n * 5, 6 + ((n * 11) % 17), 3, 3)
  },
}

const cloths = new Map()
function clothOf(view, w, h) {
  const key = view + w + 'x' + h
  if (!cloths.has(key))
    cloths.set(
      key,
      sheet(w, h, (b) => {
        views[view](b, w, h - hem)
        // The hem with its lath, and creases where it has been rolled a thousand times.
        b.d(ink, 0, h - hem, w, 1)
        b.d('#e8dcc0', 0, h - hem + 1, w, hem - 2)
        b.d('#a5743c', 0, h - 4, w, 2)
        b.d(ink, 0, h - 1, w, 1)
        for (let y = 6; y < h - hem; y += 11) b.d('#ffffff22', 0, y, w, 1)
      }),
    )
  return cloths.get(key)
}

const kind = {
  layer: -3,
  reach: 14,
  start(it) {
    it.down = 0
    it.pulled = false
  },
  prompt: (it) => (it.pulled ? prompts.letGo : prompts.pull),
  use(it, w) {
    it.pulled = !it.pulled
    w.noise(it.pulled ? 'ratchet' : 'spring', it.x, it.y - it.high)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.down === Number(it.pulled)) return
    it.down = w.reduced
      ? Number(it.pulled)
      : toward(it.down, Number(it.pulled), dt * (it.pulled ? 1.6 : 4))
    ;(it.land.state.blinds ??= {})[it.window] = it.down
    if (it.down === 0) w.noise('clap', it.x, it.y - it.high, { soft: true })
  },
  paint(it, { d, disk, ctx }) {
    const { wide, high } = it
    const [x, y] = [R(it.x - it.pull), R(it.y - it.up - high)]
    const cloth = clothOf(it.view, wide, high)
    const long = R(hem + (high - hem) * it.down)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, wide, long)
    ctx.clip()
    cloth.flat(ctx, x, y - high + long)
    ctx.restore()
    // The roller, and beside the window the cord.
    d(ink, x - 3, y - 4, wide + 6, 7)
    d('#a5643c', x - 2, y - 3, wide + 4, 4)
    d(peach, x - 2, y - 3, wide + 4, 1)
    const cord = R(high * 0.72 + 9 * it.down)
    d('#c9b8a0', x + it.pull, y + 2, 1, cord)
    disk(ink, x + it.pull, y + cord + 3, 3)
    disk('#ed965b', x + it.pull, y + cord + 3, 2)
  },
}

/**
 * Over the window from column `from` to `to` (not included), rows `top` to `sill`; she stands on `floor`.
 * @param {{ from: number, to: number, top: number, sill: number, floor: number, view: string, left?: boolean }} window
 */
export const blind = ({ from, to, top, sill, floor, view, left = false }) => {
  const pull = left ? 20 : (to - from) * size - 9
  return at((from + to) >> 1, floor - 1, {
    kind,
    id: 'blind-' + from + '-' + sill,
    era: 'now',
    free: true,
    dx: (from - ((from + to) >> 1)) * size - 8 + pull,
    pull,
    window: from + ',' + sill,
    w: 14,
    h: 40,
    wide: (to - from) * size,
    high: (sill - top) * size,
    up: (floor - sill) * size,
    view,
  })
}
