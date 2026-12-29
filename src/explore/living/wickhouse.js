import { supper, tableSet } from './supper.js'
import { brush } from '../../art/brush.js'
import { woodcut } from '../scenery/woodcut.js'
import { halo } from '../scenery/light.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { bell } from '../adventure/fair.js'
import { drawdown } from './lake.js'

const { sin, cos, abs, min, max, round, sqrt } = Math
const ink = '#100f24',
  slate = '#222039',
  wall = '#302840',
  copper = '#96535a',
  rim = '#eda364',
  gold = '#ffce7b',
  white = '#fff3be',
  turquoise = '#7ecfc8'

// The casement seen in the water is the lampmaker’s mark. Its crown and
// three panes recur on the gate and again at full scale inside the works.
function casement(b, x, y, lit) {
  const { d, disk } = b
  disk(ink, x, y - 18, 17)
  disk('#734557', x, y - 18, 14)
  d(ink, x - 17, y - 18, 35, 18)
  d('#734557', x - 14, y - 18, 29, 17)
  disk(ink, x, y - 18, 12)
  d(ink, x - 12, y - 18, 25, 16)
  disk(lit ? rim : '#2a324e', x, y - 18, 10)
  for (let i = -1; i <= 1; i++) {
    d(lit ? gold : '#355069', x + i * 7 - 2, y - 17, 5, 14)
    d(lit ? white : '#527b83', x + i * 7 - 2, y - 17, 5, 5)
    d(ink, x + i * 7 - 3, y - 23 + abs(i) * 3, 1, 20 - abs(i) * 3)
  }
  d(ink, x - 12, y - 19, 24, 2)
  d(ink, x - 20, y - 3, 41, 3)
  d(copper, x - 18, y - 2, 37)
}
function reflection(ctx, b, q, t, lit) {
  const x = q.mirror,
    y = q.wharf.surface(x) + 7
  const { d, line } = b
  // A broken image that bends around the pilings, never another ledge.
  for (let j = 0; j < 24; j++) {
    const v = round(2 * sin(j * 0.96 + t * 2) + sin(t + j * 3))
    const u = x + v
    d('#152a45aa', u - 28 + j / 2, y + j, 56 - j)
    if (j === 8 || j === 17 || j === 1) continue
    if (j < 15) {
      for (let i = -1; i <= 1; i++) d(j < 7 ? '#e5936680' : '#ffda8da0', u + i * 7 - 2, y + j, 5)
    } else if (j > 15) {
      const w = round(sqrt(64 - (j - 16) ** 2))
      d('#ffba7680', u - w, y + j, 2 * w + 1)
      d('#392f4b', u, y + j)
    }
    if (j % 5 === 2) d('#8fd0ce80', u - 20 + 8 * cos(j + t), y + j, 10)
  }
  halo(ctx, x, y + 12, 27, rim)
  if (!lit) return
  const foot = y - 7
  d(slate, x - 14, foot - 65, 29, 65)
  for (const side of [-1, 1]) {
    const u = x + side * 14
    d('#47344c', u, foot - 64, 1, 60)
    line(ink, u, foot - 53, x + side * 22, foot - 38, 3)
    d(ink, x + side * 21 - 2, foot - 37, 6, 37)
    d('#614052', x + side * 21, foot - 35, 2, 35)
    d('#714653', x + side * 21 - 2, foot - 6, 6, 3)
  }
  d(ink, x - 16, foot - 53, 33, 6)
  d('#745060', x - 15, foot - 52, 31)
  casement(b, x, foot - 10, true)
  d(ink, x - 21, foot - 11, 43, 11)
  d(copper, x - 20, foot - 11, 41)
  d('#433046', x - 16, foot - 9, 33, 6)
  halo(ctx, x, foot - 21, 50, rim)
}

