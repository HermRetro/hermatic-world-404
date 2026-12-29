import { ink } from '../../../art/brush.js'
import { trinket } from '../parts/trinket.js'
import { there } from './plughole.js'
import { queue } from './crabs.js'
import { brass, cream, glass, rose } from './tones.js'

// A hall with one shower in it. The crabs have it most of the day.
const R = Math.round
const S = Math.sin

const bubbles = (p, u, x, y, count, high) => {
  for (let n = 0; n < count; n++) {
    const v = u * 1.7 - n * 0.09
    if (v <= 0 || v >= 1) continue
    const [bx, by] = [x + R(9 * S(n * 2.3 + v * 4)), y + R(high * v)]
    const r = 1 + (n % 3)
    p(glass[2], bx - r, by - r, 2 * r + 1, 2 * r + 1)
    p('#23585f', bx - r + 1, by - r + 1, 2 * r - 1, 2 * r - 1)
    p(cream, bx - r + 1, by + r - 1, 1, 1)
  }
}

/** A zinc tub with a drain for a mouth. */
const tub = {
  wide: 40,
  tall: 22,
  lasts: 2.4,
  prompt: 'Splash',
  sound: ['splash', 'bubble'],
  stands(p) {
    for (let j = 0; j < 15; j++) {
      const half = 14 + R(j * 0.35)
      p(ink, 20 - half - 1, j, 2 * half + 2, 1)
      p(glass[1], 20 - half, j, 2 * half, 1)
      p(glass[2], 20 - half, j, 5, 1)
      p(glass[0], 20 + half - 4, j, 4, 1)
    }
    p(ink, 0, 14, 40, 4)
    p(glass[3], 1, 15, 38, 2)
    p(glass[0], 7, 7, 26, 1)
  },
  moves(p, { u, t, w }) {
    // Foam, as in every tub that nobody owns up to.
    for (let n = 0; n < 7; n++)
      p(n % 2 ? cream : glass[3], 4 + n * 5, 17 + (w.reduced ? 0 : R(0.9 * S(t * 1.5 + n))), 6, 3)
    if (u !== null) bubbles(p, u, 20, 20, 12, 46)
  },
}

/** Soap. It has been stepped on before. */
const soap = {
  wide: 14,
  tall: 8,
  lasts: 2.2,
  layer: 1,
  prompt: 'Step',
  sound: 'slide',
  moves(p, { u, it }) {
    // Out from under her foot, against the wall, and home again.
    const way = it.times % 2 ? 1 : -1
    const far = u === null ? 0 : R(34 * S(Math.min(1, u * 1.15) * Math.PI) * way)
    p(ink, far, 0, 14, 7)
    p(rose[2], far + 1, 1, 12, 5)
    p(rose[3], far + 1, 4, 12, 2)
    p(rose[1], far + 4, 3, 6, 1)
    if (u !== null) bubbles(p, u, 7 + far, 6, 6, 26)
  },
}

/** The foot of the pipes. Whatever is knocked down here is answered at the other end of the hall. */
const pipe = {
  wide: 18,
  tall: 40,
  lasts: 2,
  prompt: 'Knock',
  sound: 'clank',
  touch: (it) => void (it.answered = 0),
  each(it, w) {
    const age = w.time - it.touched
    if (age > 2 || age < 0) return
    const beats = [0.7, 0.95, 1.2]
    if (it.answered < 3 && age > beats[it.answered]) {
      it.answered++
      w.noise('clank', it.x, it.y - 200, { volume: 0.4 })
    }
  },
  moves(p, { u }) {
    if (u === null) return
    // The knock runs up, one sleeve after the other.
    const v = Math.min(1, u * 3)
    p(cream, 4, R(220 * v), 10, 3)
    if (u > 0.34) {
      const n = Math.floor((u - 0.34) * 9)
      if (n < 3) for (const s of [-1, 1]) p(brass[3], 9 + s * (8 + 3 * n), 214, 3, 6)
    }
  },
}

/** A brush on a stick, for backs. It is stiff, and has opinions. */
const brush = {
  wide: 12,
  tall: 40,
  lasts: 1.4,
  prompt: 'Scrub',
  sound: 'scrape',
  stands(p) {
    p(ink, 1, 0, 10, 6)
    p(brass[1], 2, 1, 8, 4)
  },
  moves(p, { u }) {
    const lean = u === null ? 0 : R(4 * S(u * 25) * there(u, 0.2))
    for (let v = 0; v < 26; v++) p(brass[2], 5 + R((lean * v) / 26), 5 + v, 2, 1)
    p(ink, 1 + lean, 30, 10, 9)
    p(brass[1], 2 + lean, 34, 8, 4)
    for (let n = 0; n < 4; n++) p(cream, 2 + lean + n * 2, 30, 1, 4)
  },
}

export const showers = [
  trinket({ id: 'tub', col: 122.4, floor: 34, ...tub }),
  trinket({ id: 'back-brush', col: 125, floor: 34, ...brush }),
  trinket({ id: 'pipe-foot', col: 132.4, floor: 34, ...pipe }),
  trinket({ id: 'soap', before: 6, col: 135, reach: 10, touchedBy: { umbrella: true }, floor: 34, ...soap }),
  queue({ id: 'crabs' }),
]
