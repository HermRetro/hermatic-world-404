import { collect } from '../../kit/text/pages.js'
import { cushion as card } from '../papers.js'
import { cols, rows } from '../tower/way.js'
import { spotAt } from './hers.js'
import { between, end } from '../tower/times.js'

// The Watch Room. Whoever sat here had to know the time without making any, so behind its flap time leaves her alone:
// she can walk about, and the tower stays where it is. Under the cushion something ticks. Once she has woken it, time
// goes by itself while she sits at the window, a second for a second, and the tower falls without her.
const R = Math.round
const [ink, dark, face, light, rim, plush, sheen] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#6e3345',
  '#a45658',
]
const room = { left: 1, right: 5.6, top: 21, bottom: 24 }
const seated = 0.4
// Before she looks out of the window she looks at it.
const first = 0.8

const inside = (land, h) => {
  const [left, top] = spotAt(land, room.left, room.top)
  const [right, bottom] = spotAt(land, room.right, room.bottom)
  return h.x > left && h.x < right && h.y > top && h.y <= bottom + 1
}

const kind = {
  always: true,
  layer: -2,
  reach: 12,
  touchedBy: { key: true },
  start: (it) => ((it.ticks = false), (it.beat = 0), (it.pressed = 0)),
  prompt: (it) => (it.ticks ? 'Still' : 'Lift'),
  use(it, w) {
    it.ticks = !it.ticks
    it.beat = 0
    w.noise(it.ticks ? 'ratchet' : 'latch', it.x, it.y - 6)
    if (w.found.has('page:' + card.id)) return 'operate'
    collect(w, card)
    w.read(card)
    return 'read'
  },
  step(it, w, dt) {
    const { state, kept } = it.land
    const h = w.hero
    const here = inside(it.land, h)
    it.pressed = here && Math.abs(h.x - it.x) < 12 ? 1 : 0
    state.ticking = here && it.ticks
    const beside = Math.abs(h.x - it.x) < 72 && Math.abs(h.y - it.y) < 18
    const last = kept.t >= end && (here || beside)
    if (last && !it.finished) w.noise('tick', it.x, it.y, { volume: 0.6 })
    it.finished = last
    if (!here) return void (it.ticks = false)
    state.alone = true
    if (!it.ticks || last) return
    it.beat += dt
    if (Math.floor(it.beat) > Math.floor(it.beat - dt))
      w.noise(Math.floor(it.beat) % 2 ? 'tick' : 'tock', it.x, it.y, { quiet: true })
    if (h.sit < seated || kept.t >= end) return
    state.hand = 1
    if (h.sit < first) return
    // Where it is, a little to this side of it, so that the gap is in the picture as well.
    const [x, y] = spotAt(it.land, between(cols, kept.t) + 10, between(rows, kept.t) + 9)
    w.glance(Math.max(x, h.x + 90), y, 0.3)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    window(b, x, y - 34, it.land.kept.t)
    // A shelf for the elbows, and the cushion, which is never quite still.
    b.d(ink, x - 15, y - 19, 31, 4)
    b.d(face, x - 14, y - 18, 29, 2)
    b.d(rim, x - 14, y - 18, 29, 1)
    const beats = it.ticks && !w.reduced ? Math.floor(it.beat * 2) % 2 : 0
    const slow = !it.ticks && !w.reduced && t % 1 < 0.12 ? 1 : 0
    const top = y - 7 + it.pressed * 2 + (it.pressed ? 0 : beats + slow)
    b.d(ink, x - 11, top, 23, y - top)
    b.d(ink, x - 12, top + 2, 25, y - top - 3)
    b.d(plush, x - 11, top + 2, 23, y - top - 3)
    b.d(sheen, x - 10, top + 1, 21, 2)
    b.d(rim, x - 8, top + 1, 6, 1)
    b.d(rim, x - 1, top + 2, 2, 2)
    for (const u of [-13, 12]) b.d(light, x + u, top + 3, 2, 2)
  },
}

const glass = 13
/** Round, with a brass rim, and in it the tower as small as it is from here. */
function window({ d }, x, y, t) {
  for (let v = -glass - 2; v <= glass + 2; v++) {
    const half = R(Math.sqrt((glass + 2.5) ** 2 - v * v))
    d(ink, x - half, y + v, 2 * half + 1, 1)
  }
  const wide = (v) => Math.floor(Math.sqrt(glass ** 2 - v * v))
  for (let v = -glass; v <= glass; v++) {
    const half = wide(v)
    d(rim, x - half, y + v, 2 * half + 1, 1)
    const tone = v > 9 ? dark : v > 4 ? light : v > -3 ? '#d99a5f' : '#8f4d49'
    d(tone, x - half + 1, y + v, 2 * half - 1, 1)
  }
  // Its three storeys, each where T says. A square of the land is less than half a pixel.
  const put = (col, row, w, h, tone) => {
    for (let v = 0; v < h; v++) {
      const at = R((row - 34) * 0.42) + v
      if (Math.abs(at) >= glass - 1) continue
      const half = wide(at) - 1
      const from = Math.max(-half, R((col - 44) * 0.36))
      const to = Math.min(half, R((col - 44) * 0.36) + w)
      if (to > from) d(tone, x + from, y + at, to - from, 1)
    }
  }
  put(26, 46, 9, 9, dark)
  if (t < 10.5) put(26, 36, 9, 4, face)
  put(26, t < 11.2 ? 26 : Math.min(36, 26 + (t - 11.2) * 2.1), 9, 4, ink)
  put(between(cols, t), between(rows, t), 9, 5, ink)
  put(between(cols, t) + 3, between(rows, t) + 5, 2, 1, rim)
}

export const cushion = () => ({ kind, id: 'cushion', w: 24, h: 8 })
