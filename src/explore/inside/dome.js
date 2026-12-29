import { brush } from '../../art/brush.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const width = 1050
const height = 610
const base = 554
const { sin, cos, PI, round } = Math

// The two banks of weights climb to the same bearing. The gallery
// following the tube to the west is an optional detour from the rail.
const ledges = [
  [24, 1026, base],
  [219, 304, 505],
  [350, 433, 459],
  [474, 550, 412],
  [598, 724, 364],
  [475, 551, 318],
  [369, 444, 270],
  [154, 330, 220],
  [767, 842, 316],
  [891, 981, 268],
  [717, 845, 220],
  [956, 1024, 505],
  [852, 921, 458],
  [757, 819, 411],
]
const dial = { id: 'eclipse', x: 247, floor: 7, name: 'Turn eclipse dial' }

export default {
  id: 'dome',
  site: 'observatory',
  name: 'Eclipse Dome',
  width,
  height,
  ledges,
  entries: ['meridian', 'zenith'],
  finds: [dial],
  paint,
}

const dark = '#100e23'
const steel = '#222039'
const shadow = '#383052'
const bronze = '#774459'
const copper = '#bb705c'
const gilt = '#e69e68'
const sun = '#ffe09b'
const ivory = '#fff7c7'
const azure = '#a4e9fb'

// The long window goes from the clouds at the bottom of the shaft to
// the patch of clear sky over the lens. Leave the western sector bare.
function sky(b, night) {
  const { d, disk, line, rnd } = b
  const haze = night ? '#6092be' : '#de8d8f'
  const glow = night ? '#3a5082' : '#5d4b90'
  for (let i = 0; i < 96; i++) {
    const color = i < 56 ? blend('#080d28', glow, i / 56) : blend(glow, haze, (i - 56) / 40)
    d(color, 20, 8 + i * 5, width - 40, 5)
  }
  for (let i = 0; i < 960; i++) {
    const x = 24 + rnd() * 1002,
      y = 12 + rnd() * 405
    d(i % 3 ? '#e3ddf881' : '#7e8ee1', x, y)
    if (i % 32 === 0) {
      d('#eef5f674', x - 2, y, 5)
      d('#eef5f674', x, y - 2, 1, 5)
      halo(b.ctx, x, y, 14, azure)
    }
  }
  for (let i = 0; i < 3; i++) {
    const tint = blend(haze, steel, 0.44 + i * 0.23)
    for (let x = 22; x <= 1027; x++) {
      const y = round(
        425 +
          i * 18 -
          39 * Math.abs(sin(x / 76 + i)) -
          21 * sin(x / 47 + 4 * i) -
          11 * sin(x / 20 + i) -
          rnd() * 3,
      )
      d(tint, x, y, 1, 510 - y)
    }
  }
  d(steel, 20, 464, width - 40, 100)
  for (let x = 60; x < width; x += 134) {
    d(shadow, x, 462, 34, 93)
    disk(steel, x + 17, 440, 27)
    d(steel, x - 10, 440, 54, 28)
    d(shadow, x - 8, 436, 3, 75)
    for (let i = -1; i <= 1; i++) {
      d(dark, x + 14 + i * 12, 438, 6, 22)
      d('#ffc98691', x + 15 + i * 12, 439, 3, 15)
    }
  }
  // Radial ribs meet the rail encircling the dome.
  for (const x of [321, 480, 625, 813, 1040]) {
    const u = x + round((525 - x) * 0.22)
    line(steel, x - 6, 338, u - 6, 12, 13)
    line(shadow, x - 4, 341, u - 4, 12, 3)
    for (let v = 335; v < base; v += 34) {
      d(steel, x - 9, v, 19, 34)
      d(shadow, x - 7, v, 5, 34)
      d(dark, x - 12, v, 25, 3)
    }
  }
  for (const side of [-1, 1]) {
    for (let y = 60; y < base; y++) {
      const w = round(15 + 13 * (1 - smooth((y - 119) / 68)) + 19 * smooth((y - 411) / 122))
      const x = side < 0 ? 19 - w / 2 : width - 19 - w / 2
      d(dark, x, y, w)
      d(shadow, x + 3, y, w - 7)
      d(steel, x + 6, y, w - 11)
      d(bronze, x + 3, y, 2)
      const outside = Math.floor(19 - w / 2)
      b.ctx.clearRect(side < 0 ? 0 : width - outside, y, outside, 1)
    }
    for (const y of [132, 402, 530]) {
      const x = side < 0 ? 19 : width - 19
      d(dark, x - 19, y - 5, 38, 12)
      d(bronze, x - 17, y - 4, 34, 7)
      d(copper, x - 17, y - 4, 34, 2)
      disk(dark, x, y, 7)
      disk(gilt, x, y, 3)
    }
  }
}

