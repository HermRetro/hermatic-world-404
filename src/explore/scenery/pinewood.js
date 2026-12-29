import { brush } from '../../art/brush.js'
import { limb, rippled } from '../../lands/kit/behind/marks.js'
import { drift, speck, tint } from '../../lands/kit/paint/raster.js'
import { imageCache } from './cache.js'
import { woodcut } from './woodcut.js'
import { blend } from './palettes.js'
import { halo } from './light.js'
import { heartwood, spine } from './boughs.js'

const { sin, round, max } = Math
const half = 158
const bankTop = 100

export const girth = (i, height) => round(11 + (18 * i) / height + 7 * drift(i * 0.011, 3, 8))

// The shaft and the hillside meet at the crown walk. Measure the bark
// continuously from the high opening, through the deck, to the roots.
export function windpine({ d }, at, route, below = false) {
  const { height, bottom } = route
  const x0 = below ? bottom.x : 0
  const y0 = below ? round(bottom.y) - height : 0
  const end = below ? round(bottom.site.floor.surface(x0)) - y0 + 24 : height
  for (let i = below ? height : 0; i < end; i++) {
    const y = y0 + i
    const p = at(i)
    const flare = below ? 27 * max(0, 1 - (end - i) / 71) ** 2 : 0
    const x = x0 + spine(i)
    const w = girth(i, height) + round(flare)
    heartwood(d, p, x, y, w, i)
  }
}

// Distance along the walk, height, trunk radius, lean. Leave two windows
// through the stand, one onto the lit cottage and one around the lift.
const grove = [
  [197, 229, 9, -18],
  [303, 368, 21, 19],
  [400, 291, 11, 14],
  [692, 394, 19, -32],
  [1432, 396, 27, 22],
  [1731, 335, 18, -21],
]

function pigment(p) {
  const tone = (day, moon) => tint(p.night ? moon : day)
  return {
    shadow: tone('#181e38', '#101a33'),
    bark: tone('#322942', '#1c2540'),
    grain: tone('#503549', '#283352'),
    edge: tone('#875453', '#415577'),
    glint: tint(blend(p.rim, p.mid, 0.32)),
    deep: tone('#15263a', '#0f2036'),
    pine: tone('#1a3945', '#142c43'),
    needles: tone('#2c5458', '#20425b'),
    tips: tone('#4d786c', '#315777'),
    sun: tone('#b1a36a', '#5981a0'),
  }
}

// A spray has a broken sunlit crest and long, drooping needles underneath.
function spray(b, c, x, y, r, side, lit) {
  const { d, rnd } = b
  const h = r * (0.52 + rnd() * 0.25)
  for (let j = -r; j <= r; j++) {
    const u = j / r
    const mass = Math.sqrt(1 - u * u)
    const a = x + side * j
    const v = y + j * 0.25 - mass * h + rnd() * 3
    const depth = mass * (h * 1.31 + rnd() * 6)
    d(c.deep, a, v, 1, depth)
    d(c.pine, a, v, 1, depth * (0.46 + rnd() * 0.36))
    if (!lit) continue
    d(c.needles, a, v, 1, depth * (0.19 + rnd() * 0.32))
    if (rnd() > 0.36) d(c.tips, a, v - 1, 2, 1 + rnd() * 3)
    if (rnd() > 0.85 && j * side > 0) d(c.sun, a, v - 2, 2, 2)
  }
}

function branch(b, c, x, y, side, reach) {
  const { rnd } = b
  const fall = reach * (0.14 + rnd() * 0.49)
  const tip = (u) => [x + side * reach * u, y + fall * (u + 0.32 * sin(u * 4.1))]
  const path = [0, 0.29, 0.64, 1].map((u) => [...tip(u), 0.8 + reach * 0.046 * (1 - u)])
  limb(b, c.shadow, path)
  limb(
    b,
    c.bark,
    path.map(([a, v, w]) => [a, v - 0.34 * w, w * 0.6]),
  )
  for (let i = 1; i >= 0.12; i -= 0.13) {
    const [u, v] = tip(i)
    const r = round(4 + reach * (0.08 + rnd() * 0.055) * (1.32 - i * 0.66))
    const dip = rnd() * r * 0.85
    spray(b, c, u, v + dip, r, side, false)
    spray(b, c, u, v - rnd() * r, r, side, side > 0 || i > 0.63 || rnd() > 0.64)
    if (r > 9 && rnd() > 0.68) {
      for (let j = 0; j < 4; j++) {
        const a = u + j * 2
        const h = 8 + rnd() * 17
        b.d(j % 2 ? c.deep : c.pine, a, v + dip, 2, h)
        b.d(c.needles, a, v + dip + h - 4, 1, 6)
      }
    }
  }
}

