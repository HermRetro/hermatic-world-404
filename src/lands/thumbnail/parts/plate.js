import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { shiftLines } from './focus.js'

// The chain in the album. It moves the lines along which everything is cut one square to the right, for as long
// as the clock beside it runs. Then they jump back.

const R = Math.round
const seconds = 20
const radius = 17
const brass = ['#5a3540', '#9b4c40', '#c9744c', '#ef9954']

// The clock's face: the lines themselves, once as they are and once moved. A hand counts down.
const clock = still(46, 46, ({ d, disk }) => {
  disk(ink, 23, 23, 21)
  disk(brass[2], 23, 23, 20)
  disk(brass[1], 24, 24, 19)
  disk(ink, 23, 23, 18)
  disk('#e9dfc4', 23, 23, 17)
  disk('#cfc09f', 23, 25, 14)
  disk('#e9dfc4', 23, 23, 14)
  for (let n = 0; n < 20; n++) {
    const a = (n / 20) * Math.PI * 2
    const long = n % 5 ? 1 : 3
    for (let r = 0; r < long; r++) d(ink, 23 + R(Math.sin(a) * (15 - r)), 23 - R(Math.cos(a) * (15 - r)))
  }
  d(peach, 12, 4, 12, 1)
  d(peach, 8, 6, 5, 1)
})

const kind = {
  always: true,
  layer: -1,
  reach: 20,
  touchedBy: { key: true, bobbin: true },
  toolPoint: (it) => ({ x: it.x, y: it.y + it.long - 3 }),
  sign: { x: 0, y: -14 },
  start(it) {
    it.left = 0
    it.moved = false
    it.long = it.longV = 0
    it.ticked = 0
  },
  prompt: () => 'Pull',
  use(it, w) {
    const fresh = it.left <= 0
    it.left = seconds
    it.ticked = seconds
    it.longV = 170
    w.call('clank', it.x, it.y, it, 260)
    w.noise('ratchet', it.x + it.clock[0], it.y + it.clock[1])
    if (fresh && !w.reduced) w.shake = 0.12
    return 'operate'
  },
  step(it, w, dt) {
    spring(it, 'long', 0, dt, 200, 9)
    if (it.left > 0) {
      it.left = Math.max(0, it.left - dt)
      const beat = Math.ceil(it.left)
      if (beat !== it.ticked) w.noise('tick', it.x + it.clock[0], it.y + it.clock[1], { soft: beat > 5 })
      it.ticked = beat
      if (!it.left) w.call('clank', it.x + it.clock[0], it.y + it.clock[1], it, 260)
    }
    // It asks until it is done: the lines wait for whoever stands in one of the walls.
    shiftLines(it.land, w, it.left > 0)
    it.moved = !!it.land.state.shift
    if (w.kept(it) || !w.hero.ground) return
    const { x, y } = w.hero
    const [left, right, floor] = it.beyond
    // She has got through both walls.
    if (x > left && x < right && Math.abs(y - floor) < 8)
      done(w, it, { x: it.x + it.clock[0], y: it.y + it.clock[1] })
  },
  paint(it, b, w) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y + it.long)]
    const top = R(it.y) - it.roof
    const [u, v] = [x + it.clock[0], R(it.y) + it.clock[1]]
    // The chain runs over a wheel under the roof into the back of the clock.
    d(ink, u, top + 5, x - u, 3)
    for (let c = u + 2; c < x - 2; c += 4) d(brass[3], c, top + 6, 2, 1)
    d(ink, u - 1, top + 5, 3, v - top - 20)
    for (let c = top + 8; c < v - 20; c += 4) d(brass[3], u, c, 1, 2)
    d(ink, x - 5, top, 11, 11)
    d(brass[2], x - 4, top + 1, 9, 9)
    d(ink, x - 1, top + 4, 3, 3)
    d(peach, x - 4, top + 1, 9, 1)
    for (let c = top + 9; c < y - 8; c += 4) {
      d(ink, x - 1, c, 4, 4)
      d(brass[3], x, c, 2, 2)
    }
    d(ink, x - 6, y - 9, 13, 9)
    d('#a45658', x - 5, y - 8, 11, 7)
    d(peach, x - 5, y - 8, 11, 1)
    d(cream, x - 3, y - 6, 2, 3)
    clock(b.ctx, u, v + 23)
    const part = it.left / seconds
    // What is left of its time, as a slice of the face.
    if (part) {
      const steps = Math.ceil(part * 20)
      for (let n = 0; n < steps; n++)
        for (let k = 0; k < 4; k++) {
          const a = ((n + k / 4) / 20) * Math.PI * 2
          for (let r = 5; r < 13; r += 1) d('#c57351', u + R(Math.sin(a) * r), v - R(Math.cos(a) * r))
        }
    }
    const a = part * Math.PI * 2
    line(ink, u, v, u + R(Math.sin(a) * 13), v - R(Math.cos(a) * 13), 2)
    d(ink, u - 2, v - 2, 5, 5)
    d(brass[3], u - 1, v - 1, 3, 3)
    window(it, b, w, u, v)
  },
}

// Below the face a small window shows two lines and what is between them. Whoever has been through has her own
// picture in it, black and white, right in one of the walls.
function window(it, { d }, w, u, v) {
  const y = v + radius + 8
  d(ink, u - 15, y, 31, 15)
  d('#2a1e39', u - 14, y + 1, 29, 13)
  d(brass[2], u - 15, y - 1, 31, 1)
  d(peach, u - 14, y - 1, 12, 1)
  const at = it.moved ? 2 : 0
  for (const c of [-13, -9, -5, -1, 3, 7, 11]) d('#5a3f60', u + c + at, y + 2, 1, 11)
  // The first wall lies across a line, the second on one: whichever has a whole field to itself is there.
  d(it.moved ? '#c57351' : '#5d3042', u - 7, y + 2, 4, 11)
  d(it.moved ? '#5d3042' : '#c57351', u + 7, y + 2, 4, 11)
  if (!w.kept(it)) return
  d(cream, u - 6, y + 6, 2, 3)
  d('#0b0f22', u - 6, y + 9, 2, 3)
}

/**
 * The square is the lower end of the chain. `roof` pixels up to where it comes from, `clock` where the middle
 * of the clock is from there, `beyond` `[left, right, floor]` the place behind both walls, in the world.
 */
export const plate = (options) => ({ kind, w: 12, h: 14, free: true, ...options })

// A stroke of chalk on the edge of a wall, as somebody makes it who measures.
const chalked = {
  layer: 2,
  paint(it, { d }, w) {
    if (it.shows && it.land.state.shift !== it.shows - 1) return
    const [x, y] = [R(it.x), R(it.y)]
    for (let v = 0; v < 62; v += 1)
      if ((v * 7) % 11 > 1) d('#fff3bb', x + (v % 9 === 4 ? 1 : 0), y - 74 + v, 1, 1)
    d('#fff3bb', x - 3, y - 76, 7, 1)
    d('#fff3bb', x - 3, y - 10, 7, 1)
  },
}
/** `shows` 1 only while the lines are at rest, 2 only while they are moved, nothing always. */
export const chalk = (options) => ({ kind: chalked, w: 8, h: 80, free: true, ...options })
