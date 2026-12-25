import { ink } from '../../../art/brush.js'

// Reeds, sedge, hanging moss and the twigs of the nest. Reeds stand in shallow water and at every edge of it.
const R = Math.round
const [left] = [-525]
const reed = ['#16262f', '#27443f', '#44634f', '#6f8a5e', '#a9b27a']

function stalk(b, x, foot, tall, bend, tone, head) {
  for (let v = 0; v < tall; v++) {
    const u = x + bend * (v / tall) ** 2
    b.d(tone, u, foot - v, v < tall * 0.6 ? 2 : 1, 1)
  }
  if (!head) return
  const u = R(x + bend)
  b.d(ink, u - 2, foot - tall - 9, 4, 13)
  b.d('#694459', u - 1, foot - tall - 8, 2, 11)
  b.d('#9f514b', u - 1, foot - tall - 8, 1, 11)
  b.d(reed[3], u, foot - tall - 13, 1, 5)
}

// How thick and how high they grow, by the column of the land: a wood of them round the carousel.
const beds = [
  [18, 36, 0.35, 60],
  [37, 62, 0.95, 150],
  [77, 88, 0.9, 130],
  [106, 113, 0.5, 60],
  [276, 283, 0.35, 34],
  [303, 334, 0.55, 62],
  [232, 240, 0.4, 40],
]

/** Reeds, from the surface of the water up. */
export function reeds(b, s, k) {
  if (!(s.flags & k.water) || !s.is(0, -1, k.air)) return
  const col = s.col - left
  const bed = beds.find(([from, to]) => col >= from && col <= to)
  if (!bed) return
  const [, , thick, high] = bed
  for (let n = 0; n < 4; n++) {
    if (s.chance() > thick) continue
    const tall = high * (0.45 + 0.55 * s.chance())
    const tone = reed[Math.min(3, Math.floor(s.chance() * 3.2))]
    stalk(
      b,
      s.x - 8 + n * 4 + s.chance() * 3,
      s.y + 12,
      tall,
      (s.chance() - 0.4) * 22,
      tone,
      s.chance() < 0.3,
    )
  }
}
reeds.along = 11
reeds.across = 3

/** What grows on a floor of peat: sedge, and a cattail at the water's edge. */
export function sedge(b, s, k) {
  if (s.stuff !== 1) return
  const lit = s.is(0, -1, k.air)
  // Low blades everywhere, and taller ones where there is sky over them.
  for (let u = s.chance() * 3; u < 16; u += 2 + s.chance() * (lit ? 3 : 9)) {
    const high = 2 + s.chance() * (lit ? 5 : 3)
    b.d(reed[2 + Math.floor(s.chance() * 2.4)], s.x - 8 + u, s.floor(u) - high, 1, high + 1)
  }
  if (!lit || s.chance() > 0.3) return
  const u = s.chance() * 14
  for (let n = 0; n < 3; n++)
    stalk(
      b,
      s.x - 8 + u + n * 3,
      s.floor(u) + 2,
      10 + s.chance() * 16,
      (n - 1) * 5,
      reed[2 + (n % 2)],
      false,
    )
}

/** Moss that hangs down where rock ends over open air or a cave. */
export function moss(b, s) {
  if (s.stuff !== 1 || s.chance() > 0.4) return
  for (let n = 0; n < 4; n++) {
    const u = s.chance() * 15
    const long = 5 + s.chance() * 15
    b.d(reed[1], s.x - 8 + u, s.roof(u) - 1, 2, long)
    b.d(reed[2], s.x - 8 + u, s.roof(u) - 1, 1, long * 0.7)
  }
}

/** The nest is no floor of planks: branches as thick as an arm, laid across each other for years. */
export function twigs(b, s) {
  const [col, row] = [s.col - left, s.row + 20]
  if (row < 8 || row > 11 || col < 216 || col > 229) return
  const tones = ['#2d2c3d', '#4a4450', '#5f5455', '#6d6262', '#978677']
  b.d('#1d1d31', s.x - 8, s.y, 16, 16)
  for (let n = 0; n < 9; n++) {
    const [u, v] = [s.x - 12 + s.chance() * 16, s.y + 1 + s.chance() * 14]
    const [long, rise] = [12 + s.chance() * 16, (s.chance() - 0.5) * 13]
    const tone = tones[Math.min(4, Math.floor(n * 0.6))]
    b.line('#1d1d31', u, v + 2, u + long, v + rise + 2, 3)
    b.line(tone, u, v, u + long, v + rise, 2)
  }
  if (s.open(0, -1)) b.d('#c9b48c', s.x - 8, s.y, 16, 1)
}
twigs.along = 1
twigs.across = 2
