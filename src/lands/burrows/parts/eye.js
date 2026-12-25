import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { breathOf } from './breath.js'

const R = Math.round
// He lets go of his breath at so many seconds of it, and draws again when it begins anew.
const lets = 3.5
// So far she may be out of step, and so many halves of a breath it takes.
const [slack, halves] = [0.8, 6]
const [opens, looks, shuts] = [1.6, 7.2, 9]

// In his hand she cannot lie down, but she can wish to.
const isDown = (h) => (h.ride ? !!h.ride.down : h.low || h.sit > 0 || h.downFor > 0)
const easy = (u) => u * u * (3 - 2 * u)

/** How far it is open, `t` seconds after it began. */
const lidOf = (t) =>
  t < opens ? easy(t / opens) : t < looks ? 1 : t < shuts ? 1 - easy((t - looks) / (shuts - looks)) : 0

const kind = {
  always: true,
  layer: -2,
  start(it) {
    it.count = 0
    it.t = null
    it.was = false
    it.pressed = it.let = -99
    it.due = null
    it.lash = -99
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.t !== null) {
      it.t += dt
      if (it.t > shuts) it.t = null
      return
    }
    const down = isDown(h)
    if (down && !it.was) it.pressed = w.time
    if (!down && it.was) it.let = w.time
    it.was = down
    const on = it.near(h, w)
    if (!on) return void Object.assign(it, { count: 0, due: null, last: breathOf(w)?.t })
    const { t } = breathOf(w)
    const { last = t } = it
    it.last = t
    // The moment at which one of them turns round is looked at a little later, when she has had her time.
    if (last < lets && t >= lets) it.due = { at: w.time, down: true }
    else if (t < last) it.due = { at: w.time, down: false }
    const { due } = it
    if (!due || w.time < due.at + slack) return
    it.due = null
    const when = due.down ? it.pressed : it.let
    const right = down === due.down && Math.abs(when - due.at) <= slack + 0.05
    if (!right) return void (it.count = due.down && down ? 1 : 0)
    it.count++
    it.lash = w.time
    // Something under her notices, a little more each time.
    ring(w, it.land, h.x, h.y - 4, { from: 6, to: 16 + 9 * it.count, lasts: 1.3 })
    if (it.count % 2) w.noise('hum', h.x, h.y, { soft: true, pitch: 0.55 + 0.05 * it.count })
    if (it.count < halves) return
    it.count = 0
    it.t = 0
    w.noise('great-breath', it.x, it.y, { range: 1200 })
    w.glance(it.x + 20, it.y - 40, shuts - 1)
    done(w, it, { y: it.y - 20 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const turned = w.on(it.land, 'giant')
    const age = w.time - it.lash
    if (it.t === null) {
      // The lashes stir whenever she has been in step with him.
      if (turned || age > 0.7 || it.count === 0) return
      const v = w.reduced ? 1 : R(2 * Math.sin((age / 0.7) * Math.PI))
      for (const u of [-14, -5, 4, 13]) b.line('#5a2f4c', x + u, y + 8, x + u + 2, y + 13 - 2 * v, 2)
      return
    }
    const open = w.reduced ? (it.t > 0.4 && it.t < shuts - 0.4 ? 1 : 0) : lidOf(it.t)
    // After he has turned over it is the other one, and he looks round for her.
    if (turned) {
      b.disk('#5a2f4c', x, y, 27, 18)
      b.disk('#9f514b', x, y - 1, 26, 17)
      b.disk('#c57351', x - 1, y - 3, 23, 13)
    }
    const tall = R(14 * open)
    if (tall < 1) return
    b.disk(ink, x, y, 24, tall + 1)
    b.disk('#fff3dc', x, y, 22, tall)
    // The colour of deep water with a lamp in it, and she is in there, very small.
    const h = w.hero
    const [dx, dy] = [h.x - x, h.y - 17 - y]
    const far = Math.max(1, Math.hypot(dx, dy))
    const [u, v] = [x + R((8 * dx) / far), y + R((Math.min(4, tall / 3) * dy) / far)]
    const cut = Math.min(tall - 1, 12)
    if (cut < 2) return
    b.disk('#7a3f49', u, v, 12, cut)
    b.disk('#e08a4c', u, v, 11, Math.max(1, cut - 1))
    b.disk('#ffcf6d', u - 1, v - 1, 8, Math.max(1, cut - 4))
    b.disk(ink, u, v, 6, Math.max(1, cut - 5))
    if (cut > 8) {
      b.d('#d9655a', u - 1, v, 3, 3)
      b.d('#fff3bb', u - 1, v - 2, 3, 2)
      b.d('#ffffff', u - 5, v - 6, 3, 3)
      b.d('#ffffff', u + 4, v + 3, 1, 1)
    }
    // The lid comes down over it again from above.
    if (tall < 14) b.disk('#9f514b', x, y - tall - 2, 20, 3)
    emit(b.ctx, x, y, 90, '#ffb45e', 0.8 * open)
  },
}

/**
 * The eye that is towards her, as large as she is. Whoever breathes with him, down as he lets go and up as he
 * draws, three breaths in step, is looked at once, kindly. `near(h, w)` says from where he can feel that. Its square is
 * the middle of the lid.
 */
export const eye = ({ near, ...more }) => ({ kind, near, id: 'eye', w: 48, h: 30, free: true, ...more })
