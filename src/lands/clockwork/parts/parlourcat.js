import { solid, colOf, rowOf, topOf } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { prints } from '../texts.js'

// The cat of the Parlour. When the room turns it does not fall: it refuses. Afterwards it lies on whatever is the
// floor by then, and has not woken up.
const R = Math.round
const ink = '#17101c'

const curled = still(30, 16, ({ d, disk }) => {
  disk(ink, 14, 9, 13, 7)
  disk('#c57351', 14, 9, 12, 6)
  disk('#ed965b', 12, 7, 9, 3)
  for (const u of [8, 13, 18]) d('#9f514b', u, 3, 2, 5)
  disk(ink, 22, 10, 6, 5)
  disk('#ed965b', 22, 10, 5, 4)
  for (const u of [18, 24]) {
    d(ink, u, 3, 4, 4)
    d('#ed965b', u + 1, 4, 2, 3)
  }
  d(ink, 20, 10, 2, 1)
  d(ink, 24, 10, 2, 1)
  d('#bf7161', 22, 12, 2, 1)
  d('#9f514b', 3, 13, 14, 2)
})

const kind = {
  layer: 1,
  reach: 10,
  both: true,
  first: () => -14,
  start(it) {
    it.room = it.land.things.find((one) => one.name === 'parlour')
    it.at = -99
    it.way = 1
    it.lain = null
  },
  prompt: (it) => (it.room.riders ? null : 'Stroke'),
  use(it, w) {
    it.at = w.time
    it.way = -it.way
    w.noise('purr', it.x, it.y)
    w.say(prints.parlourCat, it, { murmur: true })
    return 'operate'
  },
  step(it, w, dt) {
    const { room } = it
    if (room.riders) {
      // In the middle of the air, asleep.
      it.lain = null
      it.y += (room.cy + 4 - it.y) * Math.min(1, dt * 2)
      return
    }
    if (it.lain !== room.quarter) {
      it.lain = room.quarter
      it.floor = below(w, it.x, room.cy)
    }
    const far = it.floor - it.y
    it.y += Math.sign(far) * Math.min(Math.abs(far), 90 * dt)
    if (w.ticks % 600 === 0 && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 90) w.noise('snore', it.x, it.y, { volume: 0.25, pitch: 1.8 }) // prettier-ignore
  },
  paint(it, b, w, t) {
    const { ctx } = b
    const age = w.time - it.at
    const over = age < 0.5 && !w.reduced ? R(4 * Math.sin((age / 0.5) * Math.PI)) : 0
    ctx.save()
    ctx.translate(R(it.x), R(it.y) - over)
    ctx.scale(it.way, 1)
    const breath = !w.reduced && Math.sin(t * 1.6) > 0.3 ? 1 : 0
    curled(ctx, 0, 1 - breath)
    ctx.restore()
  },
}

function below(w, x, from) {
  for (let row = rowOf(from); row < rowOf(from) + 9; row++) if (w.plane.bitsAt(colOf(x), row) & solid) return topOf(row) // prettier-ignore
  return from + 80
}

export const parlourCat = (options) => ({ kind, era: 'now', w: 28, h: 14, free: true, ...options })
