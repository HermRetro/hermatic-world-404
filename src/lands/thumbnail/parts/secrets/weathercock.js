import { ink, peach, cream } from '../../../../art/brush.js'
import { clear, dotted, last } from '../dotted.js'
import { windAt } from '../../../kit/parts/currents/winds.js'

// A weathercock on a pole much too high to reach. It wears something over its beak that it did not come with.
const R = Math.round
const high = 104
const deep = 28
const iron = ['#343c58', '#4f5a72', '#8da0c0']

const pole = dotted(16, high, ({ d }) => {
  d(ink, 5, 0, 6, high)
  d(iron[1], 6, 1, 4, high - 1)
  d(iron[2], 6, 1, 1, high - 1)
  for (const y of [30, 62, 92]) {
    d(ink, 3, y, 10, 5)
    d(iron[2], 4, y + 1, 8, 1)
    d(iron[1], 4, y + 2, 8, 2)
  }
})
// What of it is in the ground is not seen.
function shaft(ctx, x, y, sunk) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 9, y - high, 18, high)
  ctx.clip()
  pole(ctx, x, y + sunk, true)
  ctx.restore()
}
const cock = (d) => {
  // Tail to the left, beak to the right.
  for (const [n, long] of [12, 15, 14, 9].entries()) {
    d(ink, -19 + n * 3, -14 - long + n * 2, 5, long + 6)
    d(['#a45658', '#cf6a5d', '#ed965b', '#a45658'][n], -18 + n * 3, -13 - long + n * 2, 3, long + 3)
  }
  d(ink, -9, -13, 18, 11)
  d(ink, 3, -22, 9, 12)
  d('#cf6a5d', -8, -12, 16, 9)
  d('#ed965b', -7, -12, 12, 3)
  d('#ed965b', 4, -21, 7, 11)
  d(peach, 4, -21, 5, 2)
  d('#a45658', 4, -26, 3, 5)
  d('#a45658', 8, -25, 3, 4)
  d(ink, 8, -18, 2, 2)
  d(ink, 11, -18, 7, 4)
  d('#ffcc87', 11, -17, 5, 2)
  d(ink, -2, -3, 4, 5)
}

const kind = {
  layer: -2,
  reach: 10,
  first: last,
  passing: true,
  start(it, w) {
    it.homeY ??= it.y
    it.sunk = w.on(it.land, 'stamps') ? deep : 0
    it.wears = it.land.things.find((one) => one.name === 'odd:thumbnail')
    it.turns = -9
    it.dir = 1
  },
  prompt: () => 'Tap',
  use(it, w) {
    it.turns = w.time
    w.noise('iron', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    // The block it leant on has given in, and the pole goes down a little with it.
    if (w.on(it.land, 'stamps')) it.sunk = Math.min(deep, it.sunk + (w.reduced ? deep : 20 * dt))
    if (it.wears) it.wears.y = it.homeY + beak[1] + it.sunk
    const wind = windAt(w, it.x, it.y - high)
    if (Math.abs(wind) > 20 && (!it.wears || w.kept(it.wears))) it.dir = Math.sign(wind)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y) - high + 2 + R(it.sunk)]
    if (clear(w, it)) shaft(b.ctx, x, R(it.y), R(it.sunk))
    else
      for (let v = 0; v < high - 8 - it.sunk; v += 8)
        b.d(iron[(v >> 3) % 3 ? 1 : 2], x - 4, R(it.y) - v - 8, 8, 8)
    // The cast socket joins the two resolutions of the pole at any depth.
    b.d(ink, x - 4, y - 4, 8, 14)
    b.d(iron[2], x - 3, y - 1, 6, 4)
    if (w.plane.pageAt(it.x, y - 10) !== 'now' && !w.inHandheld) {
      for (const [u, v, tone] of /** @type {[number, number, string][]} */ ([
        [-16, -24, '#a45658'],
        [-8, -16, '#cf6a5d'],
        [0, -16, '#cf6a5d'],
        [0, -24, '#ed965b'],
        [8, -18, '#ffcc87'],
        [-8, -10, '#a45658'],
        [0, -10, '#a45658'],
      ]))
        b.d(tone, x + u * it.dir - (it.dir < 0 ? 8 : 0), y + v, 8, 8)
      return
    }
    // Tapped, it goes round twice and comes to rest where it was.
    const age = w.time - it.turns
    const turn =
      w.reduced || (it.wears && !w.kept(it.wears)) || age > 2
        ? 1
        : Math.cos((1 - (1 - age / 2) ** 2) * 4 * Math.PI)
    const part = Math.sign(turn || 1) * Math.max(0.2, Math.abs(turn)) * it.dir
    b.ctx.save()
    b.ctx.translate(x, y)
    cock((tone, u, v, wide = 1, tall = 1) => {
      const [from, to] = [R(u * part), R((u + wide) * part)].sort((p, q) => p - q)
      b.ctx.fillStyle = tone
      b.ctx.fillRect(from, v, Math.max(1, to - from), tall)
    })
    b.ctx.restore()
    b.d(cream, x - 1, y - 1, 2, 2)
  },
}
/** Its beak is `beak` pixels over the ground, on the right. */
export const weathercock = { id: 'weathercock', kind, w: 14, h: high }
/** @type {[number, number]} */
export const beak = [14, -high - 10]
