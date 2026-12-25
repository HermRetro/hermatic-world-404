import { ink } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { col0, row0, xOf, yOf } from '../squares.js'
import { signAt } from './inside.js'

// What grows on things, and the evening on the left side of every trunk.
const R = Math.round

/** Bark stands out a little beyond its square: gold to the west, plum to the east. */
export function edges(b, s, k) {
  if (s.stuff !== 1 || !(s.flags & k.solid)) return
  for (const side of [-1, 1]) {
    if (!s.open(side, 0)) continue
    // A step of one square is rolled round by itself.
    if (s.open(0, -1) && !s.open(side, 1)) continue
    if (s.open(0, 1) && !s.open(side, -1)) continue
    const sky = s.is(side, 0, k.air)
    const tones =
      side > 0
        ? ['#24182f', '#2f1d3a', '#41234b']
        : sky
          ? ['#ffcc87', '#d48a59', '#9f514b']
          : ['#9f514b', '#7d4348', '#6d3945']
    for (let v = 0; v < 16; v++) {
      const y = s.y + v
      if (side < 0 ? y < s.floor(0) : y < s.floor(15)) continue
      if (!s.open(0, 1) || y <= s.roof(side < 0 ? 0 : 15)) {
        const out = R(3.4 * drift(y * 0.09, s.col, 31) + 1.5 * drift(y * 0.31, s.col, 32) - 0.6)
        // The plum side ends round, above under a last bit of light.
        const top = side > 0 && s.open(0, -1) ? y - s.floor(15) : 9
        const low = side > 0 && s.open(0, 1) && s.open(side, 1) ? s.roof(15) - y : 9
        const x = side < 0 ? s.x - 8 - out : s.x + 7 + out - Math.max(0, 3 - top) - Math.max(0, 3 - low)
        if (top < 3) {
          b.d(top < 1 ? '#ffcc87' : '#c57351', x - 9, y, 10, 1)
          b.d(ink, x + 1, y, 1, 1)
          continue
        }
        // From the air inwards: ink, light, wood.
        const run = [[ink, 1], [tones[0], side < 0 && sky ? 1 : 2], [tones[1], 2], [tones[2], 3]] // prettier-ignore
        let u = -1
        for (const [tone, wide] of /** @type {[string, number][]} */ (run)) {
          b.d(tone, side < 0 ? x + u : x - u - wide + 1, y, wide, 1)
          u += wide
        }
      }
    }
  }
}
edges.along = edges.across = 1

/** Where a trunk goes into the needles or a crown it does so with roots and twigs, not along a square. */
export function seams(b, s, k) {
  if (s.stuff !== 1 || !(s.flags & k.solid)) return
  const [c, r] = [s.col - col0, s.row - row0]
  for (const [i, j] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const other = signAt(c + i, r + j)
    // Down lies over the wood where the Hill leans on a tree.
    if (other === '&' && i && !s.open(i, -1)) {
      for (let n = 0; n < 2; n++) {
        const [x, y] = [s.x + i * (5 - 3 * s.chance()), s.y + 3 + n * 8]
        b.disk('#47304c', x, y, 9, 7)
        b.disk('#2d2140', x + i, y - 1.5, 8, 6)
        b.d('#38284a', x, y - 4, 1, 6)
      }
      continue
    }
    if (other !== '+' && other !== '@') continue
    // Not where one walks over it.
    if (i && s.open(i, -1)) continue
    for (let n = 0; n < 4; n++) {
      const u = n * 4 - 6
      const out = 7 + s.chance() * (other === '@' && j ? 3 : 6)
      const [x, y] = [s.x + (i ? i * out : u), s.y + 8 + (j ? j * out : u)]
      if (other === '@') {
        b.disk('#0e1f2c', x, y, 7, 6)
        b.disk('#173a3b', x, y - 1, 6, 5)
        b.disk('#23564a', x - 1, y - 2, 4, 3)
      } else b.disk('#1f1733', x, y, 5, 4 + s.chance() * 2)
    }
  }
}
seams.along = seams.across = 1

/** Grass and heather on the Hill, moss on the limb, a few cones and straws on the needles. */
export function sward(b, s, k) {
  if (!(s.flags & k.solid) || !s.open(0, -1) || s.is(0, -1, k.water)) return
  const l = s.x - 8
  if (s.stuff === 4)
    for (let u = s.chance() * 3; u < 16; u += 1.5 + s.chance() * 3) {
      const high = 2 + R(s.chance() * 4)
      b.d(
        ['#4d7a56', '#8fae62', '#b9c46a'][Math.floor(s.chance() * 3)],
        l + u,
        s.floor(u) - high,
        1,
        high + 1,
      )
      if (s.chance() < 0.12)
        b.d(s.chance() < 0.5 ? '#c98a9a' : '#ffe59a', l + u, s.floor(u) - high - 1, 2, 1)
    }
  if (s.stuff === 1 && s.row - row0 > 52 && s.col - col0 > 105 && s.chance() < 0.5)
    for (let u = s.chance() * 8; u < 16; u += 2 + s.chance() * 5) {
      const high = 1 + R(s.chance() * 3)
      b.d(s.chance() < 0.5 ? '#6f8f56' : '#a9b05c', l + u, s.floor(u) - high, 1, high + 1)
    }
  if (s.stuff === 6 && s.is(0, -1, k.air))
    for (let n = 0; n < 5; n++) {
      const u = s.chance() * 15
      const y = s.floor(u)
      const lean = s.chance() < 0.5 ? -1 : 1
      b.line(
        ['#e59a55', '#ffcc87', '#b5633f'][n % 3],
        l + u,
        y,
        l + u + lean * (3 + s.chance() * 4),
        y - 1 - s.chance() * 4,
      )
    }
}
sward.along = sward.across = 1

