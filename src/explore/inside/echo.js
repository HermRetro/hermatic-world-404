import { brush } from '../../art/brush.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const { sin, cos, max, min, PI } = Math
const width = 1280
const height = 508
const bed = 446
const ink = '#0d0c23'
const violet = '#413363'
const lilac = '#c399e2'
const aqua = '#88efed'
const brass = '#f9bb72'

// A shallow V between the adit and the instrument. The broken pillars
// beneath it give a fallen visitor two ways back onto the saddle.
const ledges = [
  [24, 1256, bed],
  [1108, 1256, 149],
  [978, 1054, 196],
  [870, 940, 248],
  [710, 826, 296],
  [583, 670, 246],
  [473, 545, 198],
  [286, 416, 149],
  [624, 683, 345],
  [496, 573, 395],
  [864, 933, 346],
  [972, 1082, 396],
]
const chime = { id: 'chime', floor: 7, x: 341, name: 'Strike stone chime' }

// Each old shell has a chain of sealed air chambers. A wave lights them
// in turn, from the mouth of the spiral all the way in to the pearl.
function fossil(b, x, y, radius, age, t) {
  const { line, disk, ctx } = b
  const awake = age >= 0
  const pulse = t * 2.4 + x
  const dark = awake ? '#183853' : '#2c244a'
  const seam = awake ? '#5899ac' : '#896ba1'
  const point = (i, scale) => {
    const r = radius * Math.exp(-i * 0.052) * scale
    const a = (i * PI) / 12 - 0.48
    return [x + r * cos(a), y + r * sin(a)]
  }

  if (awake) {
    halo(ctx, x, y, radius + 32, '#3dafa9')
    if (radius > 40) mantle(b, x, y, radius, smooth((age - 0.55) / 1.25), t)
  }
  for (let i = 0; i < 43; i++) {
    const open = age > i * 0.033
    const face = open ? blend('#357481', '#8fd3c7', 0.5 + 0.5 * sin(i * 0.45 - pulse)) : '#584477'
    const [u, v] = point(i, 1)
    const [a, h] = point(i + 1, 1)
    const [w, k] = point(i + 1.42, 0.29)
    const [s, m] = point(i + 0.42, 0.29)
    hull(b, dark, [
      [u, v],
      [a, h],
      [w, k],
      [s, m],
    ])
    hull(b, face, [[u, v], [a, h], [w, k], point(i + 0.38, 0.68)])
    line(dark, u, v, s, m, radius > 40 ? 2 : 1)
    if (i < 20) line(open ? '#79c2bd' : '#876a9e', ...point(i + 0.21, 0.96), ...point(i + 0.39, 0.73))
    line(open ? aqua : seam, u, v, a, h)
  }
  disk(awake ? aqua : seam, x, y, max(1, radius * 0.048))
}

// The mouth of the largest fossils opens as the sound passes through.
// Their soft parts emerge behind the shell, then drift in the current.
function mantle({ d, disk, line }, x, y, r, bloom, t) {
  if (!bloom) return
  const u = x + 0.63 * r
  const v = y - r * (0.25 + 0.18 * bloom)
  const h = r * 0.21 * bloom
  const pulse = sin(t * 1.6 + x)
  for (let i = 0; i < 5; i++) {
    const reach = (0.64 + 0.09 * (i % 3)) * r * bloom
    let a = u,
      k = v
    for (let j = 1; j <= 18; j++) {
      const f = j / 18
      const w = u + reach * (0.8 * f + 0.16 * sin(3 * f))
      const m = v + h * (0.33 * (i - 2) * f + f * sin(f * 5 - t * 2 + i * 0.87))
      line(i % 2 ? '#64b3bb' : '#85d6ca', a, k, w, m, max(1, h * 0.18 * (1 - f)))
      a = w
      k = m
    }
  }
  disk('#26516b', u, v + 1, h * 1.13, h)
  disk('#5598a5', u, v - 2, h * 1.09, h * 0.8)
  disk('#93dacd', u, v - h * 0.45, h * 1.04, h * 0.48)
  if (h < 5) return
  const a = u + h * 0.29
  const k = v - h * 0.14
  const blink = min(1, (((t + x) % 6) - 0.45) ** 2 * 38)
  if (blink < 0.1) {
    d(ink, a - h * 0.35, k, 0.7 * h, 2)
    return
  }
  disk(ink, a, k, h * 0.39, h * 0.39 * blink)
  disk('#fff4bd', a, k, h * 0.32, h * 0.32 * blink)
  disk('#213152', a + h * 0.07 * pulse, k, h * 0.14, h * 0.28 * blink)
  if (blink > 0.8) d('#fff8cd', a - 1, k - 2, 2, 1)
}

