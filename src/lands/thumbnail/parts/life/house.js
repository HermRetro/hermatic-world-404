import { cream, ink, peach } from '../../../../art/brush.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../../lighting/lights.js'
import { stand, walkTo } from '../../../kit/steer.js'
import { clear, squares } from '../dotted.js'

// Four squares go up and down the path over the hill and nobody has ever asked them what they are. Where the lamp
// of the great frame is on them, it is a house on two legs, somebody is at home, and it is late.
const R = Math.round
const speed = 26
const rests = 2.4
const hop = 270

const body = (d, down, lit, open) => {
  const y = -26 + down
  // Two legs with knees, and stockings.
  d(ink, -10, y + 1, 21, 17)
  d('#9c6244', -9, y + 2, 19, 15)
  d('#c98446', -9, y + 2, 4, 15)
  for (const v of [6, 11]) d('#84614f', -9, y + v, 19, 1)
  for (let n = 0; n < 8; n++) {
    d(ink, -13 + n, y + 2 - n, 27 - 2 * n, 2)
    if (n) d(n % 3 === 1 ? '#cf6a5d' : '#a45658', -13 + n + 1, y + 2 - n, 25 - 2 * n, 1)
  }
  d(ink, 4, y - 9, 5, 7)
  d('#84614f', 5, y - 8, 3, 6)
  d(ink, -7, y + 6, 8, 7)
  d(lit ? '#ffcc87' : '#3b4a73', -6, y + 7, 6, 5)
  d(ink, -4, y + 7, 1, 5)
  if (lit) d(cream, -6, y + 7, 2, 2)
  d(ink, 3, y + 7, 6, 11)
  d(open ? '#ffdf85' : '#5a3540', 4, y + 8, 4, 9)
  if (!open) d(peach, 6, y + 12, 1, 1)
}
const legs = (d, down, step) => {
  if (down > 6) return
  for (const [u, side] of [
    [-6, 1],
    [4, -1],
  ]) {
    const lift = step === side ? 3 : 0
    d(ink, u - 1, -10 + down, 5, 10 - down - lift)
    d('#ee9b68', u, -9 + down, 2, 7 - down - lift)
    d(ink, u - 1, -3 - lift, 7, 3)
    d('#ffcc87', u, -3 - lift, 5, 2)
  }
}

const kind = {
  layer: 1,
  reach: 14,
  start(it) {
    it.dir = 1
    it.wait = 1
    it.goes = false
    it.knocked = -99
    it.gait = 0
    it.leap = 0
  },
  prompt: () => 'Knock',
  use(it, w) {
    it.knocked = w.time
    w.noise('knock', it.x, it.y - 16)
    return 'operate'
  },
  step(it, w, dt) {
    const age = w.time - it.knocked
    it.goes = false
    if (it.leap) it.vx = it.leap
    if (!stand(w, it, dt)) return
    it.leap = 0
    // It sits down first, as houses do.
    if (age < 4.5) {
      if (age > 1 && !it.opened) {
        it.opened = true
        w.noise('opened', it.x, it.y - 10, { quiet: true })
      }
      return
    }
    it.opened = false
    it.wait -= dt
    if (it.wait > 0) return
    const [from, to] = it.path
    const goal = it.homeX + (it.dir > 0 ? to : from)
    it.goes = true
    it.gait += speed * dt
    if (!walkTo(w, it, goal, speed, dt, 4, 34) && !it.stopped) return
    // With such legs a step is no wall. It takes it with a hop, once.
    if (it.stopped === 'wall' && it.hopped !== Math.round(it.x)) {
      it.hopped = Math.round(it.x)
      it.vy = -hop
      it.leap = it.dir * speed * 2
      return w.noise('hop', it.x, it.y, { quiet: true })
    }
    it.hopped = null
    it.dir = -it.dir
    it.wait = rests
  },
  paint(it, b, w) {
    const age = w.time - it.knocked
    const down = age > 4.5 ? 0 : R(9 * Math.min(1, age * 3, (4.5 - age) * 3))
    const step = it.goes && !w.reduced ? (Math.floor(it.gait / 7) % 2 ? 1 : -1) : 0
    if (!clear(w, it)) {
      // Sitting down it has no legs, and walking one at a time.
      const feet = down > 4 ? [] : [['l.', 'll', '.l'][step + 1]]
      const rows = [step > 0 ? 'ab' : 'ba', 'cd', ...feet]
      return squares(b, rows, { a: '#a45658', b: '#cf6a5d', c: '#c98446', d: '#84614f', l: '#ee9b68' }, it.x, it.y, it.dir) // prettier-ignore
    }
    b.ctx.save()
    b.ctx.translate(R(it.x), R(it.y))
    legs(b.d, down, step)
    body(b.d, down + (step > 0 ? 1 : 0), age > 1.6, age > 1 && age < 3.6)
    b.ctx.restore()
    if (age > 1.6) emit(b.ctx, it.x - 4, it.y - 16 + down, 26, warm, 0.5)
  },
}
/** `path` how far it goes to either side of its home, in pixels. */
export const house = (options) => ({ id: 'house', kind, w: 20, h: 24, path: [-150, 190], ...options })
