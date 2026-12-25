import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { pointAt } from '../look/dial.js'
import { beginning, end } from '../tower/times.js'
import { glowing, shown } from './clock.js'

// A standing clock with a square missing from its face. With its face whole again it is the one clock that can be
// set: she stands before it and turns the hand with Up and Down, always to the next long mark, and the tower goes there.
const R = Math.round
const [ink, dark, wood, face, light, pale] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#f6e7bd',
]
const step = 5
const eye = 56
const radius = 13
/** @param {any} w */
const mended = (w) => w.found.has('home:still-1')

const box = still(44, 84, ({ d, disk }) => {
  // The crown, the head with the dial, the long body with a window, the foot.
  for (let v = 0; v < 6; v++) {
    d(ink, 21 - v * 3 - 2, v, v * 6 + 6, 2)
    d(face, 21 - v * 3 - 1, v + 1, v * 6 + 4, 2)
  }
  d(ink, 1, 7, 42, 5)
  d(face, 2, 8, 40, 3)
  d(light, 2, 8, 40, 1)
  d(ink, 3, 12, 38, 32)
  d(wood, 4, 12, 36, 31)
  d(face, 4, 12, 3, 31)
  d(dark, 37, 12, 3, 31)
  disk(ink, 22, 28, radius + 2)
  disk(light, 22, 28, radius + 1)
  disk(pale, 22, 28, radius)
  d(ink, 1, 43, 42, 4)
  d(face, 2, 44, 40, 2)
  d(ink, 8, 47, 28, 29)
  d(wood, 9, 47, 26, 28)
  d(face, 9, 47, 2, 28)
  d(dark, 32, 47, 3, 28)
  d(ink, 14, 50, 16, 24)
  d('#3a2848', 15, 51, 14, 22)
  d(ink, 3, 75, 38, 9)
  d(wood, 4, 76, 36, 8)
  d(face, 4, 76, 36, 1)
  d(dark, 4, 82, 36, 2)
})

const body = {
  layer: -5,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    box(b.ctx, x, y)
    for (let n = 0; n < 48; n++) {
      const [c, s] = pointAt(n - 8)
      const long = n % 5 === 3
      if (n >= 8) for (let i = 0; i < (long ? 3 : 1); i++) mark(b, x, y, c, s, 11 - i)
    }
  },
}
const mark = (b, x, y, c, s, far) => b.d(dark, x + R(c * far), y - eye + R(s * far))

// What moves in it lies before the square that has come back.
const works = {
  layer: -3,
  reach: 8,
  prompt: (it, w) => (mended(w) ? 'Set' : null),
  use(it, w, h) {
    h.vx = 0
    it.aim = null
    it.held = false
    h.hold = {
      kind: 'winding',
      stance: 'crank',
      turn: 0,
      step: (her, input, dt) => (her.hold = holding(it, w, her, input, dt) ? her.hold : null),
    }
    w.noise('latch', it.x, it.y - eye)
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { kept } = it.land
    // The pendulum hangs askew for as long as the time stands.
    const swing = mended(w) ? Math.sin(Number(kept.t) * 5 + 0.6) : 0.9
    const u = x + R(swing * 4)
    b.line(light, x, y - 32, u, y - 18, 1)
    b.disk(ink, u, y - 16, 4)
    b.disk(light, u, y - 16, 3)
    if (!mended(w)) return
    const t = shown(it.land, w)
    const [c, s] = pointAt(Number(t))
    for (let i = -3; i < 11; i++) b.d(ink, x + R(c * i), y - eye + R(s * i), 2, 2)
    b.d(face, x - 1, y - eye - 1, 3, 3)
    glowing(b, it.land, w, x, y - eye, radius)
    emit(b.ctx, x, y - eye, 44, warm, 0.7)
    if (w.hero.hold?.kind === 'winding' && Math.abs(w.hero.x - it.x) < 40) arrows(b, x, y - eye, kept.t)
  },
}

// Two small arrows beside the face say what her hands can do.
function arrows(b, x, y, t) {
  for (const way of [-1, 1]) {
    const open = way < 0 ? t < end : t > beginning
    const strip = (v, tone, more) =>
      b.d(tone, x + 26 - v - more, y + way * (14 - v) - more, 2 * v + 1 + 2 * more, 1 + 2 * more)
    for (let v = 0; v < 5; v++) strip(v, ink, 1)
    for (let v = 0; v < 5; v++) strip(v, open ? light : dark, 0)
  }
}

/** Her hands on it. Answers whether they stay there. */
function holding(it, w, h, input, dt) {
  const { state, kept } = it.land
  const { t } = kept
  h.vx = h.vy = 0
  const lets = input.use && it.held
  it.held = true
  if (!w.footing(h) || input.jump || lets || input.left || input.right) return false
  h.dir = it.x < h.x ? -1 : 1
  if (it.aim === null) {
    if (input.up && t < end) it.aim = Math.min(end, Math.floor(t / step + 1.001) * step)
    else if (input.down && t > beginning)
      it.aim = Math.max(beginning, Math.ceil(t / step - 1.001) * step)
    it.last = null
    return true
  }
  // There, or something is in its way.
  if (Math.abs(t - it.aim) < 1e-6 || t === it.last) {
    w.noise(state.stuck ? 'clank' : 'tock', it.x, it.y - eye)
    it.aim = null
    return true
  }
  const fast = w.reduced ? 3 : 8
  state.hand = Math.max(-fast, Math.min(fast, (it.aim - t) / dt))
  if (it.last === null || Math.floor(t) !== Math.floor(it.last)) w.noise('tick', it.x, it.y - eye)
  it.last = t
  h.hold.turn = t / step
  return true
}

/** Stands on its square, five squares high, with the hole in its face. */
export const grandfather = () => [
  { kind: body, id: 'grandfather', w: 40, h: 84 },
  { kind: works, id: 'grandfather-works', w: 36, h: 80 },
]
/** Goes on the square in the middle of its face. */
export const missing = () => hole({ art: 'still-1', view: 'room' })
