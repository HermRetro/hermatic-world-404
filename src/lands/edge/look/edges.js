import { plum, violet } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { onPaper } from './chalk.js'
import { framed } from './lived.js'

// What happens at the edges of the ground: grass on it, roots under it, light on its western faces and flutes
// down its eastern ones, and the torn walls where a cave comes out into the evening.
const R = Math.round
const S = Math.sin
const grass = ['#a998ab', '#cfbcc2', '#e6b7a4', '#ffcc87']

/** Low pale grass that bows to the right. Seen from far away the ground has a bright fringe. */
export function meadow(b, s) {
  if (s.stuff !== 1 && s.stuff !== 5) return
  const drawn = onPaper(s.x, s.y)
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
  if (!(s.flags & k.solid) || s.stuff !== 1) return
  // Only on what is there: the outline of the rock is ragged, a square is not.
  b.ctx.globalCompositeOperation = 'source-atop'
  for (let v = 0; v < 16; v++) {
    const y = s.y + v
    if (s.is(1, 0, k.air)) {
      const part = grown(s, k, 1, v)
      const sway = 3 * S(y * 0.045) + 2 * S(y * 0.13)
      for (const wide of [27, 17, 8]) {
        const from = R(s.x + 8 - (wide + sway) * part)
        b.d('#7a566f22', from, y, s.x + 8 - from)
      }
      for (const [u, thick] of flutes)
        if (u < 30 * part) b.d('#7a566f38', s.x + 8 - u + R(1.5 * S(y * 0.04 + u)), y, thick)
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

/** Where a cave opens to the sky its back wall does not end in a cut: a piece is broken out, with a lit rim. */
export function mouths(b, s, k) {
  if (s.flags & (k.solid | k.air) || framed(s)) return
  const sides = [-1, 1].map((n) => [s.is(n, 0, k.air), s.is(0, n, k.air)])
  const corners = [-1, 1].flatMap((dc) =>
    [-1, 1].filter((dr) => s.is(dc, dr, k.air)).map((dr) => [dc * 8, 8 + dr * 8]),
  )
  if (!corners.length && !sides.flat().some(Boolean)) return
  // How far a spot lies from the open, less what has crumbled there.
  const past = (u, v) => {
    const crumbled = 6 + 2.4 * S((s.x + u) * 0.17 + (s.y + v) * 0.11) + 2 * S((s.x + u - s.y - v) * 0.09)
    let far = 99
    if (sides[0][0]) far = Math.min(far, u + 8)
    if (sides[1][0]) far = Math.min(far, 8 - u)
    if (sides[0][1]) far = Math.min(far, v)
    if (sides[1][1]) far = Math.min(far, 16 - v)
    for (const [cu, cv] of corners) far = Math.min(far, Math.hypot(u - cu, v - cv))
    return far - crumbled
  }
  for (let v = 0; v < 16; v++)
    for (let u = -8; u < 8; u++) {
      const at = past(u + 0.5, v + 0.5)
      if (at < 0) b.ctx.clearRect(s.x + u, s.y + v, 1, 1)
      else if (at < 1) b.d('#cfbcc2', s.x + u, s.y + v)
      else if (at < 2.6) b.d('#7c7290', s.x + u, s.y + v)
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

/** The first steps out of the wood are still in its colours: first its dark earth itself, then only its dusk. */
export function dusk(b, s, k, { land }) {
  if (s.col - land.col0 > 13 || !(s.flags & k.solid)) return
  for (let u = 0; u < 16; u += 2) {
    const x = s.x - 8 + u
    const part = 1 - (x - land.left) / 224
    // The earth of the old road reaches in below the paving, in tongues that get thinner.
    const earth = Math.max(0, 1 - (x - land.left) / 104)
    // Beside the road it is as high as there.
    const from = 34 * 16 + 10 - 22 * Math.max(0, 1 - (x - land.left) / 48)
    for (let v = 0; v < 16; v += 2) {
      const y = s.y + v
      const torn = speck(x >> 1, y >> 1, 77) * 0.5 + drift(x * 0.03, y * 0.05, 78) * 0.6
      const under = Math.max(0, Math.min(1, (y - land.top - from) / 30))
      if (earth * 1.25 * under > torn * 0.8 + 0.05) b.d('#0f1430', x, y, 2, 2)
      else if (part * 1.3 > torn + 0.15) b.d('#3a3656b8', x, y, 2, 2)
    }
  }
}

/** The snow of the old road, and the earth it lies on, run on over the first slabs, in patches that thin out. */
export function snow(b, s, k, { land }) {
  if (s.col - land.col0 > 8 || s.stuff !== 2 || !s.open(0, -1)) return
  for (let u = 0; u < 16; u++) {
    const x = s.x - 8 + u
    const y = s.floor(u)
    const far = x - land.left
    const deep = R(17 * (1 - far / 60) - 7 * drift(x * 0.13, 1, 81) - 2 * speck(x, 2, 81))
    if (deep > 0) {
      b.d('#242644', x, y, 1, Math.min(16, deep + 3))
      b.d(plum, x, y, 1, Math.min(9, deep))
      b.d(violet, x, y + 2, 1, Math.min(6, deep))
    }
    const lies = 1.15 - far / 118 - 0.8 * drift(x * 0.11, 3, 81) - 0.15 * speck(x, 4, 81)
    if (lies <= 0) continue
    b.d('#7798be', x, y, 1, R(Math.min(1, lies * 3) * (2 + 2 * speck(x, 5, 81))))
    b.d('#d8ebf0', x, y, 1, lies > 0.3 && speck(x, 6, 81) > 0.5 ? 2 : 1)
    if (speck(x, 7, 81) < 0.25) b.d('#d8ebf0', x, y - 1)
  }
}

/** What stands in the White has no foot. Down there the rock goes over into the light, crumb by crumb. */
export function sunk(b, s, k, { land }) {
  const [col, row] = [s.col - land.col0, s.row - land.row0]
  // The great rock under the Shelf goes further down than the needles.
  const [from, deep] = col < 120 ? [98, 2] : [91, 7.4]
  if (row < from || col < 72 || !(s.flags & k.solid)) return
  for (let v = 0; v < 16; v += 2) {
    const part = Math.min(1, (col - 71) / 8) * ((row - from + v / 16) / deep)
    for (let u = 0; u < 16; u += 2) {
      const [x, y] = [s.x - 8 + u, s.y + v]
      if (part > speck(x >> 1, y >> 1, 79) * 0.45 + drift(x * 0.04, y * 0.07, 80) * 0.55)
        b.ctx.clearRect(x, y, 2, 2)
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
