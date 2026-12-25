import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { bell, bellPost, chain, iron, sprite, wheel, wood } from '../../kit/parts/rides/art.js'

// The pit cage between the old trail and the shift. It is iron, older than anybody, and has a bell plate. One
// ring is up and two are down, whatever one does with the keys. Three rings are for people: then it stops
// beside a shelf in its shaft that is not a station, lets her step off, and goes on without her.
const [wide, tall] = [46, 58]
const R = Math.round
const [together, steps] = [5, 120]

function count(it, w, h, input) {
  if (input.use) it.rings = [...(it.rings ?? []).filter((at) => w.time - at < together), w.time]
  if (!it.shelf || (it.rings?.length ?? 0) < 3) return
  const { trip, shelf } = it
  if (Math.abs(it.y - shelf.y) > 3 || trip.phase !== 'go') return
  it.rings = []
  const spot = { ...shelf, halfway: true }
  Object.assign(trip, { phase: 'out', spent: 0, x: h.x, y: h.y, spot, stance: 'stand' })
  w.noise('settle', it.x, it.y)
}
const rung = (it) => it.rings?.length >= 3

const back = sprite(wide, tall, ({ d, line }) => {
  d(ink, 2, 2, wide - 4, tall - 4)
  d('#17193a', 3, 3, wide - 6, tall - 8)
  for (let u = 6; u < wide - 4; u += 6) d('#262a4c', u, 3, 1, tall - 8)
  line('#262a4c', 4, tall - 8, wide - 5, 5, 1)
})
const front = sprite(wide, tall, ({ d }) => {
  for (const u of [0, wide - 6]) {
    d(ink, u, 0, 6, tall)
    d(iron.dark, u + 1, 1, 4, tall - 2)
    d(iron.face, u + 1, 1, 2, tall - 2)
    d(iron.light, u + 1, 1, 1, tall - 2)
  }
  d(ink, 0, 0, wide, 7)
  d(iron.face, 1, 1, wide - 2, 5)
  d(iron.light, 1, 1, wide - 2, 1)
  // The bottom half is barred, so that nobody loses a boot.
  d(ink, 0, tall - 22, wide, 4)
  d(iron.face, 1, tall - 21, wide - 2, 2)
  d(iron.light, 1, tall - 21, wide - 2, 1)
  for (let u = 9; u < wide - 7; u += 7) {
    d(ink, u - 1, tall - 18, 3, 13)
    d(iron.dark, u, tall - 18, 1, 13)
  }
  d(ink, 0, tall - 6, wide, 6)
  d(wood.dark, 1, tall - 5, wide - 2, 4)
  d('#ffcc87', 1, tall - 5, wide - 2, 1)
})

/** `shelf` is where she stands after three rings: `{ x, y }` in the world. */
export const cage = ride({
  w: wide,
  h: tall,
  word: 'Step in',
  call: 'Ring',
  ring: 'bell',
  toot: 'bell',
  seat: { y: 5 },
  deck: { half: 21, up: 5 },
  pull: 0,
  bore: { w: 58, h: 66 },
  run: 'chain',
  stride: 34,
  aboard: count,
  // Three rings, and it goes slowly until the shelf is there.
  pace: (it) => (rung(it) && Math.abs(it.y - it.shelf.y) < steps ? 0.3 : 1),
  start(it, w) {
    const { x, y } = it.ends[0]
    const roof = surfaceFrom(w, x, y - 70, 60, -1)
    it.wheelY = roof === null ? y - 104 : Math.max(y - 104, roof + 14)
  },
  live(it, b) {
    chain(b, R(it.x), it.wheelY + 8, R(it.y) - tall - 8, it.travel)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    back(b.ctx, x, y)
    b.line(ink, x - 18, y - tall + 1, x, y - tall - 11, 5)
    b.line(ink, x + 18, y - tall + 1, x, y - tall - 11, 5)
    b.line(iron.face, x - 18, y - tall, x, y - tall - 11, 2)
    b.line(iron.dark, x + 18, y - tall, x, y - tall - 11, 2)
    bell(b, x + 12, y - tall + 18, 0, 6)
    emit(b.ctx, x - 10, y - 42, 64, 0x57c6d8, 0.7)
  },
  near(it, b) {
    front(b.ctx, R(it.x), R(it.y))
  },
  light: (it) => ({ x: it.x, y: it.y - 40, radius: 64 }),
  post(b, end, it, w) {
    bellPost(b, end, w, end.which ? 1 : -1, 36)
    if (end.which) return
    const [x, y] = [R(end.x), it.wheelY]
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 4, y - 6, x + side * 34, end.y + 3, 6)
      b.line(wood.dark, x + side * 4, y - 6, x + side * 34, end.y + 3, 4)
      b.line(wood.face, x + side * 4, y - 6, x + side * 34, end.y + 3, 1)
    }
    wheel(b, x, y, 13, it.travel / 13)
  },
})
