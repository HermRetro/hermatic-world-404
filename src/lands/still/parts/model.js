import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'

// A small tower of wood that somebody has carved up here, with everything a tower has. It lies on its side. Set
// upright, it stands for ten seconds, and so do the seven outside. In it a black and white speck goes about, and
// does what she does.
const stands = 10
const R = Math.round
const [ink, dark, wood, face, light, rim] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#d99a5f',
  '#ffcc87',
  '#fff3bb',
]

const kind = {
  always: true,
  layer: 1,
  reach: 14,
  touchedBy: { bobbin: true, key: true },
  acceptsTool: (it) => !(it.land.state.whole > 0),
  start(it, w) {
    it.up = 0
    it.at = w.hero?.x ?? 0
    it.u = 0
  },
  step(it, w, dt) {
    const { state } = it.land
    state.whole = Math.max(0, (state.whole ?? 0) - dt)
    const goal = state.whole > 0 ? 1 : 0
    if (!goal && it.up === 1) w.noise('settle', it.x, it.y)
    it.up = w.reduced ? goal : Math.max(0, Math.min(1, it.up + (goal ? 4 : -2.5) * dt))
    // The speck goes where she goes, in its own measure.
    const h = w.hero
    it.u = Math.max(-5, Math.min(5, it.u + (h.x - it.at) / 16))
    it.at = h.x
  },
  // What is scratched into its foot can only be read as long as it stands.
  prompt: (it) => (it.land.state.whole > 0 ? 'Read' : 'Set up'),
  use(it, w) {
    if (it.land.state.whole > 0) {
      w.say([it.text], it)
      return 'read'
    }
    it.land.state.whole = stands
    w.noise('wood', it.x, it.y)
    done(w, it, { y: it.y - 20 })
    w.play(it, 4, { name: 'chime', up: 40, range: 300 })
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const h = w.hero
    const up = it.up > 0.6
    if (up) {
      // Three storeys, a hole in none of them.
      for (const [v, half, high] of [
        [0, 11, 14],
        [14, 9, 11],
        [25, 10, 13],
      ]) {
        b.d(ink, x - half - 1, y - v - high - 1, 2 * half + 2, high + 1)
        b.d(wood, x - half, y - v - high, 2 * half, high)
        b.d(face, x - half, y - v - high, 2, high)
        b.d(light, x - half, y - v - high, 2 * half, 1)
        b.d('#2f1f36', x - half + 3, y - v - high + 3, 2 * half - 6, high - 5)
      }
      b.d(ink, x - 6, y - 43, 12, 5)
      b.d(face, x - 5, y - 42, 10, 3)
      b.d(rim, x - 5, y - 42, 10, 1)
      b.d(rim, x - 1, y - 47, 2, 5)
      emit(b.ctx, x, y - 20, 50, warm, 0.8)
      for (const [u, long] of [
        [-8, 3],
        [-4, 5],
        [2, 2],
        [5, 3],
      ])
        b.d(light, x + u, y - 13, long, 1)
      if (w.kept(it)) candle(b, x, y - 2)
      speck(b, x + R(it.u), y - 1, h)
      return
    }
    // On its side, with the open front towards whoever lies down before it.
    b.d(ink, x - 21, y - 21, 42, 21)
    b.d(wood, x - 20, y - 20, 40, 19)
    b.d(face, x - 20, y - 20, 40, 2)
    b.d(light, x - 20, y - 20, 40, 1)
    for (const u of [-17, -4, 9]) b.d('#2f1f36', x + u, y - 16, 10, 12)
    b.d(dark, x + 20, y - 15, 5, 9)
    b.d(rim, x + 25, y - 11, 4, 1)
    if (w.kept(it)) candle(b, x + 13, y - 4)
    speck(b, x + R(it.u * 2.4), y - 4, h)
  },
}

// Since it has stood once there is light in its lowest storey, and the hole in the roof of the cave is no longer dark.
function candle(b, x, y) {
  b.d(ink, x - 1, y - 4, 3, 4)
  b.d(rim, x, y - 3, 1, 3)
  b.d(light, x, y - 5, 1, 2)
  emit(b.ctx, x, y - 6, 120, warm, 1)
}

// Black and white, two pixels wide. When she sits down it looks up.
function speck(b, x, y, h) {
  const low = h.sit > 0.4 || h.low
  b.d(ink, x - 1, y - (low ? 4 : 6), 3, low ? 4 : 6)
  b.d(low ? '#ffda9e' : rim, x + (low ? 0 : h.dir > 0 ? 1 : -1), y - (low ? 4 : 5), 1, 1)
  b.d(rim, x, y - 2, 1, 1)
}

/** `text` is what somebody has scratched into it. */
export const model = ({ text }) => ({ kind, id: 'model', text, w: 30, h: 24, free: false })
