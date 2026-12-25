import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { crystalRoof } from '../../../trails/cave-mouths.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { prompts } from '../../words.js'
import { block, blockOf, gap, ground, open } from './block.js'
import { places } from './places.js'

// The thicket. White thorns that have never seen any light and want none. On the other side stands a lamp with
// a shade, and somebody has turned that away from them.
const { left, right } = places.thorns
const middle = (left + right) / 2
const R = Math.round
const S = Math.sin
const lasts = 1.6
const floor = ground(middle)
const foot = Math.max(ground(left), ground(right)) + 3
const tall = floor - crystalRoof(middle, floor)
const [bright, pale, grey, dark] = ['#fbf3ee', '#cdbfd2', '#8d80a3', '#51496c']

// ---- stems

const wide = 56
const many = 21
// Every second one hangs from the roof and turns up its end over the gap. The others stand beside the road.
const stems = Array.from({ length: many }, (_, n) => {
  const at = left + 3 + ((n + 0.5) / many) * (right - left - 6)
  const hangs = n % 2 === 0
  const root = at < middle ? left - 5 + n * 0.8 : right + 5 - (many - n) * 0.8
  const [a, b, c] = [1, 2, 3].map((k) => speck(n, k, 9))
  /** Where it is, so high over the road. */
  const path = (v) => {
    const wave = S(v / (13 + 7 * a) + 7 * b) * (4 + 6 * c) + S(v / 31 + 9 * a) * 8
    const from = hangs ? 1 : Math.min(1, Math.max(0, v - 6) / 34)
    return (
      root + (Math.max(left + 2, Math.min(right - 2, at + wave)) - root) * from * from * (3 - 2 * from)
    )
  }
  const top = R(crystalRoof(R(at), floor))
  return { n, at, hangs, path, top, low: hangs ? floor - gap - 2 - R(8 * b) : ground(root) + 2 }
})

function grow({ d }, { n, path, top, low, hangs, at }) {
  const x0 = R(at) - wide / 2
  const long = low - top
  const dots = Array.from({ length: long }, (_, j) => {
    const end = hangs ? (long - j) / long : j / long
    return { x: R(path(floor - top - j)) - x0, y: j, half: end < 0.12 ? 0 : end < 0.5 ? 1 : 2 }
  })
  const thorns = dots.filter(({ y }) => y > 8 && y < long - 6 && (y + n * 3) % 9 === 0)
  for (const { x, y, half } of dots) d(ink, x - half - 1, y, 2 * half + 3, 2)
  for (const { x, y, half } of thorns) {
    const side = speck(n, y) > 0.5 ? 1 : -1
    for (let k = 1; k < 5; k++) d(ink, x + side * (half + k) - (side < 0 ? 1 : 0), y - k, 2, 3)
    for (let k = 1; k < 5; k++) d(k > 2 ? bright : pale, x + side * (half + k), y - k + 1)
  }
  for (const { x, y, half } of dots) {
    d(grey, x - half, y, 2 * half + 1)
    d(pale, x - half, y, Math.max(1, half + 1))
    if (half && y % 5) d(bright, x - half, y)
    if (half > 1) d(dark, x + half, y)
  }
  if (!hangs) return
  // Its end is rolled up like a fern's.
  const { x, y } = dots.at(-1)
  const side = n % 4 ? 1 : -1
  for (const [u, v] of [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 0],
    [4, -1],
    [4, -2],
    [3, -3],
    [2, -3],
  ]) {
    d(ink, x + side * u - 1, y + v - 1, 3, 3)
  }
  for (const [u, v] of [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 0],
    [4, -1],
    [4, -2],
    [3, -3],
    [2, -3],
  ]) {
    d(pale, x + side * u, y + v)
  }
}
for (const stem of stems) stem.image = null
function imageOf(stem) {
  if (!stem.image) {
    stem.image = canvas(wide, stem.low - stem.top + 4)
    grow(brush(stem.image.getContext('2d')), stem)
  }
  return stem.image
}

// How wide the arch is that they leave, so high over the road.
const arch = (v) => (v < 62 ? 28 * Math.sqrt(1 - (Math.max(0, v) / 62) ** 2) : 0)
const outer = 39
const parted = (x, v, u) => {
  const free = arch(v) * u
  const off = Math.abs(x - middle)
  return middle + Math.sign(x - middle || 1) * (free + off * (1 - free / outer))
}
const ease = (u) => u * u * (3 - 2 * u)
// Stem by stem, from the one the light meets first.
const own = (n, u) => ease(Math.max(0, Math.min(1, u * 2.4 - ((many - 1 - n) / many) * 1.4)))

// ---- flowers

const flower = still(9, 9, ({ d }) => {
  for (const [x, y] of [
    [4, 2],
    [2, 4],
    [6, 4],
    [3, 6],
    [5, 6],
  ])
    d(ink, x - 2, y - 2, 4, 4)
  for (const [x, y] of [
    [4, 2],
    [2, 4],
    [6, 4],
    [3, 6],
    [5, 6],
  ])
    d('#ffffff', x - 1, y - 1, 2, 2)
  d('#d9cfe8', 2, 6, 5)
  d('#ffcc87', 4, 4)
})
const bud = still(5, 5, ({ d }) => {
  d(ink, 1, 0, 3, 5)
  d(ink, 0, 1, 5, 3)
  d('#ffffff', 1, 1, 3, 2)
  d('#d9cfe8', 1, 3, 3)
})
const blossoms = stems.flatMap(({ n, path, top, low }) =>
  [0, 1, 2, 3, 4].flatMap((k) => {
    const v = 14 + k * 21 + R(speck(n, k, 5) * 16)
    const y = floor - v
    if (y > low || y < top + 10) return []
    return [
      {
        x: R(parted(path(v), v, 1)) + (k % 2 ? 2 : -2),
        y,
        small: speck(n, k, 6) > 0.6,
        due: speck(n, k, 7),
      },
    ]
  }),
)

