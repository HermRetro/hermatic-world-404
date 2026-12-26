import * as art from './art.js'
import { emit } from '../../../../lighting/lights.js'
import { ride } from './ride.js'
import { ink, plum, red, rose, peach, cream } from '../../../../art/brush.js'
import { wood, iron, brass } from './art.js'
import { prompts } from '../../../words.js'

const R = Math.round

const skin = art.sprite(
  92,
  104,
  art.inked((b) => {
    const tones = [red, peach, rose, cream, rose, peach, red]
    for (let v = 2; v < 90; v++) {
      const k = v < 44 ? Math.sqrt(1 - ((44 - v) / 42) ** 2) : 1 - ((v - 44) / 46) ** 2 * 0.76
      const half = Math.max(3, 43 * k)
      for (let u = -R(half); u < R(half); u++) {
        // Stripes follow the round of it, and the lower right lies in the shade.
        const lane = Math.asin(Math.max(-1, Math.min(1, u / half))) / Math.PI + 0.5
        const n = Math.min(6, Math.floor(lane * 7))
        const deep = u / 43 + (v - 30) / 90
        const seam = Math.abs(lane * 7 - Math.round(lane * 7)) * half < 3 && Math.abs(u) > 1
        let tone = tones[n]
        if (deep > 0.55) tone = n % 2 ? wood.light : '#7a3f52'
        if (deep > 0.95) tone = n % 2 ? wood.dark : '#5a2f48'
        if (seam && deep < 0.95) tone = deep > 0.55 ? '#5a2f48' : wood.light
        b.d(tone, 46 + u, v)
      }
    }
    // A patch cut from a shirt, buttons still on.
    b.d(ink, 24, 47, 15, 14)
    b.d('#478d91', 25, 48, 13, 12)
    b.d('#94ffe7', 25, 48, 13, 1)
    for (const v of [51, 56]) b.d(cream, 31, v, 2, 2)
    b.d(iron.dark, 36, 90, 20, 5)
    b.d(brass.face, 36, 90, 20, 2)
    b.d(peach, 36, 90, 12, 1)
  }),
)

const rig = art.sprite(34, 58, (b) => {
  for (const [x, X] of [
    [3, 8],
    [30, 25],
    [12, 13],
    [21, 20],
  ]) {
    b.line('#452b3e', x + 1, 37, X + 1, 0)
    b.line('#d48a59', x, 37, X, 0)
  }
  b.d(ink, 2, 36, 30, 20)
  b.d(wood.deep, 3, 37, 28, 18)
})

const wicker = art.sprite(38, 24, (b) => {
  b.d(ink, 2, 2, 34, 21)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 8; i++) {
      const odd = (i + j) % 2
      b.d(odd ? wood.light : wood.face, 3 + i * 4, 4 + j * 4, 4, 3)
      b.d(odd ? peach : wood.dark, 3 + i * 4, (odd ? 4 : 6) + j * 4, odd ? 2 : 4, 1)
    }
  b.d(ink, 0, 0, 38, 5)
  b.d(wood.light, 1, 1, 36, 3)
  b.d(peach, 1, 1, 36, 1)
  // Bags of sand on hooks. One has a hole.
  for (const x of [4, 28]) {
    b.d(ink, x, 5, 7, 11)
    b.d('#a9835f', x + 1, 6, 5, 9)
    b.d(peach, x + 1, 6, 2, 8)
    b.d(ink, x + 2, 7, 3, 1)
  }
})

const burning = (it) => it.fire > 0.05
const sinks = (it) => it.ty * it.way > 0.05

/**
 * A basket under a patched balloon. Holding the way up burns, light and heat and all; holding the way down
 * lets the air out; with nothing held it hangs on the wind and drifts on slowly. Jump lets go.
 * Options: `to` (straight up, or slanting, or over several points), `from`, `far`, `when`, `halfway`,
 * `sets`. It needs nine open squares above its foot; through rock it cuts its own wide shaft.
 */
