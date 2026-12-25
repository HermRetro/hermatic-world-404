import { limb } from '../../kit/behind/marks.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// Peat keeps everything. In its layers lie the trees that stood here before the water, boats that floated
// once, a boardwalk under the boardwalk and what a fair leaves behind. All of it is nearly as dark as the peat
// itself, so that nobody takes it for a way.
const R = Math.round
const S = Math.sin
const [shade, body, light, rim] = ['#0b1024', '#1a2235', '#263143', '#374550']
const cloth = '#33263c'

const [dark, dusk, dim, line, fibre] = ['#11172f', '#141a31', '#171e33', '#212b3b', '#2a3743'].map(
  (one) => tint(one),
)

/** One year of reeds on the other, pressed flat: bands that run on for the length of the land. */
function layers(x, y) {
  const v = y + 9 * S(x * 0.006) + 4 * S(x * 0.017 + 1) + 1.5 * S(x * 0.07)
  const band = Math.floor(v / 23)
  const deep = v - band * 23
  if (deep < 1 && drift(x * 0.03, band * 7, 33) > 0.42) return line
  if (deep > 3 && deep < 20 && speck(x >> 3, y, 34) > 0.992) return fibre
  const which = speck(band, 1, 35)
  return which < 0.4 ? dark : which < 0.75 ? dusk : dim
}

/** The same earth as before at its edges, and layers where it was only dark. */
export function layered(earth) {
  const nothing = tint(earth.deep)
  return {
    ...earth,
    stones: null,
    tone(x, y, up, down, across) {
      const tone = earth.tone(x, y, up, down, across)
      return tone === nothing && Math.min(up, down, across) > 9 ? layers(x, y) : tone
    },
  }
}

// The Needle is one crystal of black stone: long faces from top to bottom, and an edge that shines.
const faces = ['#0b1428', '#0e1a2f', '#132337', '#1a3042'].map((one) => tint(one))
const edge = tint('#2a5560')

export function faceted(rock) {
  const nothing = tint(rock.deep)
  return {
    ...rock,
    stones: null,
    tone(x, y, up, down, across) {
      const tone = rock.tone(x, y, up, down, across)
      if (tone !== nothing) return tone
      // Two sets of faces that lean against each other.
      const u = x + y * 0.13 + 9 * S(Math.floor(y / 61) * 1.7)
      const col = Math.floor(u / 17)
      const cut = Math.abs(((y + col * 37) % 97) - 48) * 0.35
      const v = u - col * 17
      if (v < 1 && speck(col, Math.floor(y / 23), 36) > 0.55) return edge
      return faces[
        Math.floor((speck(col, Math.floor((y + cut) / 97), 37) * 0.7 + (v < 6 ? 0.29 : 0)) * 4)
      ]
    },
  }
}

/** A tree of the bog: black, without bark, the arms broken off short. `long` and `rise` in pixels. */
export const oak = (long, rise, thick = 7) =>
  function (b, x, y) {
    const way = Math.sign(long)
    const at = (n) => [x + long * n, y - rise * n + 4 * S(n * 5)]
    const arms = [
      [0.42, 16, -20],
      [0.6, 20, 13],
      [0.78, 13, -16],
    ]
    const stroke = (color, grow, dy) => {
      limb(
        b,
        color,
        [0, 0.3, 0.65, 1].map((n) => {
          const [u, v] = at(n)
          return [u, v + dy, thick * (1 - 0.6 * n) + (n ? 0 : 3)]
        }),
        grow,
      )
      for (const [n, u, v] of arms) {
        const [px, py] = at(n)
        limb(
          b,
          color,
          [
            [px, py + dy, thick * 0.4],
            [px + way * u, py + v + dy, 1.4],
          ],
          grow,
        )
      }
    }
    stroke(shade, 1.5, 0)
    stroke(body, 0, 0)
    stroke(light, -3, -2)
    // Where the roots were torn out.
    for (const [u, v] of [
      [-13, -12],
      [-17, 1],
      [-11, 13],
    ])
      limb(
        b,
        body,
        [
          [x, y, 4],
          [x + way * u, y + v, 1],
        ],
        0,
      )
  }

/** One of the boats that nobody has lost for long. Upright, or with the keel up. */
export const boat = (long, keel = false) =>
  function (b, x, y) {
    const way = keel ? -1 : 1
    const half = long / 2
    for (let u = -half; u <= half; u++) {
      const n = u / half
      const high = R(15 * (1 - n * n * 0.55))
      const lift = R(16 * Math.abs(n) ** 2.6)
      const from = keel ? y - high + lift : y - lift
      b.d(shade, x + u, from - 1, 1, high + 2)
      b.d((R(u) + 400) % 13 < 2 ? light : body, x + u, from, 1, high)
      b.d(rim, x + u, keel ? from : from, 1, 1)
      if ((R(u) + 400) % 3 === 0) b.d(shade, x + u, from + 4 + (R(u * 0.3) & 1), 1, 1)
    }
    if (!keel) b.line(body, x - half * 0.2, y - 2, x + half * 0.1, y - 26 * way, 2)
  }