// ---- the thicket

export const thorns = block({
  id: 'thorns',
  tall: 190,
  lasts,
  start(it) {
    it.shy = 0
    it.bloom = it.since === Infinity ? 1 : 0
    it.told = 0
  },
  step(it, w, dt) {
    if (it.since === Infinity) it.bloom = Math.min(1, it.bloom + dt / 1.2)
    if (it.since !== null) return
    // Fire is light too. They draw back from it as far as they can, and that is not far enough.
    const h = w.hero
    const side = Math.sign(h.x - middle)
    const near = w.gear.tools.stick.lit && Math.abs(h.x - middle) < 86 && Math.abs(h.y - it.y) < 60
    if (near && !it.shy) w.noise('rustle', middle + side * 30, h.y - 30)
    if (near) it.side = side
    it.shy = Math.max(0, Math.min(1, it.shy + (near ? dt : -dt) / 0.4))
    if (w.ticks % 610 === 0) w.noise('creak', middle, it.y - 40, { soft: true })
  },
  opens(it, w) {
    const told = Math.floor(it.since * 9)
    if (told !== it.told)
      w.noise(told % 3 ? 'rustle' : 'twang', middle, floor - 60, { soft: !!(told % 3) })
    it.told = told
  },
  paint(it, { ctx }, w, t, u) {
    const row = 3
    for (const stem of stems) {
      const image = imageOf(stem)
      const part = own(stem.n, u)
      const from = R(stem.at) - wide / 2
      if (!part && !it.shy) {
        ctx.drawImage(image, from, stem.top)
        continue
      }
      for (let j = 0; j < image.height; j += row) {
        const v = floor - stem.top - j
        const x = stem.path(v)
        // Only what is as high as the flame has a reason to go.
        const close = Math.max(0, 1 - Math.abs(v - 34) / 46) * it.shy
        const depth = close && Math.max(0, 1 - Math.abs(x - (it.side < 0 ? left : right)) / 40)
        const h = Math.min(row, image.height - j)
        const shift = R(parted(x, v, part) - x - (it.side ?? 0) * 9 * close * depth)
        ctx.drawImage(image, 0, j, wide, h, from + shift, stem.top + j, wide, h)
      }
    }
    if (it.since !== Infinity) return
    for (const { x, y, small, due } of blossoms)
      if (it.bloom > due * 0.9) (small || it.bloom < due * 0.9 + 0.1 ? bud : flower)(ctx, x, y + 4)
  },
})

// ---- the lamp with the shade

const lampX = 5490
const pole = still(24, 60, ({ d }) => {
  d(ink, 9, 10, 5, 50)
  d('#694459', 10, 10, 3, 49)
  d('#bf7161', 10, 10, 1, 49)
  d(ink, 6, 53, 11, 7)
  d('#555073', 7, 54, 9, 5)
  d('#ffcc87', 7, 54, 9)
  d(ink, 7, 9, 9, 4)
  d('#8a86a6', 8, 10, 7, 2)
})
const top = ground(lampX) - 50

/** The shade from its closed side (1), its open side (-1) or while it turns. */
function shade({ d }, x, y, turned) {
  const wide = Math.abs(turned)
  const way = Math.sign(turned) || 1
  d(ink, x - 5, y - 15, 11, 16)
  d('#ffdd87', x - 4, y - 13, 9, 13)
  d(cream, x - 2, y - 11, 5, 9)
  d(ink, x - 6, y - 17, 13, 3)
  d('#8a86a6', x - 5, y - 16, 11)
  // Half a tin round it. What it covers stays dark.
  const from = way > 0 ? x + 5 - R(6 * wide) : x - 6
  const size = R(6 * wide) + 1
  d(ink, from - 1, y - 15, size + 2, 17)
  d('#4d4a68', from, y - 14, size, 15)
  d('#8a86a6', way > 0 ? from + size - 1 : from, y - 14, 1, 15)
  d('#625f80', from, y - 14, size)
  // Its handle.
  const grip = x + R(way * (4 + 5 * wide))
  d(ink, grip - 1, y - 9, 4, 5)
  d('#e9a35e', grip, y - 8, 2, 3)
}

const turning = 0.45
export const lamp = {
  id: 'thorns-lamp',
  x: lampX,
  y: ground(lampX),
  w: 14,
  h: 50,
  kind: {
    reach: 14,
    layer: 0,
    start(it, w) {
      it.west = w.kept(blockOf(w, 'thorns'))
      it.turned = turning
    },
    step(it, w, dt) {
      it.turned = Math.min(turning, it.turned + dt)
    },
    prompt: (it) => (it.west ? null : prompts.turn),
    use(it, w) {
      if (it.west) return
      it.west = true
      it.turned = 0
      w.noise('scrape', it.x, it.y - 40)
      open(w, 'thorns')
      return 'operate'
    },
    light: (it) => ({ x: it.x + (it.west ? -30 : 30), y: top - 7, radius: 80 }),
    atop(it, b, w) {
      const part = w.reduced ? 1 : it.turned / turning
      // The tin stands before the light on the side that is to stay dark: at first towards the thorns.
      const turned = Math.cos(part * Math.PI) * (it.west ? -1 : 1)
      pole(b.ctx, it.x, it.y + 1)
      shade(b, it.x, top + 11, turned)
      const lit = it.x + turned * -26
      emit(b.ctx, lit, top + 4, 74, '#ffcf7a', 1.15)
      emit(b.ctx, it.x + turned * -8, top + 4, 26, '#fff0c0', 0.8)
    },
  },
}
