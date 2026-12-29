import { brush } from '../../art/brush.js'
import { hull, poses, smooth } from '../../lands/kit/behind/marks.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { cedar, heartwood, sprig } from '../scenery/boughs.js'
import { halo } from '../scenery/light.js'
import { palette, blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const { sin, cos, round, max, min, sqrt } = Math
const dark = '#101025',
  deep = '#1d1a35',
  bark = '#412641',
  gold = '#ffcd7e',
  mint = '#a5f4cd'
const width = 1160,
  height = 568
// The low brackets are the way back to the road. From the same fork,
// the high path crests, then falls away into a pocket of hanging silk.
const ledges = [
  [24, 1136, 506],
  [655, 843, 450],
  [412, 606, 402],
  [277, 370, 350],
  [24, 228, 298],
  [282, 373, 249],
  [438, 552, 224],
  [604, 722, 174],
  [796, 897, 196],
  [976, 1136, 228],
]
const silk = { id: 'silk', x: 1031, floor: 9, name: 'Unwind silk' }

// Irregular tiers of colour follow the pores of the underside. Leave
// the thin top cut at the exact height of the collision surface.
function bracket({ d, rnd }, ledge) {
  const [a, z, y] = ledge
  const r = (z - a) / 2
  const low = y === ledges[1][2]
  for (let j = a; j <= z; j++) {
    const u = (j - a) / r - 1
    const arch = sqrt(max(0, 1 - u * u))
    const fleck = drift(j * 0.17, y)
    const depth = round(4 + arch * (low ? 10 : min(34, 0.4 * r) + 8 * drift(j * 0.055, y)))
    const lip = round(2 + arch * (low ? 5 : 5 + 6 * drift(j / 26, y) + fleck * 4))
    d(dark, j, y, 1, depth)
    d(fleck > 0.55 ? '#43243b' : '#66334a', j, y + 2, 1, depth - 5)
    d('#8c4244', j, y + 2, 1, lip)
    if (!low && rnd() < 0.55) d('#bf6046', j, y + lip + 2, 1, arch * rnd() * 7)
    d('#bd6040', j, y + 2, 1, round(lip * 0.68))
    d('#de8850', j, y + 1, 1, 2 + 2 * fleck)
    d(gold, j, y, 1, 2)
    if (rnd() > 0.35) d('#ffefb0', j, y)
    if (arch > 0.35 && rnd() > 0.8) d('#f19660', j, y + 5 + 3 * fleck, 2)
  }
}

// A high knothole gives a glimpse into the pine crown. Extend a few
// narrow bands of the same light between the roots below the opening.
function skylight(b, p) {
  const { d, ctx } = b
  for (let j = 0; j < 173; j++) {
    const x = 214 - 0.28 * j + 8 * sin(j / 35)
    const w = round(55 * sin((Math.PI * j) / 173) + 11 * drift(j * 0.044, 10))
    d(dark, x - w - 8, j, w * 2 + 16)
    d(p.mid, x - w - 4, j, w * 2 + 8)
    d(blend(p.far, p.haze, smooth(j / 91)), x - w, j, 2 * w)
    for (const [base, h] of [
      [245, 122],
      [156, 93],
      [217, 68],
      [194, 57],
    ]) {
      const start = 145 - h
      const r = (j - start) * 0.23 + ((j - start) % 13) * 0.37 + (j % 3)
      if (j > start) {
        const a = max(x - w, base - r),
          z = min(x + w, base + r)
        if (a < z) d(base === 245 ? p.far : p.mid, a, j, z - a)
      }
    }
    if (j > 126 + 15 * sin(x / 15)) d(p.mid, x - w, j, 2 * w)
  }
  halo(ctx, 197, 70, 145, p.rim)
  for (const [x, span] of [
    [157, 18],
    [189, 31],
    [227, 10],
  ]) {
    for (let j = 0; j < 348; j++) {
      const alpha = round(27 * (1 - j / 348))
      d(p.light + alpha.toString(16).padStart(2, '0'), x + j * 0.54, 78 + j, span + j * 0.09)
    }
  }
}

const lanterns = [
  [95, 122],
  [411, 91],
  [568, 273],
  [785, 349],
  [950, 118],
]
// A split trunk with flared roots. Let the skyline between the sprays
// show through the gaps in the crown, even on the high western approach.
function trunk(b, p) {
  const { d, ctx, rnd } = b
  const c = cedar(p)
  for (let j = 0; j < height; j++) {
    for (const side of [-1, 1]) {
      const root = smooth((j - 350) / 158)
      const inset = round(
        (29 + 9 * sin(j / 39 + side) + 21 * drift(j / 61, side) + 3 * drift(j / 11, side)) * (1 - root),
      )
      const x = side < 0 ? inset : width - inset - 1
      const r = round(16 + 6 * cos(j / 43) + 6 * drift(j / 67, side) + 22 * root)
      heartwood(d, p, x - side * r, j, r, j + side * 119)
      ctx.clearRect(side < 0 ? 0 : width - inset, j, inset, 1)
      d(dark, x, j)
    }
  }
  for (let x = 0; x < width; x++) {
    const end = min(x, width - x)
    const margin = 62 * (1 - smooth(end / 126))
    const edge = round(10 + margin + 26 * drift(x / 74, 18) + 15 * drift(x / 19, 22))
    ctx.clearRect(x, 0, 1, edge)
    if (end < 36) continue
    const h = round(24 + 6 * sin(x / 20) + rnd() * 9)
    d(dark, x, edge, 1, h + 3)
    d(c.deep, x, edge + 1, 1, h)
    d(c.pine, x, edge + 1, 1, h * 0.55)
    if (rnd() < 0.43) d(c.moss, x, edge + 1, 1, rnd() * 8)
  }
  // The ragged needles follow the same timber as the galleries.
  for (let x = 50; x < width - 49; x += 20 + round(29 * rnd())) {
    const end = min(x, width - x)
    const base = 38 + 44 * (1 - smooth(end / 131)) + 12 * sin(x / 64)
    const r = 27 + round(rnd() * 21)
    for (let i = -r; i <= r; i++) {
      const tooth = 1 + rnd() * 5
      const arch = sqrt(max(0, 1 - (i / r) ** 2))
      const y = round(base - (24 + 6 * sin(x)) * arch - 6 * drift((i + x) / 6, x))
      d(c.deep, x + i, y, 1, arch * 35 + tooth)
      d(c.pine, x + i, y, 1, arch * 22 + tooth)
      if (rnd() > 0.24) d(c.moss, x + i, y, 2, arch * 9 + tooth)
      if (rnd() > 0.74) d(c.tips, x + i, y, 2)
    }
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? 55 : width - 55
    sprig(b, c, x, side < 0 ? 174 : 132, side, 0.9)
    sprig(b, c, x, side < 0 ? 157 : 109, side, 0.65)
  }
}

function shell(night) {
  const { b, finish } = woodcut(width, height, 437)
  const { d, rnd, ctx } = b
  const p = palette({ id: 'whispering-pines' }, night)
  d('#221a36', 0, 0, width, height)
  halo(ctx, 201, 132, 274, night ? '#6fb6dd' : '#f59b61')
  halo(ctx, 792, 401, 338, '#2ea884')
  for (let i = 0; i < 26; i++) {
    const x = rnd() * width
    const w = round(rnd() * 35 + 5)
    for (let j = 0; j < height; j++) {
      const u = x + drift(j / 136, i) * 45
      d('#110e272e', u, j, w)
      d('#1611285e', u + 3, j, 3)
    }
  }
  skylight(b, p)
  // The twisted faces overlap the backs of every bracket, even at
  // the split between the upper run and the taproot.
  for (const [x, r] of [
    [27, 77],
    [301, 43],
    [469, 54],
    [682, 49],
    [858, 39],
    [1109, 68],
  ]) {
    for (let j = 0; j < height; j++) {
      const curve = round(30 * sin(0.011 * j + x) + 24 * drift(j / 87, x))
      const root = round(53 * (max(0, j - 367) / 140) ** 2)
      heartwood(d, p, x + curve, j, r + root, j + x)
    }
  }
  for (let x = 0; x < width; x++) {
    const edge = round(8 + 43 * drift(x * 0.011, 28) + 8 * drift(x * 0.09, 5))
    d(dark, x, 0, 1, edge)
    if (rnd() < 0.08) d(dark, x, edge - 1, 1, 18 * rnd() + 2)
    const moss = round(drift(x / 14, 3) * 5)
    d(dark, x, 506, 1, height - 506)
    d('#2d4c53', x, 506, 1, 9 + moss)
    d('#558977', x, 506, 1, 4 + moss)
    d('#a8ca89', x, 506, 1, 2 + moss / 2)
    if (rnd() < 0.3) d('#c9d894', x, 505, 1, 2)
  }
  for (let i = 0; i < 21; i++) {
    const x = 50 + rnd() * (width - 100)
    for (let j = 0; j < 9; j++) {
      const u = x + rnd() * 42,
        v = 506 - rnd() * 30 - 3
      b.line('#203042', x + 16, 506, u, v, 2)
      b.disk(j % 2 ? '#295356' : '#336564', u, v, 2, 4)
    }
  }
  for (const [x, y] of [
    [126, 504],
    [375, 495],
    [611, 498],
    [921, 505],
  ]) {
    for (let j = -3; j <= 3; j++) {
      const u = x + j * 11,
        v = y - 40 + rnd() * 24
      b.line('#407073', u + 3, 505, u, v, 2)
      b.disk('#31635b', u, v - 2, 7, 6)
      b.disk('#5b9992', u, v - 3, 6, 5)
      d('#8bbdad', u - 4, v - 7, 5)
      d('#31635b', u - 6, v, 13, 3)
      d('#75a997', u - 3, v, 7)
    }
    halo(ctx, x, y - 34, 61, '#64ffd2')
  }
  // Sticky resin catches light in the same places as the hanging silk.
  for (const [x, y] of lanterns) {
    halo(ctx, x, y, 87, '#54f5c2')
    for (let j = 0; j < 13; j++) {
      const end = j === 6 ? y : y * (0.38 + rnd() * 0.52)
      const delta = (j - 6) * 4
      for (let k = 0; k < end; k++) {
        const u = x + delta + round(sin(k * 0.047 + j) * 2)
        d('#21434c', u, k)
        if (rnd() < 0.18) d('#3c6b69', u - 1, k, 3)
        if (rnd() < 0.018) d('#78bdaa', u, k, 1, 3)
      }
      b.disk('#477574', x + delta + round(sin(end * 0.047 + j) * 2), end, 2, 4)
    }
  }
  trunk(b, p)
  return finish()
}

// A rubbed carving in the sheltered root below the west bracket hints at
// the shape folded up high above it. Four live eyes on the return trip.
function carving(b, awake) {
  const line = awake ? '#74c7a6' : '#98645a'
  const glow = awake ? gold : '#ca9061'
  b.disk(line, 89, 406, 3, 16)
  for (const sign of [-1, 1]) {
    let x = 89,
      y = 406
    for (const [u, v] of [
      [29, -24],
      [52, -28],
      [35, -4],
      [18, 1],
      [27, 4],
      [31, 28],
      [12, 18],
      [0, 0],
    ]) {
      const end = 89 + sign * u
      b.line(line, x, y, end, 406 + v, 2)
      x = end
      y = 406 + v
    }
    for (const [u, v] of [
      [29, -13],
      [18, 10],
    ]) {
      const a = 89 + sign * u
      b.disk(line, a, 406 + v, 5)
      b.disk(bark, a, 406 + v, 4)
      b.disk(glow, a, 406 + v, 2)
      if (awake) halo(b.ctx, a, 406 + v, 21, gold)
    }
  }
}

function flock(b, x, y, t, n) {
  for (let i = 0; i < n; i++) {
    const u = x + sin(i * 5 + t * 0.68) * (16 + i * 4)
    const v = y + cos(i * 1.8 + t * 0.83) * 16 + sin(i + t * 0.5) * 11
    const r = round(1 + sin(8 * t + i))
    const light = i % 2 ? mint : gold
    b.d(light, u - r, v, 1 + 2 * r)
    b.d(light, u, v - 1)
    halo(b.ctx, u, v, 15, light)
  }
}

// The eyes on the two hindwings echo the three lights over a knot.
const moth = poses(
  144,
  122,
  (b, frame) => {
    const spread = 0.18 + (0.82 * frame) / 12
    for (const side of [-1, 1]) {
      const shape = (colour, points) =>
        hull(
          b,
          colour,
          points.map(([x, y]) => [x * side * spread, y]),
        )
      shape('#306466', [
        [0, 0],
        [28, -9],
        [41, 8],
        [32, 30],
        [43, 50],
        [22, 38],
        [9, 22],
      ])
      shape('#68ba97', [
        [1, 1],
        [28, -8],
        [39, 11],
        [28, 28],
        [39, 46],
        [22, 34],
      ])
      shape('#3d7e70', [
        [2, -4],
        [18, -32],
        [54, -41],
        [67, -34],
        [47, 2],
        [24, 13],
        [0, 2],
      ])
      shape(mint, [
        [2, -4],
        [20, -31],
        [53, -39],
        [64, -34],
        [44, 1],
        [24, 9],
        [2, 1],
      ])
      shape(gold, [
        [8, -13],
        [18, -32],
        [53, -40],
        [67, -34],
        [58, -31],
        [30, -30],
      ])
      shape('#71c7a4', [
        [5, -5],
        [51, -28],
        [38, -5],
        [28, 4],
      ])
      for (const [x, y] of [
        [34, -13],
        [24, 16],
      ]) {
        const a = x * side * spread
        b.disk('#26545c', a, y, round(6 * spread), 6)
        b.disk(gold, a, y, round(4 * spread), 4)
        b.disk(dark, a, y, round(2 * spread), 3)
        b.d('#fff5c6', a, y - 2, 2)
      }
      b.line(gold, 0, -8, side * 10, -21)
      b.line(gold, side * 10, -21, side * 15, -22)
    }
    b.disk('#bf7353', 0, 4, 4, 15)
    b.disk(gold, 0, -5, 5, 8)
    b.disk('#fff5bc', 0, -8, 3, 4)
  },
  60,
)

function cocoon(b, g, t) {
  const { ctx, d, disk } = b
  const open = g.finds.has('silk')
  const x = silk.x,
    y = ledges[silk.floor][2] - 65
  d('#9b805c', x, 13, 1, y - 34)
  disk(deep, x, y, 15, 26)
  d(gold, x, y - 26, 1, 7)
  for (let j = -20; j <= 21; j++) {
    const r = round(12 * sqrt(1 - (j / 22) ** 2))
    d(j % 5 ? '#824554' : '#b06351', x - r, y + j, 2 * r)
    if (!open) {
      d(j % 5 ? gold : '#df854f', x - r, y + j, r * 1.45)
      d('#fcedad', x - 0.68 * r + sin(j * 0.27), y + j, 2)
      d('#a64c45', x + r * (0.37 * sin(j * 0.42) - 0.46), y + j)
    } else if (j < 10) d(deep, x - 2 - j * 0.18, y + j, 6 - j * 0.32)
  }
  if (!open) {
    halo(ctx, x, y, 53, gold)
    b.line(gold, x, y + 22, x + 1, y + 43)
    disk(gold, x + 1, y + 43, 3)
    return
  }
  const age = g.reduced ? 2 : g.time - (g.foundAt.silk ?? -100)
  const rise = smooth(age / 1.35)
  const glide = smooth((age - 1.2) / 5)
  const u = x - 116 * rise - glide * (280 + 210 * sin(t * 0.32))
  const v = y - 80 * rise + glide * (203 + 78 * sin(t * 0.72)) + rise * 8 * sin(t * 2.4)
  halo(ctx, u, v, 113, mint)
  moth(ctx, u, v, round(rise * (8 + 4 * sin(t * 5))))
}

let picture, moonlit, shelves
function paint(ctx, g) {
  if (!picture || moonlit !== g.night) {
    picture = shell(g.night)
    moonlit = g.night
  }
  if (!shelves) {
    const { b, finish } = woodcut(width, height, 246)
    for (const ledge of ledges.slice(1)) bracket(b, ledge)
    shelves = finish()
  }
  ctx.drawImage(picture, 0, 0)
  const b = brush(ctx)
  const t = g.reduced ? 0 : g.time
  const awake = g.finds.has('silk')
  for (const [x, y] of lanterns) {
    const light = awake ? mint : '#83cca9'
    halo(ctx, x, y, awake ? 104 : 44, light)
    b.disk(light, x + 2 * sin(y * 0.047 + 6), y, 2, 4)
    const phase = (t * 0.23 + x * 0.86) % 1
    if (phase < 0.67) {
      const v = y + phase * phase * 258
      b.d(light, x, v, 1, 1 + phase * 6)
      halo(ctx, x, v, 11, light)
    }
  }
  carving(b, awake)
  for (let i = 0; i < 54; i++) {
    const x = 43 + b.rnd() * 1062 + sin(i + t * 0.47) * 13
    const y = 496 - ((429 * b.rnd() + t * 5) % 429)
    b.d(awake ? mint + 'b0' : '#dfb99079', x, y)
  }
  if (awake)
    for (const [x, y] of [
      [224, 263],
      [343, 432],
      [598, 356],
      [822, 178],
    ])
      flock(b, x, y, t, 7)
  cocoon(b, g, t)
  ctx.drawImage(shelves, 0, 0)
}

export default {
  id: 'hollow',
  site: 'whispering-pines',
  name: 'The Lantern Tree',
  width,
  height,
  ledges,
  entries: ['heartwood', 'taproot'],
  finds: [silk],
  paint,
}
