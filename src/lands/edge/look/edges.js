import { drift, speck } from '../../kit/paint/raster.js'

// What happens at the edges of the ground: grass on it, roots under it, light on its western faces and flutes
// down its eastern ones, and the torn walls where a cave comes out into the evening.
const R = Math.round
const S = Math.sin
const grass = ['#a998ab', '#cfbcc2', '#e6b7a4', '#ffcc87']

/** Low pale grass that bows to the right. Seen from far away the ground has a bright fringe. */
export function meadow(b, s) {
  if (s.stuff !== 1 && s.stuff !== 5) return
  const drawn = s.stuff === 5
  for (let u = s.chance() * 2; u < 16; u += 1.4 + s.chance() * 2.6) {
    const high = 2 + s.chance() ** 2 * 9
    const foot = s.floor(u)
    for (let v = 0; v < high; v++) {
      const part = v / high
      const tone = drawn ? '#7c7290' : grass[Math.min(3, R(part * 3.4))]
      b.d(tone, s.x - 8 + u + 3 * part * part, foot - v, 1, 1)
    }
  }
  if (drawn || s.chance() > 0.13) return
  // A stalk with a head of seeds, which is what drifts past now and then.
  const [u, high] = [3 + s.chance() * 9, 13 + s.chance() * 9]
  for (let v = 0; v < high; v++) b.d(grass[1], s.x - 8 + u + 5 * (v / high) ** 2, s.floor(u) - v)
  const [x, y] = [R(s.x - 8 + u + 5), R(s.floor(u) - high)]
  b.d(grass[3], x - 1, y - 2, 3, 3)
  b.d('#fff3e2', x, y - 3, 1, 2)
}

/** Roots under everything that has broken off, and crumbs that have stayed on them. */
export function roots(b, s, k) {
  if (s.stuff !== 1 || !s.is(0, 1, k.air) || s.chance() > 0.62) return
  for (let n = 0; n < 2; n++) {
    const u = s.chance() * 15
    const long = 7 + s.chance() ** 2 * 40
    const from = s.roof(u) - 2
    const sway = s.chance() * 6
    for (let v = 0; v < long; v++) {
      const x = R(s.x - 8 + u + 2 * S(v * 0.17 + sway))
      b.d(v < long * 0.6 ? '#7c7290' : '#a998ab', x, from + v, v < long * 0.35 ? 2 : 1)
      if (v % 9 === 5) b.d('#a998ab', x + (n ? 1 : -2), from + v, 2, 1)
    }
  }
}

/** How far along a face its light or shade has grown: it begins and ends softly, wherever the face does. */
function grown(s, k, side, v) {
  const goes = (down) => s.is(side, down, k.air) && s.is(0, down, k.solid)
  const from = goes(-1) ? 1 : (v + 1) / 16
  const to = goes(1) ? 1 : (16 - v) / 16
  return Math.min(1, from, to)
}

/** The light comes from the west: long flutes of shade down every eastern face, a bright edge on the others. */
export function faces(b, s, k) {
  if (!(s.flags & k.solid) || (s.stuff !== 1 && s.stuff !== 5)) return
  // Only on what is there: the outline of the rock is ragged, a square is not.
  b.ctx.globalCompositeOperation = 'source-atop'
  for (let v = 0; v < 16; v++) {
    const y = s.y + v
    if (s.is(1, 0, k.air)) {
      const part = grown(s, k, 1, v)
      const sway = 3 * S(y * 0.045) + 2 * S(y * 0.13)
      for (const wide of [27, 17, 8]) {
        const from = R(s.x + 8 - (wide + sway) * part)
        b.d(s.stuff === 5 ? '#a998ab28' : '#524d6d28', from, y, s.x + 8 - from)
      }
      for (const [u, thick] of flutes)
        if (u < 30 * part) b.d('#524d6d38', s.x + 8 - u + R(1.5 * S(y * 0.04 + u)), y, thick)
    }
    if (s.is(-1, 0, k.air)) {
      const part = grown(s, k, -1, v)
      b.d('#fff6ea60', s.x - 8, y, (6 + 2 * S(y * 0.11)) * part)
      b.d('#fff6ea38', s.x - 8, y, (14 + 4 * S(y * 0.05 + 1)) * part)
    }
  }
  b.ctx.globalCompositeOperation = 'source-over'
}
// How far from the edge each of them runs, and how thick it is.
const flutes = [
  [27, 2],
  [20, 1],
  [13, 3],
  [6, 1],
]
faces.along = 1
faces.across = 3

