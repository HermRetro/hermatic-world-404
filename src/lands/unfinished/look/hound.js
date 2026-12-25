import { cream, ink, peach } from '../../../art/brush.js'
import { limb, sided } from '../../kit/parts/creatures/art.js'

// The dog once it has ink. How long its legs are is decided when it is poured, everything else is the same dog.
const [coat, shade, belly] = ['#c57351', '#9f514b', '#e9c48a']
/** Its body from belly to back, in pixels. */
export const deep = 16

/** The line round it, from its belly at 0 upwards. The belly itself is open, `gap` is how it closes. */
export const line = [
  [-15, 0],
  [-18, -4],
  [-17, -14],
  [-23, -21],
  [-15, -16],
  [8, -16],
  [9, -23],
  [13, -29],
  [16, -26],
  [23, -23],
  [24, -18],
  [16, -15],
  [14, -4],
  [11, 0],
]
/** Where its nose is, on the same drawing. */
export const nose = [20, -23]

// First its rim, then itself.
/** @type {[string, number][]} */
const tones = [
  [ink, 1],
  [coat, 0],
]

function leg(d, x, from, to, swing, far) {
  const [thigh, paw] = far ? [shade, coat] : [coat, peach]
  const knee = [x - 1 + swing * 0.4, from + (to - from) * 0.5]
  const foot = [x + swing, to - 3]
  limb(d, ink, x - 1, from - 3, ...knee, 6)
  limb(d, ink, ...knee, ...foot, 5)
  limb(d, thigh, x, from - 3, knee[0] + 1, knee[1], 4)
  limb(d, thigh, knee[0] + 1, knee[1], foot[0] + 1, foot[1] - 1, 3)
  d(ink, foot[0] - 1, to - 4, 8, 4)
  d(paw, foot[0], to - 3, 6, 2)
}

/**
 * `y` is the floor under it, `legs` 0, 1 or 2 squares. `walk` turns while it goes, `wag` from -1 to 1, `down` while it
 * sits, `rest` with its eyes shut, `wet` one blue ear.
 */
export function hound(b, x, y, { dir = 1, legs = 0, walk = null, wag = 0, rest = false, wet = false }) {
  const d = sided(b, x, y - 16 * legs, dir)
  const foot = 16 * legs
  const swing = (n) => (walk === null ? 0 : Math.round(Math.sin(walk + n) * (3 + 3 * legs)))
  if (legs) {
    leg(d, -9, 0, foot, swing(0), true)
    leg(d, 11, 0, foot, swing(2.6), true)
  }
  // Tail, body, neck, head, each first in ink and then in colour.
  const tip = [-24, -21 + wag * 3]
  limb(d, ink, -16, -14, ...tip, 5)
  for (const [tone, grow] of tones) {
    d(tone, -17 - grow, -15 - grow, 32 + 2 * grow, 14 + 2 * grow)
    d(tone, -16 - grow, -1, 30 + 2 * grow, 1 + grow)
    d(tone, 7 - grow, -24 - grow, 9 + 2 * grow, 12 + 2 * grow)
    d(tone, 9 - grow, -28 - grow, 9 + 2 * grow, 11 + 2 * grow)
    d(tone, 16 - grow, -23 - grow, 8 + 2 * grow, 6 + 2 * grow)
  }
  limb(d, coat, -15, -13, tip[0] + 1, tip[1] + 1, 3)
  d(shade, -17, -5, 8, 5)
  d(belly, -8, -4, 19, 3)
  d(belly, 10, -13, 4, 9)
  d(peach, -15, -15, 22, 1)
  d(peach, 9, -28, 8, 1)
  d(peach, 17, -23, 6, 1)
  d(belly, 17, -19, 6, 2)
  d(ink, 21, -24, 4, 4)
  if (rest) d(ink, 14, -23, 4, 1)
  else {
    d(ink, 14, -25, 2, 3)
    d(cream, 14, -25)
  }
  d(ink, 7, -29, 5, 12)
  d(wet ? '#2f649c' : shade, 8, -28, 3, 10)
  if (legs) {
    leg(d, -14, 0, foot, swing(3.1), false)
    leg(d, 7, 0, foot, swing(5.7), false)
    return
  }
  for (const u of [-10, 12]) {
    d(ink, u - 1, -5, 11, 5)
    d(coat, u, -4, 9, 3)
    d(peach, u + 6, -4, 3, 2)
  }
}