// Segmented copper shell. Clip the stars and suspension rods with the
// same elliptical crown so the skyline continues over the curved ribs.
function roof(b) {
  const { d, ctx, disk } = b
  const eave = (x) => round(133 - 129 * Math.sqrt(1 - ((2 * x) / width - 1) ** 2))
  for (let x = 0; x < width; x++) {
    const y = eave(x)
    ctx.clearRect(x, 0, 1, y)
    const seam = x % 41 < 2
    d(dark, x, y, 1, 21)
    d(seam ? steel : bronze, x, y + 2, 1, 10)
    d(seam ? bronze : copper, x, y + 2, 1, 2)
    d(shadow, x, y + 12, 1, 6)
    d(bronze, x, y + 19)
  }
  for (let x = 41; x < width - 20; x += 82) {
    const y = eave(x) + 10
    disk(dark, x, y, 6)
    disk(bronze, x, y, 4)
    disk(gilt, x - 1, y - 1, 2)
  }
}

function girder(b, x, y, to, bottom, w = 11) {
  b.line(dark, x - (w >> 1), y, to - (w >> 1), bottom, w)
  b.line(shadow, x - 2, y, to - 2, bottom, 3)
  b.line(bronze, x - 3, y, to - 3, bottom)
}

// A thick refractor on its polar mount. Set the centres of the annular
// collars on the optical axis, including the drawtube at the bottom.
function refractor(b) {
  const { disk, d, line } = b
  const point = (x, r) => [x - r / 2, round(x / 2) + 63 + r]
  function barrel(x, end, r, brass = false) {
    const tones = brass ? [bronze, copper, '#daa371'] : ['#282541', '#534064', '#816078']
    for (const [a, z, color] of [
      [-r, r, dark],
      [3 - r, r - 3, tones[0]],
      [4 - r, 0, tones[1]],
      [6 - r, 10 - r, tones[2]],
      [r - 9, r - 7, tones[1]],
    ]) {
      hull(b, color, [point(x, a), point(end, a), point(end, z), point(x, z)])
    }
  }
  for (const s of [-1, 1]) {
    girder(b, 636, 383, 636 + s * 115, base, 23)
    girder(b, 636, 447, 636 + s * 95, base - 27)
  }
  barrel(300, 676, 49)
  barrel(676, 803, 37)
  barrel(803, 852, 21)
  for (const [x, r] of [
    [289, 56],
    [320, 53],
    [427, 53],
    [512, 53],
    [660, 53],
    [785, 41],
    [840, 24],
  ])
    barrel(x, x + 18, r, true)
  for (const collar of [329, 436, 521, 669]) {
    for (let i = -3; i <= 3; i++) disk(i < 0 ? sun : bronze, ...point(collar, i * 12), 2)
  }
  for (let x = 351; x < 649; x += 8) {
    const length = (x - 351) % 40 ? 5 : 11
    line('#9f7893', ...point(x, -31), ...point(x, length - 31))
  }
  line(azure, ...point(288, -47), ...point(288, 45), 3)
  halo(b.ctx, 288, 207, 47, azure)
  for (const [r, c] of [
    [69, dark],
    [66, bronze],
    [61, steel],
    [51, dark],
    [47, shadow],
    [26, dark],
    [22, copper],
    [16, steel],
    [9, bronze],
  ])
    disk(c, 636, 385, r)
  for (let i = 0; i < 48; i++) {
    const a = (i * PI) / 24
    d(copper, 635 + 56 * cos(a), 384 + 56 * sin(a), i % 4 ? 1 : 3, 3)
  }
}