export const balloon = ride({
  w: 38,
  h: 60,
  word: prompts.climbIn,
  call: prompts.wave,
  ring: 'whistle',
  toot: 'whistle',
  seat: { y: 4 },
  deck: { half: 15, up: 4 },
  bore: { w: 104, h: 158 },
  brisk: 0.8,
  pull: 0,
  run: (it) => (sinks(it) ? 'steam' : 'flare'),
  stride: 110,
  start(it) {
    it.fire = 0
  },
  pace(it, w, h, input) {
    const held = input.up || input.down || input.left || input.right
    it.trip.stance = held && !sinks(it) ? 'hold' : 'stand'
    return held ? 1 : 0.55
  },
  aboard(it, w, h, input) {
    it.trip.heating = (input.up || input.down || input.left || input.right) && !sinks(it)
  },
  step(it, w, dt) {
    const hot = it.trip ? it.trip.heating : it.bound !== null && !sinks(it)
    it.fire = Math.max(0, Math.min(1, it.fire + (hot ? 5 : -3) * dt))
    it.dx = w.reduced ? 0 : 3 * Math.sin(w.time * 0.9 + it.homeX) * Math.min(1, it.v / 60)
    // The hole in the bag.
    if (it.v > 30 && w.ticks % 14 === 0)
      w.puff({ x: it.x + 13, y: it.y - 5, count: 1, spread: 5, vy: 10, gravity: 240, life: 0.8 })
  },
  depart(it, w) {
    w.noise('flare', it.x, it.y - 50)
  },
  light: (it) => ({ x: it.x, y: it.y - 48, radius: 52 + 50 * it.fire, hot: burning(it) }),
  paint(it, b, w, t) {
    const x = R(it.x)
    const y = R(it.y)
    // Filled with heat it stands up straight; cold it leans a little.
    const sway = w.reduced ? 0 : (0.03 + 0.05 * (1 - it.fire)) * Math.sin(w.time * 0.9 + it.homeX)
    skin(b.ctx, x, y - 54, { sway })
    rig(b.ctx, x, y - 1)
    b.d(ink, x - 6, y - 50, 13, 6)
    b.d(iron.face, x - 5, y - 49, 11, 4)
    b.d(iron.light, x - 5, y - 49, 11, 1)
    const tall = 3 + R(13 * it.fire) + (burning(it) && !w.reduced ? R(1.5 * Math.sin(t * 11)) : 0)
    for (let i = 0; i < tall; i++) {
      const half = R((1 - i / tall) * (1 + 3 * it.fire))
      b.d(
        i < tall * 0.4 ? cream : i < tall * 0.7 ? peach : '#ed965b',
        x - half,
        y - 51 - i,
        2 * half + 1,
      )
    }
    emit(b.ctx, x, y - 54, 56 + 46 * it.fire, undefined, 0.7 + 0.4 * it.fire)
  },
  near: (it, b) => wicker(b.ctx, it.x, it.y),
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    // A mast with a windsock that also calls it.
    const u = end.x + out * 34
    art.beam(b, u, end.y - 62, end.y + 3, 5)
    b.d(ink, u - 4, end.y - 64, 9, 4)
    b.d(peach, u - 3, end.y - 63, 7, 1)
    const since = w.time - (end.rung ?? -9)
    const wild = since < 1.5 ? 2.4 : 0.8
    for (let i = 0; i < 22; i++) {
      const lift = w.reduced ? R(i * 0.2) : R(i * 0.2 + wild * Math.sin(w.time * 3 - i * 0.4) * (i / 14))
      const half = 5 - R(i * 0.13)
      const v = end.y - 55 + lift
      const x = u + out * (3 + i)
      b.d(ink, x, v - half - 1, 1, 2 * half + 2)
      b.d(Math.floor(i / 5) % 2 ? cream : red, x, v - half, 1, 2 * half)
      b.d(Math.floor(i / 5) % 2 ? '#c9b490' : '#6d3945', x, v + half - 2, 1, 2)
    }
    b.d(ink, end.x - 24, end.y - 1, 49, 4)
    b.d(plum, end.x - 23, end.y, 47, 2)
    b.d(peach, end.x - 23, end.y, 47, 1)
  },
})
