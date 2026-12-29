import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { plank } from '../furniture/set.js'

// The clock in Baggage. It shows one minute to, like everything that waits for the old train. Whoever winds it
// sees the hand climb, tremble and fall back; once the train has left it gets over the top, and what was
// waiting behind the dial comes out.
const [wide, high] = [38, 82]
const winding = 1.7
const show = 9

const art = still(wide, high, ({ d, disk }, w, h) => {
  plank(d, ink, 3, 9, w - 6, h - 12, ['#d4825f', '#7c4650'])
  for (let v = 0; v < 8; v++) d(ink, 12 - v * 1.3, 1 + v, w - 24 + v * 2.6, 1)
  for (let v = 1; v < 8; v++) d('#a85c50', 13 - v * 1.3, 1 + v, w - 26 + v * 2.6, 1)
  disk(ink, w / 2, 21, 10)
  disk(cream, w / 2, 21, 8)
  d(ink, 4, 34, w - 8, 1)
  d('#2a1830', w / 2 - 6, 38, 12, h - 49)
  d(ink, 1, h - 5, w - 2, 5)
  // The hole for the key is worn round.
  disk('#ffcc87', w / 2, 27, 1)
})

/** Where the long hand stands, in minutes to or past the hour. */
function minute(it, w) {
  const late = !!w.on(it.land, 'whistle')
  const u = it.wound / winding
  if (u >= 1) return late ? 1 : -1
  const from = late && it.struck ? 1 : -1
  if (late) return from + (1 - from) * u
  return u < 0.8 ? -1 + u * 1.2 : -0.06 + (w.reduced ? 0 : 0.05 * Math.sin(it.wound * 40))
}

const kind = {
  touchedBy: { key:true },
  winds: true,
  reach: 5,
  layer: 0,
  start: (it) => Object.assign(it, { wound: 99, struck: 0, out: 99 }),
  prompt: (it) => (it.wound < winding || it.out < show ? null : 'Wind'),
  step(it, w, dt) {
    const before = it.wound
    it.wound += dt
    it.out += dt
    const passes = (time) => before < time && it.wound >= time
    for (let n = 0; n < 6; n++)
      if (passes(0.1 + n * 0.22)) w.noise('ratchet', it.x, it.y - 55, { soft: true })
    if (!passes(winding)) return
    if (!w.on(it.land, 'whistle')) return w.noise('spring', it.x, it.y - 55)
    it.struck++
    it.out = 0
    w.call('bell', it.x, it.y - 60, it, 260, { sound: 'ting' })
  },
  use(it) {
    it.wound = 0
    return 'operate'
  },
  paint(it, b, w, t) {
    const { d, line, disk, ctx } = b
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    art(ctx, x, y)
    // Its weight swings although nobody has wound it.
    const swing = x + (w.reduced ? 0 : Math.round(3 * Math.sin(t * 3.14)))
    d('#a5743c', swing, y - 42, 1, 16)
    disk('#ffcc87', swing, y - 24, 3)
    const a = minute(it, w) * 0.42
    line(ink, x, y - 61, x, y - 65, 1)
    line(ink, x, y - 61, Math.round(x + 7 * Math.sin(a)), Math.round(y - 61 - 7 * Math.cos(a)), 1)
    if (it.out < show) train(b, x, y - 48, it.out / show, w.reduced)
  },
}

// Ten carriages of three pixels each, out on the left, past the dial and in on the right.
function train({ d, ctx }, x, y, u, calm) {
  for (const side of [-15, 12]) {
    d(ink, x + side, y - 6, 4, 6)
    d(peach, x + side + 1, y - 5, 2, 5)
  }
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 14, y - 8, 28, 9)
  ctx.clip()
  const head = calm ? x + 14 : Math.round(x - 14 + 70 * u)
  for (let n = 0; n < 10; n++) {
    const left = head - 4 * n - 3
    d(n ? ['#8a4650', '#a9d3d8', '#dca440', '#3f8a7a', '#555073'][n % 5] : ink, left, y - 4, 3, 3)
    d(n ? cream : '#c57351', left + 1, n ? y - 3 : y - 6, 1, n ? 1 : 2)
    d(ink, left, y - 1, 3, 1)
  }
  ctx.restore()
}

export const clock = { id: 'clock', kind, w: wide, h: high, dx: 4, free: true, era: 'now' }
