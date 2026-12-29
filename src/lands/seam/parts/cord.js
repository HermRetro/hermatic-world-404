import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { toward } from '../../kit/numbers.js'
import { act } from '../../kit/stance.js'
import { ink, wood } from '../look/tones.js'
import { dry } from './line.js'

// The lamp over the tank and its cord. It is the sun of the great sea: pulled once, it is night there, and every
// fish sleeps where it is. She only has to go away and it is day again.
const R = Math.round
const brass = ['#73463f', '#d6a066', '#ffcc87']

const arm = still(40, 66, ({ d, line }, w, h) => {
  // A round foot, a tall stem, and a neck that leans over the glass.
  d(ink, 22, h - 5, 18, 5)
  d(brass[1], 23, h - 4, 16, 3)
  d(brass[2], 23, h - 4, 16)
  line(ink, 31, h - 5, 31, 12, 4)
  line(brass[1], 31, h - 5, 31, 12, 2)
  line(ink, 31, 12, 18, 5, 4)
  line(brass[1], 31, 12, 18, 5, 2)
  // Its shade is green, as they are where people read.
  d(ink, 2, 6, 28, 11)
  for (let v = 0; v < 8; v++) {
    d('#1f6656', 9 - v * 0.8, 7 + v, 14 + v * 1.6)
    d('#3f8f6a', 9 - v * 0.8, 7 + v, 4 + v * 0.4)
  }
  d('#b7e3d0', 8, 8, 5)
  d(brass[1], 3, 15, 26, 1)
})

const kind = {
  always: true,
  layer: 1,
  reach: 3,
  touchedBy: { bobbin: true, key: true },
  toolPoint: (it) => ({ x: it.x + 4, y: it.y - 24 }),
  sign: { x: 0, y: -2 },
  start(it, w) {
    it.pulled = 0
    it.land.state.dusk = w.on(it.land, 'night') ? 1 : 0
  },
  step(it, w, dt) {
    const { land } = it
    const h = w.hero
    const night = !!w.on(land, 'night')
    it.pulled = Math.max(0, it.pulled - dt * 4)
    land.state.dusk = toward(land.state.dusk, night ? 1 : 0, dt * 1.4)
    const { left, right, top, bottom } = land
    if (night && (h.x < left || h.x > right || h.y < top || h.y > bottom)) w.set(land, 'night', false)
  },
  prompt: (it, w) => (w.here(it) ? 'Pull' : null),
  both: false,
  // Also with a book on her head: that is how one comes here.
  wants: () => null,
  use(it, w, h) {
    it.pulled = 1
    act(h, 'tilt')
    w.set(it.land, 'night', !w.on(it.land, 'night'))
    w.noise('switch', it.x, it.y - 30)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    arm(b.ctx, x, y)
    const lit = 1 - (it.land.state.dusk ?? 0)
    if (lit > 0) {
      b.ctx.globalAlpha = lit
      b.d('#fff3bb', x - 15, y - 50, 20, 2)
      b.ctx.globalAlpha = 1
      emit(b.ctx, x - 6, y - 40, 62, 0xffe2a0, 0.8 * lit)
    }
    // The bead hangs where a hand finds it.
    const down = R(it.pulled * 6)
    b.d(ink, x + 4, y - 50, 1, 24 + down)
    b.disk(ink, x + 4, y - 24 + down, 3)
    b.disk(wood.rim, x + 4, y - 24 + down, 2)
  },
}
export const cord = (options) => ({ kind, w: 26, h: 60, page: dry, free: true, ...options })
