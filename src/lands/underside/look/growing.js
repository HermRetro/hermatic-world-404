import { speck } from '../../kit/paint/raster.js'
import { topOf } from '../../kit/tiles.js'

// Here things grow on what hangs, towards the light below. On what lies there is only moss.
const R = Math.round
const S = Math.sin

/** From the far trees to the near ones: dark, body, light, rim. The colours of an ordinary pine turned round. */
export const pines = [
  ['#24304f', '#33395c', '#463f63', '#5c4a6b'],
  ['#2a2341', '#4a2b50', '#73395c', '#a2505f'],
  ['#1f1230', '#5a2a4b', '#93405a', '#ffb29a'],
]
const trunk = ['#142f3b', '#2a5a63', '#53b9a4']

/**
 * A pine that hangs by its foot at `x, y`, `tall` pixels long. Its needles droop away from the ground. `bare` is
 * the part of it without boughs, `crown` how wide the first of them are.
 */
export function pine(b, x, y, tall, tones, seed = 0, { bare = 0.16, crown = 1, bark = trunk } = {}) {
  const [dark, body, light, rim] = tones
  const thick = Math.max(2, R(tall / 34))
  b.d(bark[0], x - thick, y - 2, 2 * thick + 1, tall * 0.5)
  b.d(bark[1], x - thick + 1, y - 2, thick, tall * 0.45)
  b.d(bark[2], x - thick + 1, y, 1, tall * 0.2)
  // Boughs, from the ground to the tip, each lying over the one before. The light comes from her sky, so it is
  // their other side that is bright, and their needles hang back towards the ground.
  const tiers = Math.max(4, R(tall / 10))
  const apart = (tall * (1 - bare)) / tiers
  for (let n = 0; n < tiers; n++) {
    const from = y + tall * bare + apart * (n + 0.9)
    const part = n / tiers
    for (const way of [-1, 1]) {
      const full = Math.min(1, crown + n * 0.09)
      const wide = full * (tall * 0.2 * (1 - 0.88 * part) + 3) * (0.78 + 0.44 * speck(n, seed, way + 2))
      const droop = 2 + wide * 0.3
      for (let u = 0; u <= wide; u++) {
        const k = u / wide
        const v = R(from - droop * k ** 1.5)
        const long = R((apart + 5) * (1 - k) ** 0.6 + 4 * speck(way * u, n + seed, 8) * (1 - k * 0.5))
        const at = x + way * u
        b.d(dark, at, v - long, 1, long)
        b.d(way > 0 || k < 0.3 ? body : dark, at, v - R(long * 0.62), 1, R(long * 0.62))
        if (way > 0 || k > 0.55) b.d(light, at, v - (way > 0 ? 2 : 1), 1, way > 0 ? 3 : 1)
        if (way > 0 && k > 0.35 && speck(u, n + seed, 9) > 0.35) b.d(rim, at, v, 1, 1)
      }
    }
  }
  b.d(light, x, y + tall * 0.94, 1, tall * 0.08)
  b.d(rim, x, y + tall, 1, 2)
}

// The wood, by column of the land: how long each tree is, in squares, and how near it stands.
const wood = new Map(
  Object.entries({
    3: [2.4, 1],
    7: [3.2, 1],
    11: [5.2, 2],
    13: [3.2, 1],
    24: [4.4, 2],
    33: [4, 1],
    41: [5, 1],
    43: [7, 2],
    47: [4.2, 1],
    55: [5.6, 1],
    57: [3.8, 1],
    61: [4.6, 2],
    63: [4.4, 1],
    76: [6, 2],
    79: [4, 1],
  }).map(([col, tree]) => [Number(col), tree]),
)

