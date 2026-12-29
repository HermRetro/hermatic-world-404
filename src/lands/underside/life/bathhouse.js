import { ink } from '../../../art/brush.js'
import { find } from '../parts/find.js'
import { trinket } from '../parts/trinket.js'
import { seat } from '../parts/seat.js'
import { there } from './plughole.js'
import { brass, cream, glass, plum, rose } from './tones.js'

// Everything in here is there twice and answers twice. The drawings stand in `look/twice.js`; what moves on them
// is drawn here, once for the floor and once for the ceiling.
const R = Math.round
const S = Math.sin
const both = (what, floor, face, more) => [
  trinket({ id: what, floor, ...more }),
  trinket({ id: what + '-over', face, ...more }),
]

const basin = {
  col: 124.125,
  reach: 0,
  asks: (it,w) => w.hero.x < it.x + 10 && it.prompt,
  wide: 30,
  tall: 58,
  lasts: 2.6,
  prompt: 'Turn on',
  sound: 'water',
  moves(p, { u }) {
    if (u === null) return
    p(glass[3], 19, 21, 2, 8)
    p(cream, 19, 22, 1, 3)
    for (let n = 0; n < 4; n++) p(cream, 14 + ((n * 5 + R(u * 40)) % 12), 21 + (n % 2), 2, 1)
    // In the mirror there is somebody. She stands the other way up.
    if (u < 0.15 || u > 0.85) return
    p(ink, 10, 40, 10, 11)
    p(cream, 11, 43, 8, 6)
    p(ink, 13, 45, 1, 2)
    p(ink, 17, 45, 1, 2)
    p(rose[2], 9, 43, 2, 5)
    p(rose[2], 19, 43, 2, 5)
  },
}

/** The cabin that is shut. Somebody has been changing in there for years. */
const cabin = {
  col: 136.3,
  wide: 26,
  tall: 56,
  lasts: 1.9,
  prompt: 'Knock',
  sound: 'knock',
  touch: (it) => void (it.answered = false),
  each(it, w) {
    if (it.answered !== false || w.time - it.touched < 0.7) return
    it.answered = true
    w.call(it.times % 3 ? 'knock' : 'sneeze', it.x, it.y - it.h / 2, it, 160)
  },
  moves(p, { u, it }) {
    if (u === null || u < 0.3) return
    // A light behind the louvres, and at the third knock a hand with a sock comes over the door.
    for (let j = 0; j < 7; j += 2) p(brass[3], 5, 11 + j * 3, 16, 1)
    if (it.times % 3) return
    const up = R(11 * there((u - 0.3) / 0.7, 0.25))
    p(ink, 6, 52, 7, up)
    p(rose[3], 7, 52, 5, Math.max(0, up - 1))
    if (up < 6) return
    p(ink, 11, 48 + up, 9, 5)
    p(glass[2], 12, 49 + up, 7, 3)
    p(glass[3], 17, 45 + up, 3, 6)
  },
}

/** The hands stand still, the pendulum does not. Both clocks strike when one of them is asked. */
const clock = {
  col: 145.5,
  wide: 22,
  tall: 66,
  lasts: 2.2,
  prompt: 'Ask',
  touch(it, w) {
    w.call('clock', it.x, it.y - 40, it, 240)
    const other = find(it, it.name === 'clock' ? 'clock-over' : 'clock')
    other.touched = w.time + 0.5
  },
  each(it, w) {
    const age = w.time - it.touched
    if (age < 0 || age > 1.8) return void (it.struck = 0)
    const n = 1 + Math.floor(age / 0.6)
    if (n !== it.struck && it.struck !== undefined) w.noise('clock', it.x, it.y - 40, { volume: 0.6 })
    it.struck = n
  },
  moves(p, { u, t, w }) {
    const swing = w.reduced ? 0 : R(2.4 * S(t * 2.6))
    p(plum[0], 7, 8, 8, 28)
    for (let v = 0; v < 20; v++) p(brass[2], 10 + R((swing * (20 - v)) / 24), 14 + v, 1, 1)
    p(brass[3], 8 + swing, 10, 5, 5)
    p(cream, 9 + swing, 13, 2, 1)
    if (u === null || (u * 6) % 1 > 0.6) return
    // Struck: two short lines on either side of its face.
    for (const x of [-4, 24]) for (const v of [44, 50, 56]) p(cream, x, v, 3, 1)
  },
}

const count = 8
const rail = 4 + (count / 2) * 9
/** The spare towels on the ceiling. Somebody has folded all of them, and nobody has come. */
const towels = {
  wide: rail,
  reach: 2,
  tall: 14,
  lasts: 1.8,
  prompt: 'Stroke',
  sound: 'cloth',
  stands(p) {
    p(ink, 0, 0, rail, 3)
    p(brass[1], 0, 1, rail, 1)
    for (let n = 0; n < count / 2; n++)
      for (const v of [0, 1]) {
        const x = 2 + n * 9
        p(ink, R(x) - 1, 3 + v * 5, 9, 5)
        p(n % 2 ? glass[3] : glass[2], R(x), 3 + v * 5, 7, 4)
        p(cream, R(x), 6 + v * 5, 7, 1)
        p(rose[2], R(x) + 5, 3 + v * 5, 1, 4)
      }
  },
  moves(p, { u, it, w }) {
    // The nearest of them comes undone, thinks about it, and folds itself up again.
    if (u === null) return void (it.n = null)
    it.n ??= Math.max(0, Math.min(count / 2 - 1, R((w.hero.x - it.x + rail / 2 - 6) / 9)))
    const open = R(13 * there(u, 0.3))
    const x = R(2 + it.n * 9)
    p(ink, x - 1, 13, 9, open + 1)
    p(glass[3], x, 13, 7, open)
    if (open > 6) p(rose[2], x, 9 + open, 7, 1)
  },
}

const stool = {
  wide: 24,
  tall: 12,
  high: 9,
  creaks: 'wood',
  stands(p) {
    for (const x of [3, 18]) {
      p(ink, x - 1, 0, 5, 8)
      p(glass[1], x, 0, 3, 8)
    }
    p(ink, 0, 6, 24, 5)
    p(glass[2], 1, 7, 22, 3)
    p(glass[3], 1, 9, 22, 1)
  },
}

export const bathhouse = [
  both('basin', 15, 4, basin),
  both('cabin-door', 15, 4, cabin),
  both('clock', 15, 5, clock),
  trinket({ id: 'towels', col: 153, face: 5, ...towels }),
  seat({ id: 'bath-bench', col: 142, floor: 15, ...stool }),
  seat({ id: 'bath-bench-over', col: 142, face: 5, ...stool }),
]