/** What hangs from the underside: threads of moss from bark, roots and down feathers from the Hill. */
export function hanging(b, s, k) {
  if (!(s.flags & k.solid) || !s.open(0, 1) || s.is(0, 1, k.climb | k.water)) return
  const l = s.x - 8
  const out = s.is(0, 1, k.air)
  if (s.stuff === 1 && s.chance() < (out ? 0.34 : 0.2))
    for (let n = 0; n < 3; n++) {
      const u = 1 + s.chance() * 13
      const long = 4 + s.chance() * (out ? 18 : 9)
      b.d('#1d3f40', l + u, s.roof(u) - 1, 2, long)
      b.d(out ? '#44704f' : '#2a5548', l + u, s.roof(u) - 1, 1, long * 0.75)
    }
  if (s.stuff !== 4) return
  if (s.chance() < 0.4) {
    const u = 2 + s.chance() * 11
    b.hanging(l + u, s.roof(u) - 1, 10 + s.chance() * 26)
  }
  // Down: a quill with a soft end. Nobody would call it a root who has once held one.
  if (s.chance() < 0.45) {
    const u = 3 + s.chance() * 10
    const [x, y] = [l + u, s.roof(u) - 3]
    const long = R(9 + s.chance() * 9)
    for (let v = 0; v < long; v++) {
      const wide = R(4 * Math.sin((v / long) * Math.PI * 0.9 + 0.2))
      b.d(ink, x - wide - 1, y + v, wide * 2 + 3)
      b.d('#8d5a5a', x - wide, y + v, wide * 2 + 1)
      b.d('#c98a68', x - wide, y + v, wide)
    }
    b.d('#f3c98f', x, y, 1, long - 2)
  }
}
hanging.along = 3
hanging.across = 1

/** A pine cone that has sunk in, rows of scales and all. */
export function cones(b, s, k) {
  if (s.stuff !== 6 || !(s.flags & k.solid) || s.chance() > 0.09) return
  for (const [c, r] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) if (s.open(c, r)) return // prettier-ignore
  const [x, y] = [s.x + s.chance() * 8 - 4, s.y + 4]
  const long = 9 + s.chance() * 6
  for (let v = 0; v < long; v++) {
    const half = R(5 * Math.sin(((v + 1.5) / (long + 2)) * Math.PI))
    b.d('#231529', x - half - 1, y + v, half * 2 + 3)
    for (let u = -half; u <= half; u++) b.d((u + v * 2) % 4 ? '#57303f' : '#7a3f45', x + u, y + v)
  }
}
cones.along = cones.across = 1

/** The nest: branches as thick as an arm, some of them sticking out. */
export function twigs(b, s, k) {
  if (s.stuff !== 3 || !(s.flags & k.solid)) return
  const tones = ['#3b2438', '#57303f', '#6d3945', '#8d4c47', '#c57351']
  for (let n = 0; n < 9; n++) {
    const [x, y] = [s.x - 13 + s.chance() * 16, s.y + 2 + s.chance() * 13]
    const [long, rise] = [13 + s.chance() * 16, (s.chance() - 0.5) * 13]
    b.line('#1f1733', x, y + 2, x + long, y + rise + 2, 3)
    b.line(tones[Math.min(4, Math.floor(n * 0.55))], x, y, x + long, y + rise, 2)
  }
  if (s.open(0, -1)) b.d('#ffcc87', s.x - 8, s.y, 16, 1)
  if (s.open(0, -1) && speck(s.col, s.row, 95) < 0.3) b.d('#e4dc92', s.x - 4, s.y - 2, 7, 2)
}
twigs.along = 1
twigs.across = 2

// From below the Hill has a foot. It holds a bough as thick as the Street.
const [toe, sole] = [74, 20.3]
export function foot(b, s) {
  if (s.col - col0 !== toe || s.row - row0 !== 20) return
  const [x, y] = [xOf(toe), yOf(sole)]
  const skin = ['#5a3b4d', '#8d5a5a', '#c98a68', '#f3c98f']
  // The leg comes out of the down.
  for (const [n, grow] of [2, 0, -3, -8].entries())
    if (n < 4) b.disk(n ? skin[n - 1] : ink, x + (n > 1 ? -4 : 0), y - 34, 27 + grow, 17 + grow)
  for (const [n, from] of [-46, -20, 7, 35].entries()) {
    const long = [31, 37, 36, 29][n]
    const out = (n - 1.5) * 6
    for (const [m, grow] of [2, 0, -3].entries())
      for (let v = 0; v <= long; v += 2)
        b.disk(m ? skin[m - 1] : ink, x + from * (0.45 + (0.55 * v) / long) + out * 0.4 - (m > 1 ? 2 : 0), y - 26 + v, 10.5 + grow, 9 + grow) // prettier-ignore
    const u = x + from + out * 0.4
    for (let v = 0; v < 4; v++) b.d(skin[0], u - 9, y - 18 + v * 8, 15, 1)
    // A claw, longer than she is wide.
    for (let v = 0; v < 15; v++) b.d(ink, u - 5 + v * 0.2, y + long - 20 + v, 11 - v * 0.6)
    for (let v = 0; v < 13; v++)
      b.d(v < 4 ? '#ffcc87' : '#c98a68', u - 4 + v * 0.2, y + long - 20 + v, 8 - v * 0.55)
  }
}
foot.along = 5
foot.across = 6
