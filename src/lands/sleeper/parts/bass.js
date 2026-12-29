import { cream, ink, peach } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { mention } from '../../kit/parts/notes/shared.js'

// A double bass that has paid for its place. Upright it fills the aisle from the floor to the rack; as long as
// nobody holds it, it leans against the wall, and there is room beside it.
const tall = 62
const half = 15
const strings = [0, 2, 4, 2]
const R = Math.round

const clear = (it, w) => {
  const h = w.hero
  return Math.abs(h.x - it.x) > half + 12 || h.y < it.y - tall || h.y > it.y + 30
}

const kind = {
  layer: 0,
  reach: 12,
  touchedBy: { fork: true, bobbin: true },
  start(it, w) {
    it.away = !w.meets(it)
    it.leans = !!it.free || it.alone(it, w)
    it.lean = it.leans ? 1 : 0
    it.leanV = it.hum = 0
    it.n = 0
  },
  step(it, w, dt) {
    it.away = !w.meets(it)
    if (it.away) return
    if (it.ticket) mention(it, w, it.ticket)
    it.hum = Math.max(0, it.hum - dt * 1.4)
    const leans = it.free || it.alone(it, w)
    // It never shuts anybody in: it waits until she is past.
    if (leans !== it.leans && (leans || clear(it, w))) {
      it.leans = leans
      w.call(leans ? 'creak' : 'knock', it.x, it.y - 30, it, 160)
      it.hum = 1
      if (leans) w.play(it, 0, { name: 'string', sound: 'pluck', up: tall, range: 120 })
    }
    if (w.reduced) it.lean = it.leans ? 1 : 0
    else spring(it, 'lean', it.leans ? 1 : 0, dt, 60, 9)
  },
  box: (it) =>
    it.leans || it.away
      ? null
      : { left: it.x - half, right: it.x + half, top: it.y - tall, bottom: it.y },
  prompt: (it) => (it.away ? null : 'Pluck'),
  use(it, w) {
    w.play(it, strings[it.n++ % strings.length], {
      name: 'string',
      sound: 'pluck',
      up: tall,
      over: 20,
    })
    it.hum = 1
    return 'operate'
  },
  paint(it, b, w, t) {
    if (it.away) return
    const { d, disk } = b
    const lean = Math.max(-0.1, Math.min(1.1, it.lean))
    // How far its middle is out at a height: the foot stays, the head goes over to the wall.
    const at = (v) => R(it.x + (it.free ? 14 : 22) * lean * (v / tall))
    const y = it.y
    d(ink, it.x - 1, y - 5, 3, 5)
    d('#8993ae', it.x, y - 5, 1, 4)
    const back = lean > 0.5
    const [wood, light, dark] = back
      ? ['#7d4650', '#98544e', '#543751']
      : ['#98544e', '#c0705a', '#603449']
    for (const [v, r, h] of [
      [31, 11, 9],
      [14, 14, 11],
    ]) {
      disk(ink, at(v), y - v - 1, r + 1, h + 1)
      disk(wood, at(v), y - v - 1, r, h)
    }
    d(wood, at(23) - 8, y - 27, 17, 8)
    disk(light, at(32) - 3, y - 34, 6, 5)
    disk(light, at(15) - 4, y - 17, 8, 6)
    for (const s of [-1, 1]) {
      const x = at(22) + s * 6
      d(ink, x, y - 27, 1, 9)
      d(ink, x + s, y - 28, 2, 1)
      d(ink, x - s, y - 18, 2, 1)
    }
    // Neck, scroll, pegs.
    for (let v = 38; v < tall - 5; v++) {
      d(ink, at(v) - 3, y - v - 1, 7, 1)
      d(dark, at(v) - 2, y - v - 1, 5, 1)
    }
    d(ink, at(tall) - 5, y - tall - 2, 10, 8)
    d(light, at(tall) - 4, y - tall - 1, 8, 5)
    d(wood, at(tall) - 1, y - tall, 4, 3)
    for (const v of [58, 53]) for (const s of [-6, 4]) d(peach, at(v) + s, y - v, 3, 2)
    // Bridge and strings, which shiver after a note.
    d(cream, at(19) - 5, y - 20, 11, 2)
    d(ink, at(8) - 3, y - 13, 7, 6)
    for (let v = 9; v < tall - 4; v++) {
      const shiver = w.reduced
        ? 0
        : R(1.4 * it.hum * Math.sin(t * 60 + v * 0.3) * Math.sin((v * 3.1) / tall))
      for (const u of [-2, 1]) d(cream, at(v) + u + shiver, y - v, 1, 1)
    }
    if (!it.ticket) return
    // Its ticket, tucked in.
    d(ink, at(42) - 7, y - 47, 12, 9)
    d('#e8dcc0', at(42) - 6, y - 46, 10, 7)
    d('#c75b55', at(42) - 5, y - 44, 7, 1)
    d('#7a4260', at(42) - 5, y - 42, 5, 1)
  },
}

/**
 * Its square is the one above the floor. `alone(it, w)` says when nobody holds it; a `free` one always leans
 * and is in nobody's way. `ticket` is what stands on the paper in its strings.
 */
export const bass = ({ alone = () => true, ticket = null, ...more }) => ({
  kind,
  w: 2 * half,
  h: tall,
  alone,
  ticket,
  ...more,
})