function pine(c, seed, h, r, lean) {
  const base = h + 12
  const { b, finish } = woodcut(2 * half, base + 27, seed)
  const { d, rnd } = b
  const core = (i) => half + (i / h) * lean + 3 * sin(i / 47)
  for (let i = 0; i < h; i++) {
    const y = base - i
    const w = r * (1 - i / h) ** 0.55 * (0.91 + 0.67 * max(0, 1 - i / 43) ** 2)
    const x = core(i)
    const left = round(x - w - drift(i * 0.09, seed) * 3)
    const right = round(x + w + drift(i * 0.14, seed) * 2)
    d(c.shadow, left, y, right - left + 1)
    const grain = round(x - 0.54 * w + drift(i * 0.056, 41) * w * 0.81)
    d(c.bark, grain, y, right - grain + 1)
    d(c.grain, right - w * 0.41, y, w * 0.41 + 1)
    const rim = drift(i * 0.053, seed)
    if (rim > 0.32) d(c.edge, right - 2, y, 3)
    if (rim > 0.68) d(c.glint, right, y)
  }
  for (let j = 0; j < h * 0.51; j++) {
    const i = rnd() * h * 0.77 + 16
    const f = rnd() * 1.7 - 0.8
    const u = core(i) + f * r * (1 - i / h) ** 0.55
    d(f > 0.54 ? c.bark : rnd() > 0.65 ? c.grain : c.shadow, u, base - i, 1 + rnd() * 2, 4 + rnd() * 19)
  }
  for (const side of [-1, 1]) {
    const reach = side * r * (1.8 + rnd() * 0.6)
    const root = [
      [half + side * 0.53 * r, base - 25, r * 0.38],
      [half + reach * 0.42, base - 8, r * 0.53],
      [half + reach * 0.72, base, 6],
      [half + reach, base + 10, 1],
    ]
    limb(b, c.shadow, root)
    limb(
      b,
      side > 0 ? c.grain : c.bark,
      root.map(([a, v, w]) => [a, v - w * 0.45, w * 0.37]),
    )
  }
  for (let i = 0; i < 3; i++) {
    const side = i % 2 ? 1 : -1
    const y = 54 + i * 35 + rnd() * 23
    const x = core(y)
    const u = x + side * r * (1.12 + rnd() * 0.69)
    const v = base - y
    limb(b, c.bark, [
      [x, v, r * 0.14],
      [u, v - 11, 2],
      [u + side * 4, v - 19, 1],
    ])
    b.d(c.grain, u + side * 4, v - 19, 1, 4)
    if (side > 0) b.line(c.edge, x + r * 0.85, v - 8, u, v - 12)
  }
  for (let i = h * 0.44 + rnd() * 29; i < h - 8; i += (h - i < 96 ? 13 : 24) + rnd() * 13) {
    for (const side of [-1, 1]) {
      const length =
        (43 + r * 2.84) * (0.7 + rnd() * 0.34) * Math.min(1, (h - i) / Math.min(h * 0.47, 140))
      branch(b, c, core(i), base - i + rnd() * 23, side, length)
    }
  }
  for (let i = 4; i < 53; i += 6) {
    const side = rnd() < 0.5 ? 1 : -1
    spray(b, c, core(h - i) + side * i * 0.22, 10 + i, round(i * 0.25 + 3), side, true)
  }
  return finish()
}

export function fir(b, p, x, y, h, r, lean) {
  const tree = pine(pigment(p), round(b.rnd() * 1e6) + 1, h, r, lean)
  b.ctx.drawImage(tree, x - half, y - h - 12)
}

// The roots disappear into a continuous bed of moss and ferns. Its
// profile belongs to the trees, so it never slides away from their feet.
const beds = imageCache(3 * 1024 * 1024)
const profiles = new WeakMap()
const stride = 384
function profile(width, floor, c) {
  const heights = new Int16Array(width)
  const moss = new Uint8Array(width)
  const ferns = []
  const b = brush({}, 771)
  const { rnd } = b
  // Record each fern's seed without rasterizing needles outside the view.
  const survey = { rnd, d() {} }
  const edge = (i) =>
    round(
      floor(i) +
        bankTop +
        1 +
        16 * drift(i * 0.027, 21) +
        6 * drift(i * 0.13, 4) +
        0.033 * max(0, 108 - Math.min(i, width - i)) ** 2,
    )
  for (let i = 0; i < width; i++) {
    heights[i] = edge(i)
    if (heights[i] < 320 && rnd() < 0.46) moss[i] = round(1 + rnd() * 5)
  }
  for (let x = 92; x < width - 104; x += 41 + rnd() * 85) {
    const side = rnd() < 0.5 ? 1 : -1
    for (let k = 0; k < 9; k++) {
      const i = round(x + k * 5)
      const r = round(4 + sin(k * 0.39) * (5 + rnd() * 5))
      const lit = k % 3 === 0
      ferns.push({ x: i, r, side, lit, seed: b.seed() })
      spray(survey, c, i, heights[i] - 2, r, side, lit)
    }
  }
  return { heights, moss, ferns }
}

