import { ink } from '../../../art/brush.js'
import { spring as settle } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'
import { brass, iron } from '../pieces/metal.js'
import { gesture, houseOf, work } from './house.js'

// The Pump works by whoever comes down on its foot plate: hard enough, and it lifts one mark from the Well up
// into the pool. A step onto it is not enough. The beam over the great pump nods along.
const R = Math.round
/** Pixels a second. A jump on the spot lands at 340, a step down of two squares at 240. */
export const hard = 250
const deep = 9

const kind = {
  always: true,
  layer: -1,
  steps: 'metal',
  start(it) {
    it.down = it.speed = 0
    it.goal = 0
    it.until = -9
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: R(it.y) - it.h,
    bottom: R(it.homeY),
  }),
  landed(it, w, body, speed) {
    if (speed < hard) return
    const how = work(w, it.land, 'pump')
    it.how = how
    it.until = w.time + (how === 'turns' ? gesture : 0.22)
    w.call('thud', it.x, it.y - 8, it, 200)
    if (how === 'turns') w.noise('pump', it.x, it.y - 60)
    else w.noise(how === 'waits' ? 'clack' : 'knock', it.x, it.y - 20)
  },
  step(it, w, dt) {
    // She may jump again while the water is still in the long pipe.
    // Keep the catches seated for the whole trip, even if she taps the plate.
    it.locked = !!houseOf(it.land).busy || !!it.land.state.crossing
    const pressed = w.time < it.until
    if (it.pressed && !pressed && it.how === 'refuses' && w.hero.ground === it) {
      // It gives her back what she brought.
      w.hero.vy = -190
      w.hero.ground = null
    }
    it.pressed = pressed
    settle(it, 'down', pressed ? (it.how === 'turns' ? deep : 3) : 0, dt, 260, pressed ? 22 : 13)
    const y = it.homeY + R(Math.max(0, Math.min(deep, it.down)))
    if (y !== it.y) w.glide(it, it.x, y)
  },
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) - it.h]
    const half = it.w / 2
    // The hole it goes down into, the plate with its rivets, a pad where feet have worn it bright.
    d('#160f1c', x - half, R(it.homeY) - it.h, it.w, it.h)
    d(ink, x - half, y - 1, it.w, 12)
    d('#a85c50', x - half + 1, y, it.w - 2, 9)
    d('#ffcc87', x - half + 1, y, it.w - 2, 2)
    d('#54303f', x - half + 1, y + 7, it.w - 2, 2)
    d('#fff3bb', x - 26, y, 52, 2)
    d('#ed965b', x - 30, y + 2, 60, 2)
    for (let u = 8; u < it.w; u += 17) d('#ed965b', x - half + u, y + 5, 2, 2)
    for (let u = -24; u < 26; u += 6) d('#54303f', x + u, y + 4, 3, 1)
    for (const side of [-1,1]) {
      const u=x+(half-8)*side
      const v=R(it.homeY)-it.h
      d(ink,u-4,v-9,8,10)
      d(brass.body,u-3,v-8,6,9)
      d(brass.dark,u-2,v-8,4,8)
      const catchY = it.locked ? v-2 : v-8
      d(it.locked?'#e37a55':'#c5efe0',u-3,catchY,6,3)
      if(it.locked) d(brass.rim,u-(side>0?9:0),catchY+1,9,2)
    }
    // The coil that brings it up again.
    for (let v = y + 11; v < R(it.homeY) - 1; v += 3) d('#6d8799', x - 8, v, 17, 1)
  },
}

/** `wide` squares, level with the floor; the squares under it have to be open. */
export const footPlate = ({ wide, ...more }) => ({
  kind,
  id: 'pump',
  w: wide * size,
  h: size,
  dx: wide % 2 ? 0 : size / 2,
  free: true,
  ...more,
})

// The beam on its pillar, with the rod of the barrel at its one end. `x` and `y` are the pin it nods on.
const nodding = {
  layer: -3,
  always: true,
  start: (it) => (it.tilt = 0),
  step(it, w, dt) {
    const { busy } = houseOf(it.land)
    const strokes = busy?.control === 'pump' ? (w.time - busy.at) * (w.reduced ? 0 : 1) : 0
    const goal = strokes ? Math.sin(strokes * 4.2) * 7 : 0
    it.tilt += (goal - it.tilt) * Math.min(1, dt * 8)
  },
  paint(it, b) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    const at = (u) => y + R((u / 40) * it.tilt) + R(u * 0.08)
    d(ink, x - 40, at(-36), 8, it.rod - R(it.tilt * 0.9) + 4)
    d('#9db4b8', x - 38, at(-36), 3, it.rod - R(it.tilt * 0.9) + 4)
    for (let u = -42; u < 36; u++) {
      const thick = R(6 + 7 * (1 - Math.abs(u) / 42))
      const v = at(u) - R(thick / 2)
      d(ink, x + u, v - 1, 1, thick + 2)
      d(brass.body, x + u, v, 1, thick)
      d(brass.rim, x + u, v, 1, 1)
      d(brass.dark, x + u, v + thick - 3, 1, 3)
    }
    for (const [u, r] of [
      [0, 7],
      [-36, 4],
      [31, 4],
    ]) {
      // prettier-ignore
      disk(ink, x + u, at(u), r + 1)
      disk(u ? brass.rim : iron.rim, x + u, at(u), r)
      disk(brass.dark, x + u, at(u), r - 2)
    }
  },
}
/**
 * The beam over the great pump. `rod` how far its rod reaches down, in pixels.
 * @param {any} [options]
 */
export const beam = ({ rod = 50, ...more } = {}) => ({ kind: nodding, id: 'beam', w: 80, h: 20, rod, free: true, ...more }) // prettier-ignore