function foundry(q) {
  const cut = woodcut(550, 332, 493, -1720, -208)
  const { b } = cut
  const { d, line, disk, rnd } = b
  // Barrel vaults get taller as the path drops toward the casting floor.
  for (let x = q.gate; x <= q.bed.right + 8; x++) {
    const u = min(1, (x - q.gate) / 240)
    const top = round(329 - 97 * sin(u * 1.55) + max(0, x - 2160) * 0.68)
    const y = round(q.bed.surface(min(x, q.bed.right)))
    d(ink, x, top - 11 - rnd() * 3, 1, y - top + 22)
    d('#4b354a', x, top - 5, 1, y - top + 5)
    d(wall, x, top, 1, y - top)
    d(slate, x, top + 9, 1, y - top - 9)
    if (x % 16 === 0) d(ink, x, top - 5, 1, 6)
    if (x % 11 === 2) d('#684053', x, top - 3, 8)
  }
  for (const [x, y, r] of [
    [1810, 342, 44],
    [1942, 312, 69],
    [2125, 292, 62],
  ]) {
    for (const [c, inset] of /** @type {[string,number][]} */ ([
      [ink, 0],
      ['#483047', 3],
      ['#241d33', 8],
      ['#16172c', 12],
    ])) {
      disk(c, x, y, r - inset)
      d(c, x - r + inset, y, 2 * (r - inset) + 1, (x === 1810 ? 426 : 470) - y)
    }
    for (let k = -5; k <= 5; k++) {
      const u = k * 0.263
      line(
        '#2d2136',
        x + sin(u) * (r - 8),
        y - cos(u) * (r - 8),
        x + sin(u) * (r - 2),
        y - cos(u) * (r - 2),
        2,
      )
    }
  }
  // A coiled run of old flues from the kiln up to the lake.
  for (let i = 0; i < 3; i++) {
    const x = 1843 + i * 12,
      y = 321 + i * 9
    for (const [c, w] of /** @type {[string,number][]} */ ([
      [ink, 10],
      ['#62384b', 6],
      ['#915055', 2],
    ])) {
      d(c, x, 309, w, y - 308)
      line(c, x, y, x + 28, y + 28, w)
      d(c, x + 28, y + 28, 65 - i * 12, w)
    }
    disk(ink, x + 5, 309, 6)
    disk(copper, x + 5, 309, 3)
    d(ink, x - 2, y - 22, 14, 6)
    d(copper, x, y - 21, 10, 2)
  }
  for (const x of [1887, 1997, 2097, 2195]) {
    const y = x === 1887 ? 270 : x === 2195 ? 263 : 237
    d(ink, x - 6, y, 13, 470 - y)
    d('#452c42', x - 4, y, 9, 470 - y)
    d('#634155', x - 4, y, 2, 470 - y)
    for (let v = y + 15; v < 430; v += 55) {
      d(ink, x - 7, v, 15, 7)
      d('#664252', x - 6, v + 1, 13, 3)
      d('#9c5b56', x - 5, v + 2, 2)
    }
  }
  // Narrow bunk, quilt and the soot-blackened kettle to its right.
  casement(b, 1811, 373, false)
  d(ink, 1783, 390, 59, 19)
  d('#584056', 1785, 392, 54, 5)
  disk('#8e6e74', 1794, 389, 9, 3)
  d('#4e6881', 1802, 389, 34, 9)
  for (let i = 0; i < 4; i++) d('#354562', 1806 + i * 8, 389, 3, 9)
  d('#4b2c44', 1844, 398, 25, 44)
  disk('#704258', 1857, 391, 8, 7)
  disk(ink, 1857, 386, 5, 4)
  d('#ba705c', 1849, 388, 13, 2)
  line(copper, 1850, 391, 1846, 387, 2)
  // Kiln chimney, foot and heat shields. A glass moth is set into its face.
  d(ink, 1927, 251, 31, 106)
  d('#513046', 1931, 253, 23, 102)
  for (let v = 264; v < 332; v += 17) {
    d(ink, 1925, v, 35, 8)
    d('#864b52', 1927, v + 1, 31, 3)
  }
  hull(b, ink, [
    [1883, 473],
    [1906, 395],
    [1978, 395],
    [2001, 473],
  ])
  hull(b, '#542f42', [
    [1890, 469],
    [1910, 403],
    [1974, 403],
    [1994, 469],
  ])
  for (let i = 0; i < 4; i++) {
    d('#311e36', 1903 - i * 4, 427 + i * 10, 79 + i * 8, 4)
    d(copper, 1905 - i * 4, 427 + i * 10, 74 + i * 8)
  }
  const { x, y } = q.lens
  for (const [c, r] of [
    [ink, 58],
    ['#804351', 54],
    ['#b46757', 50],
    [ink, 47],
    ['#302037', 43],
    ['#17152a', 38],
  ])
    disk(c, x, y, r)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      u = x + cos(a) * 51,
      v = y + sin(a) * 51
    disk(ink, u, v, 2)
    d(rim, u - 1, v - 1, 2, 2)
  }
  // Woodworking legs sit on the floor, with a bellows tucked behind.
  for (const x of [2122, 2179]) {
    d(ink, x - 4, 391, 9, 56)
    d('#62354b', x - 2, 391, 5, 56)
  }
  line(ink, 2125, 425, 2174, 398, 5)
  line('#5e3548', 2125, 425, 2174, 398, 2)
  // The two steel carriages run in slots down to a pair of stops,
  // even when the racks are stowed flat against the far wall.
  for (const x of [2019, 2181]) {
    const bottom = round(q.bed.surface(x))
    d(ink, x - 4, 238, 9, bottom - 238)
    d('#503449', x - 2, 238, 5, bottom - 238)
    d('#764352', x - 2, 238, 1, bottom - 238)
    d(ink, x - 10, bottom - 13, 21, 13)
    d('#60354a', x - 8, bottom - 11, 17, 11)
    d(copper, x - 8, bottom - 9, 17, 2)
  }
  // The buried end of the retaining wall is keyed into irregular stone.
  for (let v = 268; v < 458; v++) {
    const width = round(26 + 6 * sin(v * 0.16) + 4 * cos(v * 0.051) + rnd() * 3)
    d('#1a192f', 2204, v, width)
    d(slate, 2205, v, width * 0.6)
    d(ink, 2201, v, 6)
  }
  for (let y = 269; y < 450; y += 17) {
    const width = round(10 + rnd() * 8)
    d(ink, 2198, y, width + 4, 17)
    d('#483047', 2199, y + 1, width, 15)
    d('#6d4553', 2199, y + 1, 2, 14)
    d('#35283f', 2202, y + 13, width - 4, 3)
  }
  // Bedrock and the narrow band of copper floor over the water.
  for (let x = q.gate; x < q.bed.right + 12; x++) {
    const y = round(q.bed.surface(min(x, q.bed.right)))
    const z = round(11 + sin(x / 11) * 4 + rnd() * 4)
    const depth = round(40 + sin(x / 30) * 8 + sin(x / 13) * 4 + rnd() * 3)
    d('#17172d', x, y, 1, depth + 5)
    d(ink, x, y, 1, depth)
    d(slate, x, y, 1, z + 4)
    d('#653a4c', x, y, 1, z)
    d('#b06054', x, y, 1, 5)
    d(rim, x, y, 1, 2)
    if (x % 16 === 0) d('#391f34', x, y, 1, 8)
    else if (x % 16 === 3) d(gold, x, y)
  }
  return cut.finish()
}
let masonry