function understory(c, profile, left, right) {
  const { heights, moss, ferns } = profile
  const { b, finish } = woodcut(right - left, 320, 771, -left)
  // Tips and moss can extend one pixel beyond the column that owns them.
  for (let i = max(0, left - 1); i < right; i++) {
    const y = heights[i]
    if (y >= 320) continue
    b.d(c.shadow, i, y, 1, 320 - y)
    b.d(c.deep, i, y, 1, 7 + 21 * drift(i * 0.03, 8))
    if (moss[i]) b.d(c.pine, i, y - 1, 2, moss[i])
  }
  for (const { x, r, side, lit, seed } of ferns) {
    if (x + r + 1 < left || x - r >= right) continue
    spray(brush(b.ctx, seed), c, x, heights[x] - 2, r, side, lit)
  }
  return finish()
}

// Thin gaps in the crown break up the shaft. Soften both ends where the
// light meets the needles and the forest floor, well behind the path.
function sunlight(p) {
  const { b, finish } = woodcut(242, 286, 1)
  const light = Array.from({ length: 96 }, (_, alpha) => tint(p.light, alpha))
  for (let i = 0; i < 80; i++) {
    const open = drift(i * 0.105, 5, 7) * drift(i * 0.039, 13, 97) * Math.min(1, i / 7, (79 - i) / 14)
    for (let y = 0; y < 286; y += 2) {
      const intensity = open * Math.min(1, y / 88, (286 - y) / 125)
      const alpha = round(intensity * (p.night ? 68 : 95))
      if (alpha > 0) b.d(light[alpha], i + 151 - y * 0.52, y, 1, 2)
    }
  }
  return finish()
}

function breeze(t, x) {
  return sin(t * 1.17 - x * 0.011) * 1.7 + sin(t * 2.17 - x * 0.023)
}

function seeds(b, p, x, y, t) {
  for (let i = 0; i < 26; i++) {
    const age = (t * (0.08 + speck(i, 42) * 0.04) + speck(i, 1)) % 1
    const phase = i * 2.4 + t * 1.9
    const u = x + 71 * (speck(i, 19) - 0.5) + 65 * age + sin(phase) * 10
    const v = y + 142 * age + 3 * breeze(t, u - x)
    const light = sin(age * Math.PI) * (0.61 + sin(phase * 1.3) * 0.38)
    if (light < 0.08) continue
    b.ctx.globalAlpha = light
    if (i % 4 === 0) b.line(p.rim, u, v, u + sin(phase) * 4, v + 2)
    if (light > 0.66) halo(b.ctx, u, v, 7, p.light)
    b.d(p.light, u, v, light > 0.81 ? 2 : 1)
  }
  b.ctx.globalAlpha = 1
}

export function pinewood(p, site, parallax) {
  const c = pigment(p)
  const floor = (x) => round(site.floor.surface(site.left + x / parallax) * parallax) - 23
  const width = round((site.right - site.left) * parallax)
  let rays
  function* floorTiles(left, right) {
    for (let x = max(0, Math.floor(left / stride) * stride); x < Math.min(width, right); x += stride) {
      const key = [site.id, p.night, width, x].join('/')
      let tile = beds.get(key)
      if (!tile) {
        if (!profiles.has(site)) profiles.set(site, profile(width, floor, c))
        const image = understory(c, profiles.get(site), x, Math.min(width, x + stride))
        tile = beds.put(key, { image, x })
      }
      yield tile
    }
  }
  const trees = grove.map(([at, h, r, lean]) => {
    const x = round(at * parallax)
    const y = floor(x) + 15
    return { at, h, r, lean, x, y, image: null }
  })
  function prepare(tree) {
    tree.image ??= pine(c, tree.at + 7751, tree.h, tree.r, tree.lean)
  }
  function paint(ctx, left, ground, t) {
    for (const tree of trees) {
      const { h, x, y } = tree
      const u = x + left
      const v = y + ground - h - 12
      if (u < -half || u > ctx.canvas.width + half || v > ctx.canvas.height) continue
      prepare(tree)
      const gust = breeze(t, x)
      rippled(ctx, tree.image, u - half, v, (i) => gust * ((i - half) / 98) ** 2)
    }
    for (const tile of floorTiles(-left, ctx.canvas.width - left))
      ctx.drawImage(tile.image, left + tile.x, ground - bankTop)
    const b = brush(ctx)
    for (const gap of [469, 1397]) {
      const x = round(gap * parallax)
      const y = ground + floor(x)
      if (left + x + 230 < 0 || left + x - 73 > ctx.canvas.width || y > ctx.canvas.height + 286) continue
      const gust = breeze(t, x)
      ctx.globalAlpha = 0.86 + gust * 0.05
      rays ??= sunlight(p)
      ctx.drawImage(rays, left + x - 55 + round(gust), y - 286)
      halo(ctx, left + x + 28, y - 49, 87, p.light)
      seeds(b, p, left + x, y - 150, t)
    }
  }
  paint.prepare = function* (left, right) {
    yield* floorTiles(left, right)
    for (const tree of trees) if (tree.x + half >= left && tree.x - half <= right) yield prepare(tree)
  }
  return paint
}