/** The boardwalk before this one, and nobody remembers how many there were before that. */
export const jetty = (posts) =>
  function (b, x, y) {
    for (let n = 0; n < posts; n++) {
      const u = x + n * 34
      const lean = R(3 * S(n * 2.3))
      const down = R(4 * S(n * 1.7) + n * 2)
      for (let v = 0; v < 34; v++) b.d(v % 2 ? shade : body, u + (lean * v) / 34 - 1, y + down + v, 5, 1)
      b.line(light, u + 0, y + down, u + lean, y + down + 32, 1)
      if (n === posts - 2 || !n) continue
      const next = R(4 * S((n - 1) * 1.7) + (n - 1) * 2)
      b.line(shade, u - 34, y + next - 1, u + 2, y + down - 1, 6)
      b.line(body, u - 34, y + next, u + 2, y + down, 4)
      b.line(rim, u - 34, y + next, u + 2, y + down, 1)
    }
  }

/** A horse that has come off its pole and lies on its side. */
export function horse(b, x, y) {
  const parts = (color, grow) => {
    limb(b, color, [[x, y, 8], [x + 24, y + 3, 9]], grow)
    limb(b, color, [[x + 25, y - 1, 6], [x + 38, y - 13, 4], [x + 48, y - 9, 3]], grow)
    limb(b, color, [[x + 20, y + 8, 3], [x + 33, y + 17, 2], [x + 27, y + 23, 1.5]], grow)
    limb(b, color, [[x + 2, y + 6, 3], [x + 10, y + 17, 2], [x + 2, y + 22, 1.5]], grow)
    limb(b, color, [[x - 6, y - 3, 3], [x - 15, y + 5, 1.5]], grow)
  } // prettier-ignore
  parts(shade, 1.5)
  b.line(shade, x + 6, y - 34, x + 18, y + 30, 5)
  b.line(light, x + 7, y - 34, x + 19, y + 30, 3)
  parts(body, 0)
  b.line(light, x - 2, y - 7, x + 22, y - 5, 1)
  b.d(cloth, x + 7, y - 7, 11, 10)
  b.d(light, x + 7, y - 7, 11, 1)
  b.d(rim, x + 41, y - 13, 2, 2)
}

/** A cup large enough to sit in, from a ride that went round. */
export function cup(b, x, y) {
  for (let v = 0; v < 26; v++) {
    const half = R(24 * Math.sqrt(1 - (v / 30) ** 2))
    const slip = R(v * 0.3)
    b.d(shade, x - half - 1 + slip, y + v, 2 * half + 2, 1)
    b.d(body, x - half + slip, y + v, 2 * half, 1)
    if (v > 7 && v < 12) b.d(cloth, x - half + slip, y + v, 2 * half, 1)
  }
  b.d(rim, x - 24, y, 48, 1)
  for (const [u, v] of [[27, 4], [31, 8], [31, 13], [26, 17]]) b.d(light, x + u, y + v, 4, 5) // prettier-ignore
}

// Roots of the hollow trunk go down as far as the rain cellar and look into it.
const barks = [shade, '#201c2f', '#2e2836', '#40363d']
export function deepRoots(b, x, y) {
  const all = [
    [[4, 2, 9], [0, 18, 13], [-6, 46, 11], [8, 96, 9], [-3, 150, 6], [4, 178, 3]],
    [[42, -2, 10], [46, 18, 15], [56, 60, 12], [40, 120, 9], [52, 176, 4]],
    [[90, 4, 8], [96, 22, 13], [104, 50, 11], [124, 88, 8], [170, 124, 5], [214, 140, 2]],
    [[56, 60, 8], [84, 104, 6], [92, 160, 3]],
    [[-6, 46, 6], [-18, 84, 4], [-16, 116, 2]],
  ] // prettier-ignore
  for (const [n, grow] of [1.5, 0, -2.5, -5].entries())
    for (const points of all)
      limb(
        b,
        barks[n],
        points.filter(([, , r]) => r + grow > 0.6).map(([u, v, r]) => [x + u - n * 0.8, y + v, r]),
        grow,
      )
}

/** What lies where, by column and row of the land. */
export const buried = [
  { at: [3, 34], draw: oak(150, 22, 9) },
  { at: [1, 40], draw: jetty(7) },
  { at: [17, 38], draw: oak(110, -8, 6) },
  { at: [66, 33], draw: horse },
  { at: [75, 36], draw: cup },
  { at: [58, 38], draw: jetty(9) },
  { at: [113, 34], draw: oak(-70, 26, 7) },
  { at: [83, 50], draw: jetty(8) },
  { at: [104, 53], draw: oak(-130, -14, 8) },
  { at: [131, 35], draw: boat(74, true) },
  { at: [128, 42], draw: oak(110, 30, 8) },
  { at: [146, 51], draw: cup },
  { at: [149, 56], draw: oak(120, 26, 8) },
  { at: [234, 45], draw: boat(66) },
  { at: [243, 34], draw: boat(56, true) },
  { at: [257, 33], draw: boat(92) },
  { at: [268, 37], draw: boat(120, true) },
  { at: [254, 39], draw: boat(60, true) },
  { at: [266, 52], draw: boat(104) },
  { at: [274, 46], draw: oak(-90, 24, 8) },
  { at: [248, 58], draw: oak(130, 8, 7) },
  { at: [289, 29], draw: deepRoots },
  { at: [303, 39], draw: oak(120, 8, 8) },
  { at: [286, 56], draw: jetty(8) },
  { at: [322, 54], draw: oak(130, 22, 9) },
  { at: [326, 41], draw: boat(70, true) },
]
