import { ink } from '../furniture/piece.js'
import { hide, hole, homes } from './mail.js'

const R = Math.round

// Sent back twice, a letter makes a mouse run up the side of the case with a stamp, if she keeps still, and wait
// before the hole it belongs in.
const pace = 90
const mouse = {
  layer: 1,
  start(it) {
    it.gone = it.still = 0
    it.goal = null
  },
  step(it, w, dt) {
    if (!it.desk) hide(it, { desk: it.land.things.find((one) => one.name === it.at) })
    const { held, misses, words, pim } = it.desk
    const h = w.hero
    it.still = held && misses[held] > 1 && !h.vx && h.ground ? it.still + dt : 0
    if (!it.goal && it.still > 1.5 && Math.abs(h.x - it.x) < 220) {
      const to = it.land.things.find((one) => one.kind === hole && one.of === homes[held])
      hide(it, { goal: { who: held, x: to.x - 11, y: to.y } })
      it.ran = 0
      it.waits = 0
      if (!it.told) w.say(words.pim.mouse, pim)
      it.told = true
    }
    if (!it.goal) return
    const long = it.y - it.goal.y + it.goal.x - it.x
    const over = held !== it.goal.who || it.waits > 9
    if (!over && it.ran >= long) {
      if (!it.waits) w.noise('mouse', it.goal.x, it.goal.y, { volume: 0.35 })
      it.waits += dt
    }
    it.ran = Math.max(0, Math.min(long, it.ran + (over ? -1 : 1) * dt * pace))
    if (over && !it.ran) it.goal = null
  },
  paint(it, b, w, t) {
    if (!it.goal) return
    const { d } = b
    const up = Math.min(it.ran, it.y - it.goal.y)
    const [x, y] = [R(it.x + it.ran - up), R(it.y - up)]
    const climbs = it.ran < it.y - it.goal.y
    const put = (c, u, v, wide, high) => (climbs ? d(c, x + v, y - u - wide, high, wide) : d(c, x + u, y + v, wide, high)) // prettier-ignore
    const trot = w.reduced ? 0 : Math.floor(t * 8) % 2
    put(ink, -5, -6, 11, 6)
    put('#c5b6b1', -4, -5, 8, 4)
    put('#c5b6b1', 4, -4, 2, 2)
    put('#f0a6a0', 1, -7, 3, 2)
    put(ink, 3, -4, 1, 1)
    put('#f0a6a0', -9, -2, 5, 1)
    put('#f0a6a0', trot - 3, -1, 2, 1)
    put('#f0a6a0', 2 - trot, -1, 2, 1)
    // The stamp in its mouth.
    put('#fff3bb', 6, -6, 5, 5)
    put('#d9655a', 7, -5, 3, 3)
  },
}
export const mailMouse = (options) => ({ kind: mouse, w: 10, h: 8, free: true, ...options })