const vein = [
  [875, 88, 11],
  [1014, 96, 19],
  [981, 128, 18],
  [900, 117, 16],
  [940, 163, 25],
]

// Old shear planes in the rock catch violet light. The bright, flat
// surfaces are reserved for the quarried ends of the crystal columns.
function cavern() {
  const cut = woodcut(width, height, 1974)
  const b = cut.b
  const { d, between, line, ctx } = b
  for (let y = 0; y < height; y++) d(blend('#14122e', '#73567e', y / height), 0, y, width)
  for (let j = 0; j < 6; j++) {
    for (let x = 0; x < width; x++) {
      const y = 73 + 57 * j + 36 * sin(x / 103 + j) + 7 * sin(x / 39) + between(0, 2)
      d('#1b143738', x, y, 1, 24)
      d('#d78ada22', x, y + 23, 1, 2)
      if (b.rnd() < 0.09) d('#e9c7ff6b', x, y + between(2, 22), between(1, 3), 2)
    }
  }
  for (const [x, y] of [
    [142, 130],
    [712, 139],
    [1065, 329],
  ])
    halo(ctx, x, y, 172, '#b783d8')
  for (let i = 0; i < 72; i++) {
    const x = between(0, width)
    const h = between(27, 130)
    const a = x + between(-39, 39)
    hull(b, '#362958', [
      [x - 27, bed],
      [x - 15, bed - h + 25],
      [a, bed - h],
      [x + 23, bed],
    ])
    hull(b, '#4f3b6e', [
      [x - 27, bed],
      [x - 15, bed - h + 25],
      [a, bed - h],
      [x - 6, bed],
    ])
  }
  // A vein of uncut amethyst overhead mirrors the hanging chime
  // on the other side of the saddle.
  for (const [x, y, w] of vein) {
    const v = y - 1.35 * w
    hull(b, '#30264a', [
      [x - w, 0],
      [x + w + 31, 0],
      [x + w, v],
      [x, y],
      [x - w, v],
    ])
    hull(b, '#463364', [
      [x - w, 0],
      [x + 16, 0],
      [x - w * 0.35, v - 12],
      [x - w, v],
    ])
    hull(b, '#6e5088', [
      [x - w, v],
      [x - w * 0.35, v - 12],
      [x, y],
    ])
    hull(b, '#49356a', [
      [x - w * 0.35, v - 12],
      [x + w, v],
      [x, y],
    ])
    line('#84628e', x - w, v, x, y)
    line('#6b507f', x - w * 0.35, v - 12, x + 16, 0)
  }
  for (let x = 16; x < width; x += between(21, 77)) {
    const y = between(29, 69)
    const u = x + between(-12, 12)
    hull(b, ink, [
      [x - 15, 0],
      [x + 14, 0],
      [u, y],
    ])
    line('#55406a', u, y - 1, x + 9, 19)
  }
  for (let x = 0; x < width; x += between(8, 31)) {
    const y = between(5, 38)
    const u = x + between(-12, 12)
    hull(b, '#2a2148', [
      [x - 12, bed],
      [u - 8, bed - y + 7],
      [u, bed - y],
      [x + 11, bed],
    ])
    hull(b, '#392c58', [
      [x - 12, bed],
      [u - 8, bed - y + 7],
      [u, bed - y],
      [x, bed],
    ])
  }
  // An uneven mineral seam separates the shell bed from the older
  // cave behind it. Two openings run through the east fracture.
  for (let x = 0; x < width; x++) {
    const flank = 1 - smooth(min(x, width - x - 1) / 128)
    const h = Math.round(4 + 11 * drift(x / 119, 9) + 8 * drift(x / 30, 3) + flank * 65)
    ctx.clearRect(x, 0, 1, h)
    d(ink, x, h, 1, 12)
    d('#1f1838', x, h + 2, 1, 3 + drift(x / 12, 71) * 6)
    if (x % 17 < 11) d('#443556', x, h + 2)
  }
  for (const side of [-1, 1]) {
    for (let y = 0; y <= bed; y++) {
      const arch = 1 - smooth((y - 350) / 93)
      const route = side > 0 ? smooth(Math.abs(y - 115) / 37) : 1
      const rock = 2 + 30 * drift(y / 110, side + 29) + 12 * drift(y / 33, side)
      const gap = Math.round(rock * arch + 18 * (1 - route))
      ctx.clearRect(side < 0 ? 0 : width - gap, y, gap, 1)
      if (y < 85) continue
      const w = Math.round(14 + 12 * drift(y / 45, side + 4))
      const x = side < 0 ? gap : width - gap - w
      d(ink, x, y, w)
      d('#2a2145', x + 1, y, w * 0.61)
      if (y % 62 < 43) d('#443456', x + 2, y, 2)
    }
    for (let j = 0; j < 3; j++) {
      const x = side < 0 ? 9 + 8 * j : width - 9 - 8 * j
      const h = Math.round(between(65, 105) + 28 * j)
      const tip = x - side * (12 + 10 * j)
      hull(b, '#201830', [
        [x - 6, bed],
        [x - 7, bed - h + 24],
        [tip, bed - h],
        [x + 8, bed],
      ])
      line('#55426c', x - 5, bed - h + 24, tip, bed - h)
    }
    // Crystals grow upward from the same bed as the supports.
    for (let j = 0; j < 6; j++) {
      const x = side < 0 ? 18 + j * 14 : width - 22 - j * 15
      const u = x - side * between(1, 16)
      const v = bed - between(28, 75)
      hull(b, '#312449', [
        [x - 10, bed],
        [u - 6, v + 13],
        [u, v],
        [x + 12, bed],
      ])
      hull(b, violet, [
        [x - 10, bed],
        [u - 6, v + 13],
        [u, v],
        [x - 3, bed],
      ])
      line('#6d5083', u, v, u - 6, v + 13)
    }
  }
  return cut.finish()
}

