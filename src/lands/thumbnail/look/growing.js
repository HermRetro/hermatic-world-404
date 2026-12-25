import { ink } from '../../../art/brush.js'

// What grows and lies on the hill where there is light to see it by.
const blossoms = [
  ['#fff3bb', '#ffcc87'],
  ['#e58f7e', '#fff3bb'],
  ['#97c8d0', '#fff3bb'],
  ['#d9a0b0', '#ffcc87'],
]

/** Long grass, flowers and seed heads on turf; moss and small stones on rock, splinters of glass on the blue. */
export function growing(b, s) {
  const { d } = b
  if (s.stuff === 1) return meadow(b, s)
  const x = s.x - 8 + Math.floor(s.chance() * 14)
  const y = s.floor(x - s.x + 8)
  const what = s.chance()
  if (s.stuff === 5) {
    if (what > 0.4) return
    const tall = 2 + Math.floor(s.chance() * 4)
    d(ink, x - 1, y - tall - 1, 4, tall + 1)
    d('#2f7f97', x, y - tall, 2, tall)
    d('#d6f0e0', x, y - tall, 1, 1)
    return
  }
  if (what < 0.16) {
    for (let n = 0; n < 6; n++) d(n % 2 ? '#7d7f49' : '#55603f', x + n * 2 - 6, y - 1 - (n % 3), 2, 2)
  } else if (what < 0.26) {
    d(ink, x - 3, y - 4, 7, 4)
    d('#5d4a55', x - 2, y - 3, 5, 3)
    d('#b0805a', x - 2, y - 3, 3, 1)
  } else if (what < 0.31) {
    d('#c9b18a', x, y - 5, 1, 5)
    d('#c57351', x - 2, y - 7, 5, 2)
    d('#ffcc87', x - 1, y - 7, 2, 1)
  }
}

function meadow({ d }, s) {
  for (let n = 0; n < 9; n++) {
    const u = Math.floor(s.chance() * 16)
    const x = s.x - 8 + u
    const y = s.floor(u)
    const tall = 3 + Math.floor(s.chance() ** 2 * 11)
    const lean = s.chance() < 0.5 ? 0 : 1
    d('#4d5d3c', x, y - Math.ceil(tall / 2), 1, Math.ceil(tall / 2) + 1)
    d(n % 3 ? '#a9a25a' : '#7d7f49', x + lean, y - tall, 1, Math.floor(tall / 2) + 1)
    if (tall > 8) d('#f0e39a', x + lean, y - tall - 1, 1, 2)
  }
  const what = s.chance()
  const u = 3 + Math.floor(s.chance() * 10)
  const [x, y] = [s.x - 8 + u, s.floor(u)]
  if (what < 0.3) {
    const [leaf, heart] = blossoms[Math.floor(s.chance() * blossoms.length)]
    const tall = 7 + Math.floor(s.chance() * 7)
    d('#55603f', x, y - tall, 1, tall)
    d('#7d7f49', x - 2, y - Math.floor(tall / 2), 2, 1)
    d(leaf, x - 1, y - tall - 2, 3, 3)
    d(leaf, x, y - tall - 3, 1, 5)
    d(heart, x, y - tall - 1, 1, 1)
  } else if (what < 0.38) {
    d('#7d7f49', x, y - 12, 1, 12)
    for (const [a, v] of [
      [-2, -14],
      [0, -15],
      [2, -14],
      [-3, -12],
      [3, -12],
      [-1, -13],
      [1, -13],
      [0, -11],
    ])
      d('#eef0dc', x + a, y + v, 1, 1)
  } else if (what < 0.46) {
    d(ink, x - 5, y - 5, 11, 6)
    d('#5d6a60', x - 4, y - 4, 9, 5)
    d('#a9b39a', x - 4, y - 4, 6, 1)
  }
}

/** Where a cave opens into the evening the wall behind it does not end in a cut: the rock comes round. */
export function mouths(b, s, k, { page }) {
  if (s.flags & (k.solid | k.air) || page !== 'now') return
  for (const side of [-1, 1]) {
    if (!s.is(side, 0, k.air)) continue
    const edge = side < 0 ? s.x - 8 : s.x + 7
    for (let v = 0; v < 16; v++) {
      const y = s.y + v
      const deep = Math.round(7 + 2.4 * Math.sin(y * 0.19) + 1.7 * Math.sin(y * 0.47 + 1))
      for (let u = 0; u < deep; u++) {
        const tone = u < 2 ? '#a06a55' : u < 4 ? '#5d4a55' : '#2c2a45'
        b.d(tone, edge - side * u, y, 1, 1)
      }
    }
  }
}
mouths.along = 1
mouths.across = 1
