import { cream, ink } from '../../../art/brush.js'

// The bottle somebody gives her. While the words are said it is put on the table and pushed across to her side, and
// when she has it, it goes up to her hand. What she owns is a matter for the person who gives it.
const R = Math.round
const [waits, slides, lifts] = [0.3, 1.4, 0.7]

function bottle({ d }, x, y) {
  d(ink, x - 5, y - 9, 10, 9)
  d(ink, x - 3, y - 13, 6, 5)
  d('#234a83', x - 4, y - 8, 8, 7)
  d('#5b92c4', x - 4, y - 8, 2, 6)
  d(cream, x - 2, y - 6, 5, 3)
  d('#c57351', x - 2, y - 12, 4, 3)
  d('#ffcc87', x - 2, y - 12, 4, 1)
}

const smooth = (u) => u * u * (3 - 2 * u)

const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.host = it.land.things.find((one) => one.name === it.by)
    it.since = it.taken = null
  },
  step(it, w) {
    const owned = w.found.has(it.gives)
    // The last thing they say is what it is.
    const last = w.line && w.line === it.host.telling?.line && !w.line.rest.length
    const told = last && w.on(it.land, it.when) && !owned
    if (told) it.since ??= w.time
    else if (owned && it.since !== null) it.taken ??= w.time
    // She got up in the middle: it goes back, and is given another time.
    else if (!owned && !it.host.telling) it.since = null
    if (it.taken === null || w.time - it.taken < lifts) return
    it.since = it.taken = null
  },
  paint(it, b, w) {
    if (it.since === null) return
    const age = w.time - it.since
    if (age < waits) return
    const u = w.reduced ? 1 : Math.min(1, (age - waits) / slides)
    const [x, y] = [it.x + it.to * smooth(u), it.y - it.high]
    if (it.taken === null) return bottle(b, R(x), R(y))
    const h = w.hero
    const v = w.reduced ? 0 : smooth(Math.min(1, (w.time - it.taken) / lifts))
    bottle(b, R(x + (h.x - 6 - x) * v), R(y + (h.y - 20 - y) * v - 12 * Math.sin(v * Math.PI)))
  },
}

/**
 * `by` who gives it and `when` the signal that lets them, `gives` what she owns then, `high` the table over its foot,
 * `to` how far it is pushed, in pixels.
 */
export const gift = (options) => ({ kind, w: 10, h: 14, free: true, ...options })