function mothGlass(ctx, b, q, lit, t) {
  const { disk, d, line } = b
  const { x, y } = q.lens
  const c = lit ? gold : '#518499',
    h = lit ? white : '#76adad'
  for (const side of [-1, 1]) {
    const wing = (color, points) =>
      hull(
        b,
        color,
        points.map(([u, v]) => [x + side * u, y + v]),
      )
    wing(c, [
      [4, 0],
      [10, -14],
      [26, -21],
      [31, -19],
      [28, -5],
      [16, 2],
      [9, 2],
    ])
    wing(h, [
      [8, -7],
      [18, -16],
      [26, -18],
      [24, -12],
    ])
    wing(h, [
      [6, 4],
      [20, 3],
      [25, 8],
      [21, 17],
      [14, 24],
      [12, 16],
    ])
    wing(lit ? '#de7554' : '#344560', [
      [12, 6],
      [20, 7],
      [17, 13],
    ])
    disk(ink, x + side * 21, y - 8, 4)
    disk(lit ? white : turquoise, x + side * 21, y - 8, 2)
    line(c, x + side * 3, y - 6, x + side * 8, y - 16)
    disk(h, x + side * 8, y - 17, 1)
  }
  for (let i = -13; i <= 13; i++) {
    const w = round((13 - abs(i)) * 0.53)
    d(ink, x - w - 1, y + i, 2 * w + 3)
    d(lit ? white : turquoise, x - w, y + i, 2 * w + 1)
    d(lit ? gold : '#42769c', x, y + i, w + 1)
  }
  halo(ctx, x, y, lit ? 92 : 27, lit ? '#ff932f' : turquoise)
  if (!lit) {
    const a = round((t * 31) % 98)
    if (a < 64) d('#b7ffef', x + 11 + a, y, 4)
    d(white, x + 5 * sin(t * 1.5), y, 2, 2)
    return
  }
  for (let i = 0; i < 6; i++) {
    const phase = t * 0.116 + i * 0.159
    const p = phase % 1
    const u = x + sin(phase * 13 + 3 * i) * 27 + sin(p * 3.4) * i * 12
    const v = y - 8 - p * (i > 2 ? 119 : 92)
    const w = 1 + abs(sin(t * 9 + i)) * 2
    for (const side of [-1, 1]) disk(gold, u + side * w, v - 1, w / 1.6, 1.5)
    d(white, u, v - 1, 1, 4)
    halo(ctx, u, v, 14, rim)
  }
}
function rack(b, w, right) {
  const { d, line, disk } = b
  const y = w.top,
    a = w.left,
    z = w.right
  const x = right ? 2181 : 2019,
    dir = right ? -1 : 1
  line(ink, x - 1, y + 26, x + dir * 32 - 1, y + 4, 4)
  line('#914b50', x, y + 26, x + dir * 32, y + 4, 2)
  d(ink, a - 2, y, z - a + 5, 9)
  d(copper, a, y, z - a + 1, 5)
  d(rim, a, y, z - a + 1, 2)
  for (let u = a; u < z; u += 15) d(gold, u, y, min(13, z - u + 1))
  disk(ink, x, y + 5, 5)
  disk(rim, x, y + 5, 3)
  disk(copper, x, y + 5, 1)
}
function outlet(b, q, amount) {
  const { d, line } = b
  const x = q.gate,
    y = round(q.bed.surface(x)),
    top = round(321 + amount * 152)
  if (top < 469) {
    for (let u = x; u <= q.bed.right; u++) {
      const depth = round(q.bed.surface(u)) - top
      if (depth <= 0) continue
      d('#0a2952d4', u, top, 1, depth)
      d('#245c76ad', u, top, 1, min(11, depth))
      d('#6cb8bc', u, top)
    }
    for (let i = 0; i < 36; i++) {
      const v = top + ((i * 17) % 32)
      const u = x + 6 + ((i * 37) % 418)
      if (v < q.bed.surface(u) - 4) d('#7ecfc87d', u + 8 * sin(i + amount * 24), v, 4 + (i % 14))
    }
  }
  const v = y - 1 - round(65 * amount)
  if (v > 345) {
    d('#231933b0', x - 10, 337, 19, v - 337)
    for (let i = 0; i < 3; i++) d(ink, x - 10 + 8 * i, 337, 4, v - 337)
    d(ink, x - 13, v - 9, 26, 9)
    d(copper, x - 11, v - 7, 22, 3)
  }
  d(ink, x - 16, 332, 31, 14)
  d(copper, x - 14, 334, 27, 4)
  d('#643a4e', x - 14, 338, 27, 5)
  for (let i = -1; i <= 1; i++) d(rim, x - 2 + i * 10, 336, 3, 2)
  casement(b, x, 334, amount === 1)
  const gong = q.clapper
  line(ink, x - 14, 337, gong.x, 337, 3)
  d(ink, gong.x - 1, 338, 3, 24)
  bell(b, gong.x, gong.y, 1.25, amount > 0)
}

