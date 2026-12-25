import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { trinket } from '../parts/trinket.js'
import { there } from './plughole.js'
import { brass, cream, glass, plum } from './tones.js'

// A cabin that whistles to itself. Nobody has been seen going in, and for five minutes nobody has come out. On the
// old page its door is open: a chair is in it, and a whistle on a hook.
const R = Math.round
const S = Math.sin
const every = 15
// Three knocks, and three answers. The last of them is a light.
const answers = ['knock', 'hum', 'cough']

const notes = (p, x, y, u) => {
  for (let n = 0; n < 3; n++) {
    const v = u * 1.5 - n * 0.22
    if (v <= 0 || v >= 1) continue
    const [a, b] = [x + n * 5 + R(4 * S(v * 7)), y + R(26 * v)]
    p(ink, a - 1, b - 1, 5, 9)
    p(cream, a, b, 3, 2)
    p(cream, a + 2, b + 1, 1, 6)
  }
}

export const whistling = (where) =>
  trinket({
    id: 'cabin-knock',
    wide: 24,
    tall: 66,
    lasts: 2.2,
    layer: 1,
    era: 'now',
    prompt: 'Knock',
    sound: 'knock',
    touch: (it) => void (it.answered = false),
    each(it, w) {
      const h = w.hero
      const age = w.time - it.touched
      if (it.answered === false && age > 0.8) {
        it.answered = true
        w.call(answers[(it.times - 1) % 3], it.x, it.y - 30, it, 200)
      }
      // Left alone, whoever is in there whistles. Not while somebody is at the door.
      if (age < every || w.time - (it.blew ?? 0) < every) return
      if (Math.hypot(h.x - it.x, h.y - it.y) > 330) return
      it.blew = w.time
      w.noise('whistle', it.x, it.y - 30, { volume: 0.5 })
    },
    moves(p, { u, it, w }) {
      const since = (w.time - (it.blew ?? -99)) / 3
      if (since < 1) notes(p, 12, 34, w.reduced ? 0.6 : since)
      if (u === null || u < 0.35 || it.times % 3) return
      // The heart in the door has a light behind it for as long as a cough takes.
      p(brass[3], 9, 30, 6, 3)
      p(brass[3], 10, 28, 4, 2)
      p(cream, 11, 27, 2, 4)
    },
    ...where,
  })

/** The same door on the old page. */
export const whistle = (where) =>
  trinket({
    id: 'whistle',
    wide: 24,
    tall: 44,
    lasts: 6,
    layer: 1,
    era: 'then',
    prompt: 'Blow',
    stands(p) {
      p(ink, 2, 3, 20, 37)
      p(plum[0], 3, 4, 18, 35)
      p(plum[1], 3, 4, 18, 4)
      // His chair, and his hat on it.
      p(brass[1], 6, 4, 2, 17)
      p(brass[1], 6, 11, 10, 2)
      p(brass[1], 14, 4, 2, 7)
      p(cream, 8, 13, 8, 2)
      p(cream, 10, 15, 5, 3)
      p(brass[2], 17, 31, 1, 4)
    },
    touch(it, w) {
      it.heard = false
      w.call('whistle', it.x, it.y - 30, it, 900)
      ring(w, it.land, it.x, it.y - 30, { from: 5, to: 60, lasts: 1.2 })
    },
    each(it, w) {
      if (it.heard !== false || w.time - it.touched < 3.2) return
      it.heard = true
      // Far out, and from very deep down.
      w.noise('whale', it.x - 300, it.y + 200)
      done(w, it)
    },
    moves(p, { u, w }) {
      const swing = u === null || u > 0.4 || w.reduced ? 0 : R(2 * S(u * 60) * there(u * 2.5))
      p(ink, 15 + swing, 26, 5, 5)
      p(glass[3], 16 + swing, 27, 3, 3)
      if (u === null || u < 0.53) return
      // Its answer goes by over the sand, as wide as the room.
      const far = R((u - 0.53) * 420)
      for (const s of [-1, 1])
        for (let v = 0; v < 26; v += 2) p(cream, 12 + s * (30 + far + R(5 * S(v / 8))), v, 1, 1)
    },
    ...where,
  })