function column(b, left, right, top) {
  const { d, line, between } = b
  const span = right - left
  const center = (left + right) / 2
  if (top < bed) {
    const w = span * 0.32
    hull(b, '#1e1939', [
      [left, top],
      [right, top],
      [center + w, top + 32],
      [center + w, bed],
      [center - w, bed],
      [center - w, top + 32],
    ])
    d('#332755', center - w, top + 6, w * 0.66, bed - top - 6)
    d('#463360', center - w + 2, top + 6, 3, bed - top - 6)
    d('#30254d', center + w - 7, top + 5, 3, bed - top - 5)
    for (let j = top + 31; j < bed - 12; j += between(20, 59)) {
      const x = between(center - w + 1, center + w - 14)
      line('#644676', x, j, x + 13, j - 7)
      line('#251b41', x, j + 2, x + 8, j - 2)
    }
    hull(b, '#795792', [
      [left, top],
      [center - 4, top],
      [center - w, top + 31],
    ])
    hull(b, violet, [
      [center - 4, top],
      [right, top],
      [center + w, top + 25],
    ])
    for (let i = 0; i < 3; i++) {
      const x = center - w + between(-7, 3)
      const y = bed - min(between(12, 72), bed - top - 24)
      hull(b, '#261f45', [
        [x - 7, bed],
        [x - 5, y + 10],
        [x + 3, y],
        [x + 15, bed],
      ])
      hull(b, '#3d305e', [
        [x - 7, bed],
        [x - 5, y + 10],
        [x + 3, y],
        [x, bed],
      ])
    }
  } else d(ink, 0, top, width, height - top)
  d(ink, left, top - 1, span, 8)
  d('#765998', left, top + 2, span, 3)
  d(lilac, left, top, span, 2)
  for (let x = left + 2; x < right - 10; x += between(11, 27)) {
    d('#ffe8ff', x, top, between(2, 9))
    line('#443465', x, top + 3, x - 3, top + 6)
    if (top === bed) d('#2e2347', x - 4, top + 8, between(4, 18), between(1, 7))
  }
}

