import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { note } from '../../kit/parts/notes/note.js'
import { drawn } from '../../kit/text/pages.js'
import drawings from '../drawings.js'
import { lamp, wood } from '../look/colours.js'
import { murmurs, papers } from '../texts.js'
import { fresh, touchable } from './touchable.js'

// The small table in the room under the hill: a cloth over it, a radio on it, and something orange that
// looks out from under the cloth. Whoever lives here is out, and only just.
const ink = '#0e1226'
const R = Math.round
const [wide, high] = [38, 20]
const cloth = ['#fff3e4', '#d9cfd0', '#a79fb3', '#4f79b8']

const table = still(48, 34, ({ d }, w, h) => {
  const x = (w - wide) >> 1
  const top = h - high
  for (const u of [3, wide - 6]) {
    d(ink, x + u - 1, top + 3, 5, high - 3)
    d(wood[3], x + u, top + 3, 3, high - 4)
    d(wood[4], x + u, top + 3, 1, high - 4)
  }
  d(ink, x - 1, top - 1, wide + 2, 5)
  d(wood[4], x, top, wide, 3)
  // The cloth hangs over the front, with a blue seam and two folds.
  d(ink, x + 1, top - 1, wide - 5, 13)
  d(cloth[0], x + 2, top, wide - 7, 11)
  d(cloth[1], x + 2, top + 3, wide - 7, 8)
  for (const u of [9, 10, 21, 22]) d(cloth[2], x + u, top + 3, 1, 8)
  d(cloth[3], x + 2, top + 9, wide - 7, 1)
  for (let u = 3; u < wide - 6; u += 3) d(cloth[0], x + u, top + 11, 1, 1)
})

const standing = { layer: -2, paint: (it, b) => table(b.ctx, R(it.x), R(it.y) + 1) }

const set = still(26, 24, ({ d }, w, h) => {
  const [x, y] = [3, h]
  d(ink, x, y - 14, 20, 14)
  d(wood[2], x + 1, y - 13, 18, 12)
  d(wood[3], x + 1, y - 13, 18, 1)
  d(wood[1], x + 1, y - 2, 18, 1)
  // Cloth over the loudspeaker, and two knobs.
  d('#9f514b', x + 3, y - 11, 8, 8)
  for (let v = 0; v < 8; v += 2) d('#694459', x + 3, y - 11 + v, 8, 1)
  for (const v of [-10, -6]) {
    d(ink, x + 13, y + v, 4, 3)
    d(lamp[3], x + 14, y + v, 2, 1)
  }
  // A wire for an aerial, bent by somebody who knew better.
  d(ink, x + 17, y - 22, 1, 9)
  d(ink, x + 18, y - 24, 1, 4)
})

// Between two lines so long, in seconds: it is a programme for snails.
const pause = 16
const radio = touchable({
  word: 'turn',
  rest: 1.2,
  layer: -1,
  reach: 8,
  start: (it) => Object.assign(it, { next: 2, wait: 4 }),
  answer(it, w) {
    w.noise('tuning', it.x, it.y - 8)
    it.wait = 1.4
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > 190 || Math.abs(h.y - it.y) > 60) return
    w.hold('radio', { id: it.id, gain: 0.16 + 0.2 * fresh(it, w, 1.4), x: it.x, y: it.y, range: 200 })
    it.wait -= dt
    if (it.wait > 0 || w.line || !w.on(it.land, 'deadair/carrier')) return
    it.wait = pause
    w.say(murmurs.radio[it.next++ % murmurs.radio.length], it, { murmur: true })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    set(b.ctx, x, y)
    const talks = w.line?.it === it
    b.d(talks || fresh(it, w, 1.4) ? lamp[4] : lamp[2], x + 1, y - 2, 6, 1)
  },
})

/** Only its corner is to be seen, until she has pulled it out. */
const page = note({ id: 'page:crayon-7', lies: 'flat' })
const under = {
  ...page.kind,
  paint(it, b, w, t) {
    if (!w.kept(it) && w.meets(it)) corner(it, b, w, t)
  },
}
function corner(it, { d }, w, t) {
  const [x, y] = [R(it.x), R(it.y) - 9]
  const breath = w.reduced || t % 5 > 0.5 ? 0 : 1
  for (let v = 0; v < 7; v++) {
    d(ink, x - 8 + v, y + v, 15 - 2 * v, 1)
    if (v < 6) d(v < 2 ? lamp[3] : lamp[2], x - 7 + v, y + v, 13 - 2 * v, 1)
  }
  d('#c3513f', x - 3, y + 2, 5, 1)
  d('#5b6cb0', x - 1, y + 4 + breath, 2, 1)
}

const words = drawn(papers, drawings)

export const cellarTable = [
  at(147, 27, { kind: standing, id: 'table', w: wide, h: high, free: true }),
  at(147, 27, { kind: radio, id: 'radio', w: 20, h: 20, dx: -7, dy: -high, free: true }),
  at(147, 27, { ...page, kind: under, dx: 10, era: 'now' }),
  at(142, 27, note({ id: 'cups', leaves: words.cups, look: 'torn', lies: 'pinned', dx: -8 })),
]