export function draw(ctx, g, site, ox, oy, W, t) {
  const q = site.wick
  if (!q || ox + W < q.mirror - 42 || ox > q.bed.right + 25 || oy + ctx.canvas.height < 176) return
  const lit = g.finds.has('wick-fire')
  ctx.save()
  ctx.translate(-ox, -oy)
  const b = brush(ctx)
  if (ox < 1728 && ox + W > 1580 && tableSet(g)) supper(b, t, g.night)
  if (ox < q.mirror + 54) reflection(ctx, b, q, t, lit)
  if (ox + W > q.gate - 46) {
    masonry ??= foundry(q)
    ctx.drawImage(masonry, 1720, 208)
    const { d, disk, line } = b
    mothGlass(ctx, b, q, lit, t)
    casement(b, 1811, 373, lit)
    if (lit) halo(ctx, 1811, 357, 48, gold)
    for (const w of q.racks) {
      const right = w.left > 2100
      const u = right ? 2181 : 2019
      disk(ink, u, w.top + 5, 5)
      disk('#984c4f', u, w.top + 5, 3)
      if (lit) rack(b, w, right)
      else {
        // The hinges fold face-on. No horizontal highlight until the
        // associated platform can carry a player.
        line('#593648', u, w.top + 10, u, w.top + 31, 3)
        d('#824953', u - 2, w.top + 24, 6, 4)
      }
    }
    rack(b, q.bench, true)
    for (const x of [2120, 2125, 2130]) line(gold, x + 2, 386, x, 388)
    if (lit) {
      const loft = q.racks.at(-1)
      const y = site.fair.landing.top
      for (let u = loft.left; u < loft.right; u += 6) {
        d(ink, u, y, 6, 6)
        d(copper, u, y, 4, 5)
        d(gold, u, y, 5, 2)
      }
      for (const x of [2030, 2066]) {
        d(ink, x - 1, y + 6, 3, 10)
        d(copper, x - 4, y + 16, 9, 11)
        d(white, x - 2, y + 17, 5, 8)
        halo(ctx, x, y + 18, 26, gold)
      }
    }
    outlet(b, q, drawdown(g))
  }
  ctx.restore()
}
