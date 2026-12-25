import * as art from './art.js'
import { ride } from '../../ride.js'
import { footAt, openAt, surfaceFrom } from './path.js'
import { ink, violet, rose, peach, cream } from '../../../../art/brush.js'
import { prompts } from '../../../words.js'

const R = Math.round

const deepUnder = 30
const thin = 46

// The floor right above a place in the earth, or null when the earth is too thick to show anything.
function roofOf(w, x, y) {
  for (let v = y; v > y - thin; v -= 2) if (openAt(w, x, v)) return footAt(w, x, v, 6)
  return null
}

function heap(b, x, y, half, tall, cap) {
  for (let i = 0; i < tall; i++) {
    const w = R(half * Math.sqrt(1 - ((tall - i) / (tall + 1)) ** 2))
    b.d(ink, x - w - 1, y - tall + i, 2 * w + 2)
    b.d(i < tall * 0.45 ? '#8a5262' : '#533951', x - w, y - tall + i, 2 * w)
    if (i < 2) b.d(cap, x - w, y - tall + i, 2 * w)
    else b.d(rose, x - w, y - tall + i, 2)
  }
}

/**
 * A mole's tunnel. She crawls into a hill and scoots through the earth: from above only a bulge runs along,
 * from the side the burrow shows where it goes deep. Holding Up she looks out where the earth is thin.
 * Options: `to` (the other hill; points in between where it should go another way than straight), `from`,
 * `when`, `halfway`, `sets`.
 */
export const tunnel = ride({
  w: 30,
  h: 26,
  rooted: true,
  clings: true,
  word: prompts.crawlIn,
  stance: 'lie',
  bore: { w: 36, h: 27, open: true },
  hidden: true,
  bare: true,
  brisk: 1.15,
  pull: 0.2,
  run: 'dig',
  stride: 58,
  toot: 'mole',
  lay(it, w, points) {
    if (it.bore === undefined) it.bore = (x, y) => !openAt(w, x, y) && roofOf(w, R(x), R(y)) === null
    const line = [points[0]]
    for (let i = 1; i < points.length; i++) {
      const [a, z] = [points[i - 1], points[i]]
      const steps = Math.max(1, R(Math.abs(z.x - a.x) / 24))
      for (let n = i > 1 ? 0 : 1; n < steps; n++) {
        const u = n / steps
        const x = R(a.x + (z.x - a.x) * u)
        const y = R(a.y + (z.y - a.y) * u)
        // Under open ground it keeps just below the surface, wherever that goes.
        const floor = openAt(w, x, y) ? surfaceFrom(w, x, y, 90) : roofOf(w, x, y)
        line.push({ x, y: (floor ?? y) + deepUnder, bend: 24 })
      }
    }
    return [...line, points.at(-1)]
  },
  pace: (it, w, h, input) => (input.up && it.above !== null ? 0.5 : 1),
  aboard(it, w, h, input) {
    // Looked up every few pixels: the earth above does not change.
    const place = R(it.s / 4)
    if (place !== it.place) {
      it.place = place
      it.above = roofOf(w, R(it.x), R(it.y) - 8)
    }
    it.trip.hidden = it.above !== null || !it.line.at(it.s).ty
    it.peeks = !!input.up && it.above !== null
    if (it.above !== null && w.ticks % 10 === 0)
      w.puff({
        x: it.x,
        y: it.above - 6,
        wide: 10,
        count: 2,
        vy: -60,
        spread: 34,
        life: 0.5,
        gravity: 260,
      })
  },
  live(it, b, w) {
    const { trip } = it
    if (trip?.phase !== 'go' || w.rewinding) return
    // The bulge, and the earth settling behind it.
    for (const [behind, half, tall] of [
      [46, 8, 2],
      [30, 11, 4],
      [15, 14, 7],
      [0, 17, 11],
    ]) {
      const at = it.line.at(it.s - it.way * behind)
      const y = roofOf(w, R(at.x), R(at.y) - 8)
      if (y === null) continue
      const x = R(at.x)
      if (!behind && it.peeks) art.face(b, x, y - tall - 3, w.hero.dir)
      heap(b, x, y + 2, half, tall, peach)
      if (behind) continue
      b.tuft(x - 5, y - tall + 3, 4)
    }
  },
  post(b, end, it) {
    const out = end.which ? 1 : -1
    const side = out * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    const { x, y } = end
    heap(b, x - side * 3, y + 3, 29, 21, peach)
    heap(b, x + side * 22, y + 3, 13, 9, peach)
    // The hole, worn smooth, with a mat somebody put there.
    for (let i = 0; i < 17; i++) {
      const w = R(11 * Math.sqrt(1 - ((16 - i) / 17) ** 2))
      b.d(ink, x - w, y - 14 + i, 2 * w)
      if (i > 5) b.d('#1b1730', x - w + 2, y - 14 + i, 2 * w - 4)
    }
    b.d(ink, x - 13, y + 1, 26, 4)
    b.d('#a45658', x - 12, y + 2, 24, 2)
    for (let u = -10; u < 12; u += 4) b.d(peach, x + u, y + 2, 2, 1)
    // A spoon, for digging.
    const u = x + side * 21
    b.line(ink, u - 1, y - 21, u - 1, y - 4, 3)
    b.d('#a9a2c0', u, y - 14, 1, 11)
    b.disk(ink, u, y - 19, 4, 5)
    b.disk('#a9a2c0', u, y - 19, 3, 4)
    b.d(cream, u - 1, y - 21, 1, 3)
    b.d(violet, u + 1, y - 19, 1, 3)
  },
})
