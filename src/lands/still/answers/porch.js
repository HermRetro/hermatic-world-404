import { at } from '../../kit/place.js'
import { answer } from '../parts/answer.js'
import { brass, face, gold, ink, light, R, rim } from '../look/tones.js'
import { burst } from './draw.js'

// The Porch, the room with one chair, and the attic over all of it.

const bowl = answer({
  w: 16,
  h: 8,
  says: 'Fill',
  voice: ['ink-pour', 'lick'],
  // By the time the cat comes round it has always been filled already.
  draw(b, x, y, age) {
    if (age < 0) return
    b.d(rim, x - 6, y - 6, 12, 2)
    if (age < 0.6) b.d(rim, x, y - 30, 2, 24)
    if (age < 1) burst(b, x, y - 6, age, { n: 4, up: 7, wide: 16, floor: 5, tones: [rim], large: 1 })
  },
})

// They stood there until the belfry did.
const boots = answer({
  there: (t) => t < 34.6,
  w: 18,
  h: 16,
  says: 'Shake',
  voice: ['sand', 'thud'],
  draw(b, x, y, age, it) {
    const up = age >= 0 && age < 1.6 ? 9 : 0
    for (const u of [-8, 1]) {
      const v = u < 0 ? up : 0
      b.d(ink, x + u, y - 14 - v, 6, 14)
      b.d(ink, x + u, y - 5 - v, 9, 5)
      b.d(brass, x + u + 1, y - 13 - v, 4, 11)
      b.d(face, x + u + 1, y - 13 - v, 1, 11)
      b.d(brass, x + u + 5, y - 4 - v, 3, 2)
    }
    if (up)
      for (let n = 0; n < 5; n++)
        b.d('#f6e7bd', x - 6 + (n % 3), y - 10 + ((n * 4 + R(age * 20)) % 10), 1, 2)
    // Afterwards there is a little heap.
    if (it.times) b.d('#d5c3a4', x - 9, y - 1, Math.min(14, 4 + it.times * 2), 1)
  },
})

// A cord with a tassel. Far above it something rings, and after a moment something answers.
const pull = answer({
  w: 12,
  h: 40,
  says: 'Pull',
  voice: 'chain',
  lives(it, w) {
    if (it.touched === null || it.answered === it.times || w.time - it.real < 1) return
    it.answered = it.times
    w.noise(it.times % 3 ? 'girl-bell' : 'giggle', it.x, it.y - 120, { quiet: true })
  },
  draw({ d }, x, y, age) {
    const low = age >= 0 && age < 0.5 ? 6 : 0
    d(ink, x - 1, y - 80, 3, 46 + low)
    d('#a45658', x, y - 80, 1, 46 + low)
    d(ink, x - 3, y - 36 + low, 7, 9)
    d(gold, x - 2, y - 35 + low, 5, 7)
    d(light, x - 2, y - 35 + low, 5, 1)
  },
})

const cobweb = answer({
  w: 20,
  h: 60,
  says: 'Pluck',
  voice: ['line-twang', 'thread'],
  draw({ d, line }, x, y, age, it, w) {
    const [u, v] = [x + 8, y - 80]
    const sway = age < 0 || w.reduced ? 0 : R(3 * Math.exp(-age * 2) * Math.sin(age * 20))
    for (const [a, c] of [
      [-22, 0],
      [-17, 14],
      [-7, 21],
      [0, 23],
    ])
      line('#96747a', u, v, u + a, v + c, 1)
    for (const r of [7, 13, 19])
      for (let i = 0; i < r; i++) {
        const q = (i / r) * (Math.PI / 2)
        d('#a8937f', u - R(r * Math.cos(q)) + (r === 13 ? sway : 0), v + R(r * Math.sin(q)))
      }
  },
})

// ---- the attic

const garland = answer({
  w: 30,
  h: 34,
  says: 'Shake',
  voice: 'music-box',
  draw(b, x, y, age, it, w) {
    if (age < 0) return
    // Paper bells come out of the box, on a string that is longer than one thinks.
    const long = Math.min(5, Math.floor(age * 4) + 1)
    for (let n = 0; n < long; n++) {
      const sway = w.reduced ? 0 : R(2 * Math.sin(age * 5 + n))
      const [u, v] = [x + 9 + n * 9, y - 22 + R(5 * Math.sin((n / 5) * Math.PI))]
      b.d(ink, u - 8, v - 2, 9, 1)
      b.d(ink, u - 3 + sway, v - 1, 7, 8)
      b.d([light, '#a45658', gold][n % 3], u - 2 + sway, v, 5, 5)
      b.d(rim, u - 3 + sway, v + 5, 7, 1)
    }
  },
})

const sixthChair = answer({
  w: 30,
  h: 14,
  dx: 12,
  says: 'Poke',
  voice: ['click', 'wood'],
  draw({ d }, x, y, age) {
    if (age < 0) return
    const u = x + 8
    d(ink, u, y - 12, 3, 12)
    d(light, u + 1, y - 11, 1, 10)
    d(ink, u + 2, y - 7, 6, 3)
    d(rim, u + 2, y - 6, 5, 1)
    d(ink, u + 6, y - 5, 2, 5)
  },
})

export const inside = [
  at(125, 65, bowl),
  at(115, 65, boots),
  at(149, 65, pull),
  at(151, 65, { ...cobweb, reach: 6 }),
  at(110, 4, garland),
  at(104, 4, sixthChair),
]