function sill({ d }, ledge) {
  const [x, end, y] = ledge
  const w = end - x + 1
  d(dark, x - 1, y, w + 2, 10)
  d(bronze, x, y, w, 6)
  d(copper, x, y, w, 3)
  d(sun, x, y, w)
  for (let u = x + 7; u < end - 3; u += 15) {
    d(steel, u, y + 1, 1, 5)
    d(gilt, u + 1, y + 4, 2)
  }
}

function frame(night) {
  const cut = woodcut(width, height, 943)
  const b = cut.b
  const { d, disk } = b
  sky(b, night)
  // Suspension rods support the two viewing galleries.
  for (const x of [307, 728, 832]) {
    const y = ledges[7][2]
    d(dark, x - 2, 12, 5, y - 12)
    d(bronze, x - 1, 12, 1, y - 12)
    d(steel, x - 5, y - 16, 11, 16)
    d(copper, x - 5, y - 15, 11, 2)
  }
  // Stay on the far side of the steps. The highest stops brace
  // directly into the wall or the next girder instead of open air.
  for (const [n, foot] of [
    [1, 310],
    [2, 490],
    [3, 615],
    [11, 1015],
    [12, 992],
    [13, 906],
  ]) {
    const [left, right, y] = ledges[n]
    const x = (left + right) >> 1
    girder(b, x - 18, y, foot, base, 15)
    girder(b, x, y, x, base)
    for (let v = y + 17; v < base; v += 30) d(copper, x - 1, v, 2, 2)
  }
  girder(b, 960, 268, 1022, 347, 15)
  girder(b, 930, 268, 1022, 347)
  girder(b, 799, 316, 890, 458, 15)
  girder(b, 811, 316, 810, 411)
  girder(b, 163, 220, 29, 319, 15)
  girder(b, 218, 220, 29, 319)
  for (const [x, y] of [
    [29, 319],
    [1021, 347],
  ]) {
    disk(dark, x, y, 12)
    disk(bronze, x, y, 8)
    disk(steel, x, y, 5)
  }
  refractor(b)
  for (const n of [1, 2, 3, 5, 6, 8, 9, 11, 12, 13]) {
    const [x, z, y] = ledges[n]
    const u = (x + z) >> 1
    hull(b, dark, [
      [x, y],
      [z, y],
      [u + 9, y + 26],
      [u - 9, y + 26],
    ])
    disk(dark, u, y + 21, 10)
    disk(bronze, u, y + 21, 7)
    disk(gilt, u, y + 21, 3)
  }
  d(dark, 18, base, width - 36, height - base)
  for (const plate of ledges) sill(b, plate)
  for (let x = 25; x < 1020; x += 38) {
    d(steel, x, base + 11, 36, 21)
    d(shadow, x + 2, base + 12, 34, 2)
    d(steel, x + 10, base + 34, 36, 13)
  }
  roof(b)
  return cut.finish()
}