/** Where a cave opens to the sky its back wall does not end in a cut: it is broken off, with a lit rim. */
export function mouths(b, s, k) {
  if (s.flags & (k.solid | k.air)) return
  const tones = ['#5a5075', '#7c7290', '#cfbcc2']
  for (const side of [-1, 1]) {
    if (!s.is(side, 0, k.air)) continue
    for (let v = 0; v < 16; v += 2) {
      const y = s.y + v
      const out = R(6 + 4 * S(y * 0.09 + s.col) + 3 * S(y * 0.31))
      const x = s.x + side * 8
      const from = side > 0 ? x : x - out
      b.d(tones[0], from, y, out, 2)
      b.d(tones[1], side > 0 ? x + out : x - out - 2, y, 2, 2)
      b.d(tones[2], side > 0 ? x + out + 2 : x - out - 3, y, 1, 2)
    }
  }
  // Upwards it only ends where the ground does; there a slab may lie.
  if (!s.is(0, 1, k.air)) return
  for (let u = 0; u < 16; u += 2) {
    const x = s.x - 8 + u
    const out = R(5 + 3 * S(x * 0.11 + s.row) + 2 * S(x * 0.37))
    b.d(tones[0], x, s.y + 16, 2, out)
    b.d(tones[2], x, s.y + 16 + out, 2, 1)
  }
}
mouths.along = 1
mouths.across = 1

/** Where a built wall ends in the open there is a door frame. */
export function frames({ dark, face, light, rim }) {
  function pass(b, s, k) {
    if (s.flags & (k.solid | k.air)) return
    for (const side of [-1, 1]) {
      if (!s.is(side, 0, k.air)) continue
      const x = s.x + side * 8 - 4
      b.d(dark, x - 1, s.y, 10, 16)
      b.d(face, x, s.y, 8, 16)
      b.d(light, x, s.y, 3, 16)
      b.d(rim, x, s.y, 1, 16)
      if (s.open(0, -1)) continue
      b.d(dark, x - 4, s.y - 2, 16, 7)
      b.d(light, x - 3, s.y - 1, 14, 5)
      b.d(rim, x - 3, s.y - 1, 14, 1)
    }
  }
  return Object.assign(pass, { along: 1, across: 1 })
}

/** The first steps out of the wood are still in its colours. */
export function dusk(b, s, k, { land }) {
  if (s.col - land.col0 > 13 || !(s.flags & k.solid)) return
  for (let u = 0; u < 16; u += 2) {
    const x = s.x - 8 + u
    const part = 1 - (x - land.left) / 224
    for (let v = 0; v < 16; v += 2) {
      const y = s.y + v
      if (part * 1.3 > speck(x >> 1, y >> 1, 77) * 0.5 + drift(x * 0.03, y * 0.05, 78) * 0.6 + 0.15)
        b.d('#3a3656b8', x, y, 2, 2)
    }
  }
}

/** The arches the road once went over all this on. Only the old page has them. */
export function arches(b, s, k) {
  if (s.stuff !== 2 || !s.open(0, 1)) return
  const u = (((s.col % 6) + 6) % 6) - 3
  const x = s.x - 8
  for (let i = 0; i < 16; i++) {
    const v = u * 16 + i + 0.5
    const deep = Math.abs(v) > 40 ? 118 : 8 + 40 - Math.sqrt(1600 - v * v)
    b.d('#cfbcc2', x + i, s.y + 16, 1, deep)
    b.d('#7c7290', x + i, s.y + 15 + deep, 1, 2)
  }
}
arches.along = 8
arches.across = 1

/** Boards on the outer face of a rock are driven into it: nothing out there could hold a rope. */
export function treads(wood) {
  function pass(b, s, k, scene) {
    if (!(s.flags & k.ledge) || !(s.flags & k.air)) return wood(b, s, k, scene)
    const side = s.open(-1, 0) ? (s.is(-1, 0, k.ledge) ? -2 : 1) : -1
    const [x, y] = [s.x - 8, s.y]
    b.d('#524d6d', x, y - 1, 16, 8)
    b.d('#7c5a68', x, y, 16, 6)
    b.d('#a67a78', x, y, 16, 4)
    b.d('#ead0b4', x, y, 16, 1)
    if (side !== -1) return b.d('#524d6d', x + 15, y, 1, 6)
    // A strut under the inner half, let into the chalk.
    for (let n = 0; n < 12; n++) b.d(n % 3 ? '#a67a78' : '#c9a08f', x + n, y + 17 - n, 3, 3)
    b.d('#7c5a68', x - 1, y + 14, 4, 6)
  }
  return Object.assign(pass, { along: wood.along, across: wood.across })
}
