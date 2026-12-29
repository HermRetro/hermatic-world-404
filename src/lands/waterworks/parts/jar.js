import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { jack } from '../../kit/parts/sockets/flow.js'
import { socketAt } from '../../kit/parts/sockets/looks.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { brass } from '../pieces/metal.js'

// A jar that is filled with light once and keeps it for good. When it is full it spits the plug out, so that
// she has her cable again for the next one.
const R = Math.round
const [wide, tall] = [28, 44]
const mouth = [0, -37]
const fills = 2.6
const isFull = (it, w) => w.on(it.land, it.keep)

const glass = still(wide, tall, ({ d, disk }) => {
  const c = wide / 2
  d(ink, c - 12, tall - 8, 24, 8)
  d(brass.body, c - 11, tall - 7, 22, 7)
  d(brass.rim, c - 11, tall - 7, 22, 1)
  d(brass.dark, c - 11, tall - 2, 22, 2)
  d(ink, c - 10, 13, 20, 24)
  d('#0a1a26', c - 9, 14, 18, 22)
  d('#17486a', c - 9, 14, 1, 22)
  d(ink, c - 9, 9, 18, 6)
  d(brass.light, c - 8, 10, 16, 4)
  d(brass.rim, c - 8, 10, 16, 1)
  disk(ink, c, 6, 7, 6)
  disk(brass.body, c, 6, 6, 5)
})

const look = {
  w: wide,
  h: tall,
  mouth,
  word: null,
  tap: () => 'operate',
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    glass(b.ctx, x, y)
    const high = R(20 * it.full)
    if (high) {
      b.d('#ed965b', x - 8, y - 8 - high, 16, high)
      b.d('#ffcc87', x - 8, y - 8 - high, 16, Math.max(0, high - 3))
      b.d('#fff3bb', x - 6, y - 8 - high, 5, Math.max(0, high - 2))
      b.d('#fff3bb', x - 8, y - 8 - high, 16, 1)
      for (let n = 0; n < 3; n++) {
        const u = w.reduced ? n * 0.3 : (w.time * 0.4 + n * 0.37) % 1
        if (u * 20 < high) b.d('#ffffff', x - 5 + n * 5, y - 9 - R(u * high), 1, 1)
      }
      emit(b.ctx, x, y - 18, 20 + 34 * it.full, undefined, 0.8 * it.full)
    }
    b.d('#d8f4ff', x + 6, y - 28, 1, 14)
    if (it.press && it.full === 1) {
      // A knob on its foot, now that there is something to press it for.
      const down = w.time < (it.pressed ?? -9) + 0.3 ? 1 : 0
      b.d(ink, x - 5, y - 9 + down, 10, 5)
      b.d('#c57351', x - 4, y - 8 + down, 8, 3)
      b.d('#ffcc87', x - 4, y - 8 + down, 8, 1)
    }
    socketAt(b, it, w)
  },
}

const kind = {
  ...jack,
  touchedBy: {...jack.touchedBy, key:true,bobbin:true},
  acceptsTool: (it,w,tool)=>tool === 'cable' ? !isFull(it,w) : !!it.press && isFull(it,w),
  always: true,
  layer: -2,
  start(it, w) {
    jack.start(it)
    it.full = isFull(it, w) ? 1 : 0
  },
  prompt(it, w) {
    if (!isFull(it, w)) return w.gear.tools.cable.offer(it, w.hero)
    return it.press ? 'Press' : null
  },
  use(it, w, h) {
    if (!isFull(it, w)) return w.gear.tools.cable.plug(it, h)
    it.pressed = w.time
    const goes = it.press(w, it.land)
    w.noise(goes ? 'switch' : 'knock', it.x, it.y - 10)
    return goes ? 'operate' : 'locked'
  },
  step(it, w, dt) {
    if (isFull(it, w)) {
      it.settled || jack.step(it, w, dt)
      it.full = 1
      it.charge = null
      return
    }
    jack.step(it, w, dt)
    if (it.fed) {
      if (!it.full) w.noise('spark', it.x, it.y - 30)
      it.full = Math.min(1, it.full + dt / fills)
      w.hold('hum', { id: it.id, pitch: it.full * 5, gain: 0.5, x: it.x, y: it.y })
    } else it.full = Math.max(0, it.full - dt / 4)
    if (it.full < 1) return
    done(w, it, { y: it.y - 20, sets: it.keep })
    const { cable } = w.gear.tools
    if (cable.holds(it)) cable.whistle(w.hero)
    w.noise('pop', it.x, it.y - 36)
    w.puff({
      x: it.x,
      y: it.y - 38,
      count: 8,
      spread: 60,
      vy: -60,
      life: 0.4,
      colors: ['#fff3bb', '#ffcc87'],
    })
  },
  light: (it) => (it.full > 0.2 ? { x: it.x, y: it.y - 20, radius: 60 * it.full } : null),
}

/**
 * `keep` the signal that is on for good once it is full, `press(w, land)` what its knob does from then on; it
 * answers whether anything moves.
 */
export const jar = ({ keep, press = null, ...more }) => ({
  ...socket({ takes: 'power', ...more }),
  kind,
  look,
  mouth,
  w: wide,
  h: tall,
  keep,
  press,
})
