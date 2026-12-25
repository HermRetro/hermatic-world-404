import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { along } from '../../kit/parts/rides/rails.js'
import { bellPost, iron, sprite } from '../../kit/parts/rides/art.js'

// The ore bucket down to the seam. It hangs on a rope that has never been straight.
const R = Math.round
const up = 62

const inside = sprite(40, up + 4, ({ d, line }) => {
  line(ink, 4, 36, 19, 3, 4)
  line(ink, 35, 36, 20, 3, 4)
  line(iron.face, 5, 36, 20, 4, 2)
  line(iron.dark, 35, 36, 21, 4, 2)
  d(ink, 1, 35, 38, 10)
  d(iron.deep, 2, 36, 36, 9)
})
const shell = sprite(40, up + 4, ({ d }) => {
  for (let n = 0; n < 27; n++) {
    const half = R(19 - n * 0.24)
    d(ink, 20 - half - 1, 38 + n, 2 * half + 2)
    d(n > 21 ? iron.deep : iron.dark, 20 - half, 38 + n, 2 * half)
    d(iron.face, 20 - half, 38 + n, half)
  }
  d(ink, 0, 37, 40, 6)
  d(iron.face, 1, 38, 38, 4)
  d(iron.light, 1, 38, 38, 1)
  d('#8f62b8', 30, 47, 3, 9)
  d('#d9b8f2', 30, 47, 1, 5)
  for (const u of [6, 19, 32]) d(iron.light, u, 45, 2, 2)
})

const bucket = ride({
  w: 40,
  h: 48,
  word: 'Climb in',
  call: 'Pull',
  ring: 'creak',
  toot: 'knock',
  stance: 'stand',
  seat: { y: 5 },
  deck: { half: 15, up: 5 },
  pull: 0,
  cable: up,
  bore: { w: 82, h: 78 },
  run: 'chain',
  stride: 30,
  track(b, it, from, to) {
    along(it.line, from, to, ({ x, y }, s) => {
      b.d(ink, R(x) - 1, R(y) - up - 1, 4, 4)
      b.d(s % 14 < 7 ? '#a9a2c0' : '#605878', R(x), R(y) - up, 2, 2)
    })
  },
  paint: (it, b) => inside(b.ctx, R(it.x), R(it.y)),
  near(it, b) {
    shell(b.ctx, R(it.x), R(it.y))
    emit(b.ctx, it.x, it.y - 30, 40, 0x8f62b8, 0.4)
  },
  light: (it) => ({ x: it.x, y: it.y - 30, radius: 40 }),
  post: (b, end, it, w) => bellPost(b, end, w, -1, 40),
})

// While somebody lies on the lid the bucket hangs below it, and comes up as soon as there is room.
const [depth, rises] = [120, 0.7]
function sunken(it, b, paint) {
  if (!it.sunk) return paint()
  const { ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(it.x - 60, it.y - 200, 120, 200)
  ctx.clip()
  ctx.translate(0, R(it.sunk * depth))
  paint()
  ctx.restore()
}

export const skip = (options) => {
  const one = bucket(options)
  const { start, step, paint, near } = one.kind
  const kind = {
    ...one.kind,
    start(it, w) {
      start(it, w)
      it.sunk = w.meets(it) ? 0 : 1
    },
    step(it, w, dt) {
      const goal = it.s < 1 && !w.meets(it) ? 1 : 0
      if (it.sunk === 1 && !goal) w.noise('chain', it.x, it.y)
      it.sunk = goal || Math.max(0, it.sunk - dt / rises)
      step(it, w, dt)
    },
    paint: (it, b, w, t) => sunken(it, b, () => paint(it, b, w, t)),
    near: (it, b, w, t) => sunken(it, b, () => near(it, b, w, t)),
  }
  return { ...one, kind }
}
