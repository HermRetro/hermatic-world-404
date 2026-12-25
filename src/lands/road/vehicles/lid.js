import * as art from '../../kit/parts/rides/art.js'
import { ink } from '../../../art/brush.js'
import { lift, foot } from './shaft.js'

// A round stone that lies on a geyser like the lid on a pot. When the water has gone it sinks.
const R = Math.round
const wet = ['#dffcf4', '#a5f3ee', '#5fb7c6']

const stone = art.sprite(40, 16, (b) => {
  b.d(ink, 3, 2, 34, 12)
  b.d(ink, 1, 4, 38, 8)
  b.d('#555073', 2, 5, 36, 6)
  b.d('#3a3656', 4, 10, 32, 3)
  b.d('#8a7796', 4, 3, 32, 3)
  b.d('#c9b8d6', 5, 3, 22, 1)
  // A knob on each side, worn by fingers that are not there any more.
  for (const u of [8, 28]) b.d('#a9a2c0', u, 4, 4, 1)
  b.d(ink, 17, 6, 1, 4)
  b.d(ink, 18, 9, 4, 1)
})

export const lid = lift({
  soil: 'teal',
  w: 38,
  h: 14,
  bore: { w: 46 },
  bare: true,
  seat: { y: 11 },
  ring: 'knock',
  run: 'steam',
  stride: 90,
  // While nobody is there it clatters now and then, as a lid does.
  step(it, w) {
    const idle = !it.trip && it.bound === null && it.s > it.line.length - 1
    const since = w.time % 20
    const lifts = idle && since < 1.4 && !w.reduced
    it.dy = lifts ? -4 * Math.abs(Math.sin(since * 6.7)) * (1 - since / 1.4) : 0
    if (lifts && w.ticks % 40 === 0) w.noise('steam', it.x, it.y, { volume: 0.3 })
    if (!w.reduced && it.v > 30 && it.way < 0 && w.ticks % 6 === 0)
      w.puff({ x: it.x, y: it.y, wide: 18, count: 1, vy: 90, spread: 30, gravity: 200, colors: wet })
  },
  depart: (it, w) => w.noise(it.way < 0 ? 'steam' : 'pour', it.x, it.y),
  live(it, b, w, t) {
    const { x, y } = it.ends[1]
    const rest = it.s > it.line.length - 1
    // The hole it comes out of, with a rim of what the water left there.
    b.disk(ink, x, y + 1, 14, 3)
    b.d('#c9b8d6', x - 15, y, 5, 2)
    b.d('#8a7796', x + 9, y, 7, 2)
    if (rest) return
    const from = R(it.y) - 3
    const to = foot(it) + 1
    const flow = w.reduced ? 0 : R(t * 120)
    for (let v = from; v < to; v += 2) {
      const sway = R(Math.sin((v + flow) * 0.06) * 1.5)
      const half = v - from < 8 ? 13 - (v - from) / 2 : 9
      b.d('#2f7f97', x - half + sway, v, 2 * half, 2)
      b.d('#5fb7c6', x - half + 2 + sway, v, 2 * half - 5, 2)
      b.d((v + flow) % 26 < 9 ? '#dffcf4' : '#a5f3ee', x - 4 + sway, v, 5, 2)
    }
  },
  paint: (it, b) => stone(b.ctx, it.x, it.y + 2),
})
