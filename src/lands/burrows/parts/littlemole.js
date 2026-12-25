import { ink } from '../../../art/brush.js'

const R = Math.round
const [fur, light, dark] = ['#6b5f8c', '#9b8cc0', '#443a63']
const wools = [
  '#a04a68',
  '#c57351',
  '#56685a',
  '#e8a95e',
  '#4a6b7c',
  '#9f514b',
  '#7fb6bd',
  '#6b5a8a',
  '#b3ab70',
]

/**
 * One of the small moles that come up wherever something is going on, 14 by 15 px with its foot at (x, y).
 * `n` chooses its cap, `step` counts its paces, `up` from 0 to 1 is how much of it looks out of the ground, `gaze`
 * lifts its nose, `blink` shuts its eyes, `paws` holds both up.
 */
export function littleMole(
  b,
  x,
  y,
  { n = 0, dir = 1, step = null, up = 1, gaze = 0, blink = false, paws = false } = {},
) {
  const [left, foot] = [R(x), R(y)]
  const seen = R(15 * up)
  if (seen < 1) return
  const top = foot - seen
  // Whatever is still under the ground is not drawn.
  const d = (tone, u, v, w = 1, h = 1) => {
    const tall = Math.min(h, foot - (top + v))
    if (tall > 0) b.d(tone, dir > 0 ? left + u : left - u - w + 1, top + v, w, tall)
  }
  const wool = wools[n % wools.length]
  d(ink, -6, 5, 12, 9)
  d(ink, -4, 1, 10, 13)
  d(fur, -5, 6, 10, 7)
  d(fur, -3, 4, 8, 9)
  d(light, -4, 6, 2, 4)
  d(dark, -4, 12, 9, 1)
  // A cap knitted by the same hand as everything here.
  d(ink, -4, 0, 9, 5)
  d(wool, -3, 1, 7, 3)
  d('#fff3bb', -5, 1, 2, 2)
  // Nose first, as with all of them.
  const v = 6 - R(2 * gaze)
  d(ink, 4, v - 1, 5, 4)
  d(fur, 4, v, 3, 2)
  d('#f39b9b', 7, v, 2, 2)
  if (blink) d(ink, 2, 6, 2, 1)
  else d('#fff3bb', 2, 5, 1, 2)
  if (paws) {
    d('#f39b9b', 4, 9, 3, 2)
    d('#f39b9b', 2, 10, 2, 2)
  } else d('#c06a78', 1, 9, 3, 2)
  const walk = step === null ? 0 : [0, 1, 0, -1][Math.floor(step) % 4]
  d('#c06a78', -4 + walk, 13, 3, 2)
  d('#c06a78', 1 - walk, 13, 3, 2)
}

/** A heap of loose earth it comes out of. */
export function heap({ d }, x, y, tall = 6) {
  const [u, v] = [R(x), R(y)]
  for (let n = 0; n < tall; n++) {
    const half = R(11 * Math.sqrt((n + 1) / tall))
    d(ink, u - half - 1, v - tall + n, 2 * half + 2, 1)
    d(n < 2 ? '#c57351' : n < 4 ? '#7a3f49' : '#5a2f4c', u - half, v - tall + n, 2 * half, 1)
  }
  d('#d6b28c', u - 4, v - 3, 2, 1)
  d('#d6b28c', u + 5, v - 2, 2, 1)
}