function instrument(b, age) {
  const { d, line, disk, ctx } = b
  const x = chime.x,
    y = ledges[chime.floor][2] - 22
  const active = age >= 0
  const tone = active ? aqua : brass
  for (const dir of [-1, 1]) {
    const post = x + dir * 29
    d(ink, post - 4, y - 68, 9, 90)
    d('#745973', post - 2, y - 66, 3, 87)
    line(ink, post - 2, y - 45, post - dir * 16 - 2, y - 65, 4)
    d('#bf8583', post - 3, y - 9, 7, 2)
  }
  d(ink, x - 39, y - 70, 79, 9)
  d('#a67289', x - 38, y - 69, 77, 2)
  const sway = active ? 13 * sin(13 * age) * Math.exp(-1.4 * age) : 0
  const u = x + sway
  line(ink, x - 1, y - 63, u - 1, y - 49, 3)
  hull(b, ink, [
    [u - 10, y - 45],
    [u, y - 55],
    [u + 10, y - 45],
    [u + 7, y - 25],
    [u, y - 20],
    [u - 7, y - 25],
  ])
  hull(b, tone, [
    [u - 7, y - 44],
    [u, y - 52],
    [u + 8, y - 44],
    [u + 5, y - 26],
    [u, y - 23],
    [u - 5, y - 26],
  ])
  hull(b, '#483765', [
    [u, y - 51],
    [u + 7, y - 44],
    [u + 4, y - 27],
    [u, y - 24],
  ])
  d(ink, u - 1, y - 24, 3, 7)
  disk(tone, u, y - 17, 2)
  halo(ctx, u, y - 37, 39, tone)
  if (active && age < 2) {
    const radius = 165 * age
    for (let i = 0; i < 106; i++)
      d('#95eae1a0', x + radius * sin(i * 0.06), y - 40 + radius * cos(i * 0.06), 2)
  }
}

let walls
function paint(ctx, g) {
  walls ??= cavern()
  ctx.drawImage(walls, 0, 0)
  const b = brush(ctx, 338)
  const t = g.reduced ? 0 : g.time
  const active = g.finds.has('chime')
  const age = active ? (g.reduced ? 30 : t - (g.foundAt.chime ?? -100)) : -1
  for (const [x, y] of vein) {
    const strength = sin(t * 1.5 + x) ** 8
    const c = age > 2.7 ? aqua : lilac
    halo(ctx, x, y, 42, c)
    b.d(c, x - 2 * strength, y, 1 + 4 * strength)
    b.d(c, x, y - 2 * strength, 1, 1 + 4 * strength)
  }
  fossil(b, 132, 148, 117, age - 0.95, t)
  fossil(b, 210, 306, 43, age - 1.6, t)
  fossil(b, 641, 133, 51, age - 1.5, t)
  fossil(b, 767, 96, 24, age - 1.9, t)
  fossil(b, 1074, 331, 42, age - 2.4, t)
  for (let i = 0; i < 74; i++) {
    const x = b.rnd() * width
    const y = bed - ((t * 8 + b.rnd() * bed) % (bed - 44))
    b.d(active ? '#9af2e9a0' : '#e6bafc88', x + 3 * sin(t + i), y, 1 + (i % 4 === 0 ? 1 : 0), 1)
  }
  for (const [left, right, y] of ledges) column(b, left, right, y)
  instrument(b, age)
}

export default {
  id: 'echo',
  site: 'mines',
  name: 'Shell Choir',
  width,
  height,
  ledges,
  entries: ['adit', 'conch'],
  finds: [chime],
  paint,
}
