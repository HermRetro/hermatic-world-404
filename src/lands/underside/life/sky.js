import { ink } from '../../../art/brush.js'
import { trinket } from '../parts/trinket.js'
import { brass, cream, glass, rose } from './tones.js'

// The lamp on its boards, in the middle of the air: who keeps it has left his windmill and his mug.
const R = Math.round
const S = Math.sin

/** A paper windmill. The wind here comes from above and from below, by turns. */
const windmill = {
  wide: 18,
  tall: 34,
  lasts: 2.6,
  layer: 1,
  prompt: 'Blow',
  sound: 'puff',
  stands(p) {
    p(ink, 7, 0, 4, 25)
    p(brass[2], 8, 0, 1, 25)
    p(brass[1], 9, 0, 1, 25)
  },
  each(it, w, dt) {
    // Blown at, or fallen past, it runs and takes its time to stop.
    const h = w.hero
    const wind = Math.abs(h.x - it.x) < 130 && Math.abs(h.y - it.y) < 90 ? Math.abs(h.vy) / 40 : 0
    if (w.time - it.touched < 0.1) it.speed = 16
    it.speed = Math.max(it.speed ?? 0.6, Math.min(12, wind))
    it.speed = Math.max(0.6, it.speed - dt * 4)
    it.turn = ((it.turn ?? 0) + it.speed * dt) % (Math.PI * 2)
  },
  moves(p, { it, w }) {
    const turn = w.reduced ? 0.4 : (it.turn ?? 0)
    const tones = [rose[2], cream, glass[2], brass[3]]
    for (let n = 0; n < 4; n++) {
      const a = turn + (n * Math.PI) / 2
      for (let r = 1; r < 9; r++) {
        // Each wing is folded over to one side.
        const wide = r < 6 ? r * 0.5 : (9 - r) * 1.1
        for (let s = 0; s <= wide; s++)
          p(
            tones[n],
            8 + R(Math.cos(a) * r - Math.sin(a) * s),
            26 + R(Math.sin(a) * r + Math.cos(a) * s),
          )
      }
    }
    p(ink, 8, 26, 2, 2)
  },
}

/** Knocked at, the lamp has to look where it was. */
const post = {
  wide: 16,
  tall: 60,
  lasts: 1.5,
  layer: 1,
  prompt: 'Knock',
  sound: 'clank',
  moves(p, { u }) {
    if (u === null) return
    // Who had gone to sleep in it comes out, goes round it once, and goes in again.
    const a = u * Math.PI * 2 - Math.PI / 2
    const [x, y] = [8 + R(15 * Math.cos(a) * S(u * Math.PI)), 54 + R(9 * S(a * 2))]
    p(glass[3], x - 3, y + (R(u * 16) % 2), 3, 2)
    p(glass[3], x + 1, y + (R(u * 16) % 2), 3, 2)
    p(brass[1], x, y - 1, 1, 4)
  },
}

/** An enamel mug. It has been standing there for days, and it is still hot. */
const mug = {
  wide: 14,
  tall: 18,
  lasts: 1.6,
  prompt: 'Sip',
  sound: 'spoon',
  stands(p) {
    p(ink, 1, 0, 10, 10)
    p(cream, 2, 1, 8, 8)
    p(glass[2], 2, 8, 8, 1)
    p(rose[2], 2, 3, 8, 1)
    p(ink, 11, 3, 2, 5)
  },
  moves(p, { u, t, w }) {
    for (let n = 0; n < 2; n++) {
      const v = w.reduced ? 0.5 : (t * 0.4 + n / 2) % 1
      p(v > 0.6 ? glass[1] : glass[2], 4 + 3 * n + R(S(v * 8)), 11 + R(7 * v), 1, 2)
    }
    if (u !== null) p(cream, 5, 11 + R(22 * u), 2, 2)
  },
}

export const sky = [
  trinket({ id: 'windmill', col: 49.8, floor: 34, free: true, ...windmill }),
  trinket({ id: 'lamp-post', col: 53, floor: 34, free: true, ...post }),
  trinket({ id: 'sky-mug', col: 54.1, floor: 34, free: true, ...mug }),
]
