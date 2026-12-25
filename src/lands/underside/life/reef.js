import { ink } from '../../../art/brush.js'
import { trinket } from '../parts/trinket.js'
import { there } from './plughole.js'
import { brass, cream, glass, rose } from './tones.js'

// Under the moon. What grows on the reef has never seen anybody but itself, and is curious.
const R = Math.round
const S = Math.sin

/** They have their arms out, and take them in when they are touched, one after the other. */
const anemones = {
  wide: 38,
  tall: 20,
  lasts: 3,
  prompt: 'Tickle',
  sound: 'giggle',
  stands(p) {
    for (const [x, tall] of [
      [4, 7],
      [15, 11],
      [28, 6],
    ]) {
      p(ink, x - 1, 0, 9, tall + 1)
      p(rose[1], x, 0, 7, tall)
      p(rose[2], x, 0, 2, tall)
    }
  },
  moves(p, { u, t, w }) {
    for (const [n, [x, tall]] of [
      [4, 7],
      [15, 11],
      [28, 6],
    ].entries()) {
      const shut = u === null ? 0 : there(Math.max(0, Math.min(1, u * 1.3 - n * 0.12)), 0.12)
      const long = R(8 * (1 - shut)) + 1
      for (let a = 0; a < 5; a++) {
        const sway = w.reduced ? 0 : 1.4 * S(t * 1.3 + a + n)
        for (let v = 0; v < long; v++)
          p(
            v > 5 ? cream : rose[3],
            x + a * 1.5 + R((a - 2) * v * 0.35 + (sway * v) / 7),
            tall + v,
            1,
            1,
          )
      }
    }
  },
}

/** One arm of it waves. The other four have been asked to wait. */
const starfish = {
  wide: 22,
  tall: 20,
  lasts: 2,
  prompt: 'Wave',
  sound: 'kiss',
  moves(p, { u, w }) {
    const wave = u === null ? 0 : w.reduced ? 0.4 : 0.5 * S(u * 25) * there(u, 0.15)
    for (let n = 0; n < 5; n++) {
      const a = Math.PI / 2 + (n * Math.PI * 2) / 5 + (n === 4 ? wave : 0)
      for (let r = 0; r < 10; r++) {
        const wide = Math.max(1, R(5 - r * 0.45))
        p(
          ink,
          11 + R(Math.cos(a) * r) - (wide >> 1) - 1,
          9 + R(S(a) * r) - (wide >> 1) - 1,
          wide + 2,
          wide + 2,
        )
      }
    }
    for (let n = 0; n < 5; n++) {
      const a = Math.PI / 2 + (n * Math.PI * 2) / 5 + (n === 4 ? wave : 0)
      for (let r = 0; r < 10; r++) {
        const wide = Math.max(1, R(5 - r * 0.45))
        p(
          r % 3 ? brass[2] : brass[3],
          11 + R(Math.cos(a) * r) - (wide >> 1),
          9 + R(S(a) * r) - (wide >> 1),
          wide,
          wide,
        )
      }
    }
    for (const x of [9, 13]) p(ink, x, 10, 1, 2)
  },
}

/** A shell with a small house in it. Whoever lives there has the lights on. */
const house = {
  wide: 20,
  tall: 16,
  lasts: 2.2,
  prompt: 'Knock',
  sound: 'knock',
  stands(p) {
    for (let j = 0; j < 13; j++) {
      const half = R(9 * Math.sqrt(1 - (j / 13) ** 2))
      p(ink, 10 - half - 1, j, 2 * half + 2, 1)
      p(glass[3], 10 - half, j, 2 * half, 1)
      if (j % 4 === 3) p(rose[3], 10 - half, j, 2 * half, 1)
    }
    p(ink, 6, 0, 8, 7)
    p(brass[1], 7, 0, 6, 6)
    p(brass[3], 11, 3, 1, 1)
  },
  moves(p, { u }) {
    p(ink, 13, 8, 4, 4)
    p(u !== null && u < 0.8 ? cream : brass[2], 14, 9, 2, 2)
    if (u === null) return
    // First the light, then the door, and then it is only somebody with a list.
    const open = there(u, 0.3)
    p(ink, 7, 0, R(6 * open), 6)
    if (open > 0.9) {
      p(rose[2], 8, 0, 4, 4)
      p(ink, 9, 2)
      p(ink, 11, 2)
      p(cream, 12, 1, 3, 4)
    }
  },
}

export const reef = [
  trinket({ id: 'anemones', col: 66.4, floor: 52, ...anemones }),
  trinket({ id: 'starfish', col: 72.2, floor: 52, ...starfish }),
  trinket({ id: 'shell-house', col: 64.4, floor: 51, ...house }),
]