/** Trees and grass on hanging ground, moss on lying ground. `left` and `top` are the corner of the land. */
export function growing({ left, top }) {
  const [col0, row0] = [left / 16, (top - 4) / 16]
  const grass = ['#1b6670', '#53b9a4', '#a0e3c8', '#fff3bb']
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 1) return
    const [col, row] = [s.col - col0, s.row - row0]
    if (s.open(0, 1) && s.is(0, 1, k.air)) {
      const tree = row < 13 && wood.get(col)
      if (tree && tree[0]) pine(b, s.x, s.roof(8), tree[0] * 16, pines[tree[1]], col)
      const lush = row < 13 ? 7 : row > 34 && col > 113 ? 0 : 2
      for (let n = 0; n < lush; n++) {
        const u = s.chance() * 16
        const long = 2 + s.chance() * (s.chance() > 0.85 ? 13 : 6)
        const bend = s.chance() * 4 - 2
        for (let j = 0; j < long; j++)
          b.d(
            grass[j < 2 ? 0 : j < long * 0.6 ? 1 : j < long - 1 ? 2 : 3],
            s.x - 8 + u + bend * (j / long) ** 2,
            s.roof(u) + j,
          )
      }
      if (row < 13 && s.chance() < 0.09) flower(b, s)
    }
    if (s.open(0, -1) && s.chance() < 0.4)
      for (let n = 0; n < 5; n++) {
        const u = s.chance() * 15
        b.d(n % 2 ? '#2a8f8d' : '#a0e3c8', s.x - 8 + u, s.floor(u) - 1, 2, 1)
      }
  }
  pass.along = 9
  pass.across = 4
  return pass
}

function flower(b, s) {
  const u = 3 + s.chance() * 10
  const [x, y] = [s.x - 8 + u, s.roof(u)]
  b.d('#2a8f8d', x, y, 1, 7)
  b.d('#e0706a', x - 1, y + 7, 3, 2)
  b.d('#ffb29a', x, y + 8, 1, 2)
}

const low = ['#123a48', '#185060']
/**
 * What lies in the rock, deep enough to be left in peace: things from the bath and the lake, one half of them
 * the wrong way up. Which half depends on where one stands.
 */
export function sunken() {
  const shapes = [duck, shell, spoon, coil, boot, fishbone]
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 1 || s.chance() > 0.05) return
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (s.open(i, j)) return
    const way = s.chance() > 0.5 ? 1 : -1
    const draw = shapes[Math.floor(s.chance() * shapes.length)]
    const y = s.y + 8
    const put = (tone, u, v, w = 1, h = 1) => b.d(low[tone], s.x + u, way > 0 ? y + v : y - v - h, w, h)
    draw(put)
  }
  pass.along = pass.across = 2
  return pass
}
const duck = (p) => {
  p(0, -7, 0, 14, 5)
  p(0, -5, 5, 10, 2)
  p(0, 2, -6, 6, 6)
  p(0, 8, -3, 3, 2)
  p(1, -7, 0, 9, 1)
  p(1, 2, -6, 5, 1)
}
const shell = (p) => {
  for (let n = 0; n < 7; n++) p(0, -n, -6 + n * 1.6, 2 * n + 1, 2)
  for (const u of [-3, 0, 3]) p(1, u, -2, 1, 6)
}
const spoon = (p) => {
  p(0, -8, 0, 11, 2)
  p(0, 3, -2, 6, 5)
  p(1, 4, -1, 4, 1)
}
const coil = (p) => {
  for (let n = 0; n < 34; n++) {
    const [a, r] = [n * 0.42, 1 + n * 0.23]
    p(n % 5 ? 0 : 1, R(r * Math.cos(a)), R(r * S(a)), 2, 2)
  }
}
const boot = (p) => {
  p(0, -4, -7, 6, 10)
  p(0, -4, 3, 12, 4)
  p(1, -4, -7, 6, 1)
  p(1, -4, 6, 12, 1)
}
const fishbone = (p) => {
  p(0, -8, 0, 15, 1)
  p(0, 6, -3, 4, 6)
  for (const u of [-5, -2, 1, 4]) p(1, u, -3, 1, 7)
}
/** The height of a row of the land in the world, for whatever is measured in pixels. */
export const rowAt = (top, row) => topOf((top - 4) / 16 + row)
