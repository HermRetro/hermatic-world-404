import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { eye, px, py } from '../look/places.js'
import { named } from './house.js'

// The great round window by the stair. Whoever knocks leaves the print of a hand on it, and on another day there is a
// second one beside it on the inner side, a square and a half wide.
const R = Math.round
const nights = [1, 2, 3]
// Where hers is, and where both are in the end.
const places = { hers: [eye.x + 30, eye.y - 18], his: [eye.x + 4, eye.y - 26], last: [eye.x - 40, eye.y + 26] } // prettier-ignore

function hand(b, x, y, size, fingers, tone, wide = 1) {
  b.disk(tone, x, y, 3 * size, 2.6 * size)
  for (let n = 0; n < fingers; n++) {
    const a = -Math.PI / 2 + (n - (fingers - 1) / 2) * 0.5 * wide
    for (let r = 3; r < 6.4; r += 0.5)
      b.disk(tone, x + Math.cos(a) * r * size, y + Math.sin(a) * r * size, Math.max(0.6, size * 0.62))
    if (fingers === 4) b.disk(tone, x + Math.cos(a) * 6.6 * size, y + Math.sin(a) * 6.6 * size, size)
  }
  // The thumb.
  if (fingers === 4 && size < 2) return
  b.disk(tone, x - 4.2 * size, y + 0.6 * size, size * 0.8)
}

const kind = {
  touchedBy:{bobbin:true,key:true},
  layer: -3,
  reach: 10,
  sign: { rise: 72 },
  start(it, w) {
    it.times = nights.filter((n) => w.on(it.land, 'knock-' + n)).length
    // What has happened since she was here last.
    it.aged = it.times
    it.visit = w.visits(it.land.id)
    it.at = -99
    it.today = null
  },
  prompt: (it, w) => (w.time - it.at > 1 ? 'Knock' : null),
  use(it, w, h,tool) {
    if(tool) h=it
    it.at = w.time
    it.hit = [h.x, h.y - 22]
    w.call('knock', h.x, h.y - 20, it, 400, { sound: 'glass-tap' })
    const newt = named(it.land, 'newt')
    // Somebody comes and looks, if there is water enough to come in.
    if (!newt.errand && it.land.kept[newt.where] > 0) {
      const x = newt.where === 't' ? px(56) : px(86)
      newt.errand = { to: [x, py(50)], gaze: 6, pace: 130 }
    }
    if (it.today !== null || it.times >= 3) {
      if (it.times >= 3) it.answer = w.time + 1.1
      return 'operate'
    }
    it.today = it.times++
    w.set(it.land, 'knock-' + it.times, true, true)
    if (it.times > 1) it.answer = w.time + 1.4
    if (it.times === 3) done(w, it, { x: h.x, y: h.y - 24 })
    return 'operate'
  },
  step(it, w) {
    const now = w.visits(it.land.id)
    if (now !== it.visit) {
      it.visit = now
      it.aged = it.times
      it.today = null
    }
    if (it.answer && w.time > it.answer) {
      // From inside, and slower.
      it.answer = null
      w.noise('muffled', eye.x, eye.y)
      it.back = w.time
    }
  },
  paint(it, b, w) {
    const since = w.time - it.at
    if (since < 1.2 && !w.reduced)
      for (const r of [since * 60, since * 60 - 12])
        if (r > 2) for (let n = 0; n < 14; n++) b.d('#a5f3ee', it.hit[0] + r * Math.cos(n * 0.449), it.hit[1] + r * Math.sin(n * 0.449), 2, 1) // prettier-ignore
    const { hers, his, last } = places
    if (it.times) hand(b, ...hers, 1.3, 5, '#7fc4c0')
    if (it.aged >= 1) hand(b, ...his, 3.2, 4, '#2f7f7a', 1.15)
    // It has been trying to do hers.
    if (it.aged >= 2)
      for (let n = 0; n < 9; n++)
        b.disk('#3d8f88', hers[0] + 15 * Math.cos(n * 0.7), hers[1] + 13 * Math.sin(n * 0.7) - 2, 2)
    if (it.aged >= 3) {
      hand(b, last[0] + 26, last[1] + 4, 1.3, 5, '#7fc4c0')
      hand(b, ...last, 3.2, 4, '#2f7f7a', 1.15)
    }
    const { back } = it
    if (back && w.time - back < 1.6) emit(b.ctx, his[0], his[1], 60, '#5fb7a2', 0.7)
    // Somebody from the open water lies there too, on the other side of everything.
    if (!w.on(it.land, 'other') || !it.aged) return
    const x = R(eye.x - 30 + (w.reduced ? 0 : Math.sin(w.time * 0.2) * 14))
    b.disk('#0b2430', x, eye.y + 62, 34, 9)
    b.disk('#ffcc87', x + 20, eye.y + 58, 3, 2)
    b.d('#0b1f2c', x + 18, R(eye.y) + 58, 5, 1)
  },
}
/** Knocked at from the stair, wherever she stands before it. */
export const handprints = (more = {}) => ({
  kind,
  id: 'round-window',
  w: 150,
  h: 170,
  free: true,
  ...more,
})
