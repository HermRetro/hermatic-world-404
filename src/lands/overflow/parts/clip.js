import { prompts } from '../../words.js'

// A paper clip that has learned to walk. It goes as an inchworm goes, there and back along its piece of floor, and
// whoever picks a quarrel with it sees it straighten out from end to end.
const R = Math.round
const ink = '#0e1530'
const stride = 7
const beat = 1.1
const stiff = 2.2

const kind = {
  layer: 1,
  reach: 12,
  first: () => -8,
  start(it) {
    it.gone = 0
    it.way = 1
    it.bent = -9
  },
  prompt: (it, w) => (w.time - it.bent > stiff ? prompts.poke : null),
  use(it, w) {
    it.bent = w.time
    w.noise('spring', it.x, it.y - 4, { note: 7 })
    return 'operate'
  },
  step(it, w, dt) {
    if (w.time - it.bent < stiff) return
    // It lets her pass first.
    const h = w.hero
    if (Math.abs(h.x - it.x) < 22 && Math.abs(h.y - it.y) < 20) return
    it.gone += dt / beat
    const x = it.homeX + it.way * stride * (it.gone % 1)
    it.x = x
    if (it.gone < 1) return
    it.gone = 0
    it.homeX = R(it.homeX + it.way * stride)
    it.x = it.homeX
    it.done = (it.done ?? 0) + it.way * stride
    if (Math.abs(it.done) >= it.walks) it.way = -Math.sign(it.done)
  },
  paint(it, b, w) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const age = (w.time - it.bent) / stiff
    if (age < 1) {
      // Bolt upright, and a shiver.
      const v = w.reduced ? 0 : R(2 * Math.sin(age * 40) * (1 - age))
      line(ink, x - 1, y - 1, x + v - 1, y - 20, 3)
      line('#c4d3e4', x, y - 1, x + v, y - 19, 1)
      d('#ffffff', x + v, y - 19, 1, 2)
      return
    }
    const hump = w.reduced ? 0.5 : Math.sin(Math.PI * it.gone)
    const long = 13 - R(6 * hump)
    const high = 3 + R(7 * hump)
    const [left, right] = [x - (long >> 1), x + (long >> 1)]
    for (const [tone, u, k] of /** @type {[string, number, number][]} */ ([
      [ink, -1, 3],
      ['#c4d3e4', 0, 1],
    ])) {
      line(tone, left + u, y - 2 + u, x + u, y - high + u, k)
      line(tone, x + u, y - high + u, right + u, y - 2 + u, k)
      line(tone, left + 3 + u, y - 2 + u, x + u, y - Math.max(3, high - 4) + u, k)
    }
    d('#ffffff', x, y - high, 1, 1)
    d(ink, (it.way > 0 ? right : left) - 1, y - 4, 3, 3)
    d('#fff3bb', it.way > 0 ? right : left, y - 3, 1, 1)
  },
}

/** `walks` pixels to either side of its square, on level floor. */
export const clip = ({ walks = 48, ...more } = {}) => ({ kind, walks, w: 16, h: 14, ...more })