// The leading moon comes to rest in the middle of the sun. The thin
// corona remains visible even when motion is switched off.
function eclipse(b, t, alignment) {
  const { disk, d, line, ctx } = b
  const x = 149,
    y = 128
  halo(ctx, x, y, 96, '#ffae66')
  for (let i = 0; i < 112; i++) {
    const a = (i * PI) / 56
    const r = 37 + alignment * (14 + 5 * sin(t * 1.3 + i * 7) + 7 * sin(i * 2.32))
    line(
      i % 5 ? '#ffbb6438' : '#fff8bc83',
      x + 34 * cos(a),
      y + 34 * sin(a),
      x + r * cos(a),
      y + r * sin(a),
    )
  }
  disk('#ec8f65', x, y, 37)
  disk(sun, x, y, 36)
  disk(ivory, x, y, 34)
  if (alignment > 0) {
    for (let i = 0; i < 24; i++) {
      const q = (i * PI) / 12 + t * 0.058
      const r = 39 + alignment * (5 + 3 * sin(3 * q + t))
      d(sun, x + r * cos(q), y + r * sin(q), 2, 2)
    }
  }
  const v = round(49 * (1 - alignment))
  const a = x + v,
    z = y - round(v * 0.23)
  disk('#37234a', a, z, 33)
  disk('#121431', a, z + 1, 32)
  disk('#0e0e26', a + 6, z - 2, 26)
  disk('#151633', a + 14, z - 6, 6)
  disk('#151633', a + 5, z - 14, 3)
  disk('#151633', a + 2, z + 13, 5)
  halo(ctx, x - 28, y - 22, 22, ivory)
  for (let j = 0; j < 2; j++) {
    const q = t * (0.19 + j * 0.1) + j * PI + 0.3
    const u = x + cos(q) * (100 - j * 25)
    const v = y + sin(q) * (23 + j * 18) - (u - x) * 0.35
    disk(steel, u, v, 6 - j * 2)
    disk(j ? azure : gilt, u - 1, v - 1, 4 - j * 2)
    d(ivory, u - 3 + j, v - 3 + j, 2, 2)
  }
}

function crank(b, x, y, angle, color) {
  const { d, disk, line } = b
  disk(dark, x, y, 14)
  disk(copper, x, y, 12)
  disk(steel, x, y, 10)
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * 2 * PI) / 3
    line(copper, x, y, x + 11 * cos(a), y + 11 * sin(a), 2)
  }
  const u = x + 24 * cos(angle),
    v = y + 24 * sin(angle)
  line(dark, x - 2, y - 2, u - 2, v - 2, 5)
  line(gilt, x, y, u, v, 2)
  disk(color, u, v, 4)
  d(sun, x - 1, y - 1, 3, 3)
  halo(b.ctx, u, v, 20, color)
}

let chamber, moonlit
function paint(ctx, g) {
  if (!chamber || moonlit !== g.night) {
    chamber = frame(g.night)
    moonlit = g.night
  }
  ctx.drawImage(chamber, 0, 0)
  const b = brush(ctx, 431)
  const t = g.reduced ? 0 : g.time
  const open = g.finds.has(dial.id)
  const elapsed = g.time - (g.foundAt[dial.id] ?? -100)
  const alignment = open ? (g.reduced ? 1 : smooth(elapsed / 1.9)) : 0
  if (alignment) {
    ctx.globalAlpha = alignment
    halo(ctx, 149, 128, 220, '#070726')
    halo(ctx, 288, 190, 66, azure)
    halo(ctx, 636, 385, 92, azure)
    ctx.globalAlpha = 1
  }
  eclipse(b, t, alignment)
  const y = ledges[dial.floor][2]
  // The handle swings just above the traveller's silhouette.
  b.d(dark, dial.x - 6, y - 51, 13, 51)
  b.d(bronze, dial.x - 4, y - 51, 4, 51)
  crank(b, dial.x, y - 55, -2.4 + alignment * 2, open ? azure : sun)

  // The tracking drive turns behind a fixed walking ring.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + t * 0.22
    b.line(steel, 634 + 26 * cos(a), 383 + 26 * sin(a), 634 + 48 * cos(a), 383 + 48 * sin(a), 4)
    b.disk(copper, 636 + 40 * cos(a), 385 + 40 * sin(a), 2)
  }
  sill(b, ledges[4])
  for (let i = 0; i < 72; i++) {
    const u = (b.rnd() + t * 0.018) % 1
    const x = 55 + 918 * b.rnd() + 13 * sin(u * 6 + i)
    b.d('#ffd8868e', x, 527 - u * 382, 1 + (i % 2))
  }
}
