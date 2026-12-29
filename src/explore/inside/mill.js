import { clutch, chuteX, sack, batch, flourBag } from '../life/grist.js'
import { brush, cream, peach } from '../../art/brush.js'
import { halo } from '../scenery/light.js'
import { blend, palette } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const { sin, cos, round, sqrt, PI } = Math
const shade = '#100f23'
const timber = '#623546'
const board = '#96504d'
const iron = '#363048'

// The sunset on the lake is visible through the grinding room. Keep the
// light above eye level so the sun never sits behind a landing.
function bay({ ctx, d, disk }, night) {
  const p = palette({ id: 'sunset-lake' }, night)
  const x = 232
  for (let r = 64; r >= 54; r -= 2) {
    const tone = r === 62 ? board : r === 56 ? timber : shade
    disk(tone, x, 122, r)
    d(tone, x - r, 122, 2 * r + 1, 86)
  }
  for (let y = 69; y < 204; y++) {
    const w = y > 122 ? 53 : round(sqrt(53 ** 2 - (y - 122) ** 2))
    ctx.clearRect(x - w, y, 2 * w + 1, 1)
    d(p.light + '25', x - w, y, 2 * w + 1)
  }
  d(shade, x - 2, 67, 5, 138)
  for (const u of [201, 262]) d(shade, u, 76, 3, 128)
  for (const y of [117, 160]) d(shade, 178, y, 109, 4)
  d(timber, 166, 207, 133, 5)
  halo(ctx, 220, 140, 129, night ? '#829cef' : '#ffae63')
  for (let i = 0; i < 155; i++) {
    for (const u of [0, 32, 63]) d(p.light + '16', 181 + u + i * 0.98, 122 + i, 24 + i * 0.035)
  }
}

function sill({ d, between }, left, right, y) {
  const w = right - left
  d(shade, left, y, w, 12)
  d(timber, left + 1, y + 2, w - 2, 7)
  d('#d97b55', left, y + 1, w, 3)
  d(peach, left, y, w)
  for (let i = left + 2; i < right - 3; i += 19) {
    d(cream, i, y, Math.min(right - i, between(3, 12)))
    d(shade, i, y + 1, 1, 5)
    d('#cb6952', i + 1, y + 5, 2)
  }
}

function frame({ d, line }, x, top, foot, span) {
  for (const dir of [-1, 1]) {
    line(shade, x - 4, top + span, x + dir * span - 4, top, 8)
    line(timber, x - 2, top + span, x + dir * span - 2, top, 4)
  }
  d(shade, x - 6, top, 13, foot - top)
  d(timber, x - 4, top, 8, foot - top)
  d(board, x - 4, top, 2, foot - top)
  for (const y of [top + 12, foot - 12]) {
    d(shade, x - 6, y, 13, 6)
    d(iron, x - 4, y + 1, 10, 3)
    d('#b67b65', x - 3, y + 2, 2)
  }
}

// The broad lids over the tapering bins are the only upper footholds.
function hopper(b, left, right, y, depth) {
  const { d } = b
  const x = round((left + right) / 2)
  for (const rail of [left + 9, right - 9]) frame(b, rail, y, 396, 0)
  for (let j = 0; j < depth; j++) {
    const w = round((right - left) / 2 - 6 - Math.max(0, j / depth - 0.5) * (right - left - 28))
    d(shade, x - w, y + j, w * 2)
    d(j % 8 ? timber : '#422539', x - w + 2, y + j, w * 2 - 4)
    d(j % 8 ? board : timber, x - w + 2, y + j, 5)
  }
  for (const v of [y + 13, y + round(depth * 0.46)]) {
    d(shade, left + 4, v, right - left - 8, 7)
    d(iron, left + 5, v + 1, right - left - 10, 4)
    for (let u = left + 9; u < right - 8; u += 16) d('#b7806d', u, v + 2, 2, 2)
  }
  d(shade, x - 10, y + depth, 20, 8)
  d(board, x - 9, y + depth, 18, 3)
  sill(b, left, right, y)
}

function sacks({ d, disk, line }, x, y) {
  for (const dx of [-17, 17, 0]) {
    const u = x + dx,
      v = dx ? y : y - 25
    disk(shade, u, v - 14, 18, 15)
    disk('#70424e', u, v - 15, 16, 14)
    disk('#9f6354', u - 4, v - 16, 11, 13)
    d(shade, u - 7, v - 32, 15, 6)
    d('#b57c60', u - 6, v - 32, 13, 3)
    d('#673749', u - 2, v - 22, 1, 15)
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++)
        line('#754047', u - 2, v - 9 - j * 4, u - 2 + side * 3, v - 12 - j * 4, 2)
  }
}

// A slit in the shutters casts a shaft of light across the grain dust.
// These openings are above the hoppers, clear of the usable edges.
function vent({ d, ctx }, x, y, night) {
  const light = night ? '#96b1eb' : '#ffc078'
  d(shade, x - 23, y - 17, 47, 39)
  d(timber, x - 21, y - 15, 43, 35)
  d(shade, x - 19, y - 14, 39, 32)
  for (let i = -1; i < 2; i++) {
    d(light, x - 16, y + 8 * i, 33, 3)
    for (let j = 0; j < 107; j++) d(light + '09', x - 16 + 1.2 * j, y + 8 * i + j, 32)
  }
  halo(ctx, x + 14, y + 5, 68, light)
}

// The millrace casts blue light through the grilles behind the sacks.
function sluice({ d, disk, rnd, ctx }, x, night) {
  disk(shade, x, 340, 39)
  d(shade, x - 39, 340, 79, 56)
  disk('#433049', x, 340, 36)
  d('#433049', x - 36, 340, 73, 56)
  disk('#13152e', x, 340, 32)
  d('#13152e', x - 32, 340, 65, 56)
  for (let i = 0; i < 14; i++) {
    d('#4c8b9721', x - 32, 343 + i * 3, 65, 3)
    d('#4c8b9721', x - 32, 343 + i * 3, 65, 53 - i * 3)
  }
  for (let i = 0; i < 24; i++) d('#71aaa659', x - 31 + rnd() * 54, 363 + rnd() * 31, 2 + rnd() * 6)
  for (let i = -2; i <= 2; i++) d('#171731', x + i * 11 - 1, 313, 3, 83)
  d('#211c34', x - 34, 337, 69, 4)
  halo(ctx, x, 386, 55, night ? '#274280' : '#376e84')
}

// Two storeys of open galleries at the west end. The east side has
// a loading canopy at the height of the grain chute.
function eaves(b, night) {
  const { d, ctx, line } = b
  const trim = night ? '#74455a' : '#ad5d4c'
  const cap = night ? '#a97474' : '#db8955'
  for (let x = 0; x < 960; x++) {
    const end = Math.min(x, 959 - x)
    const y = round(3 + Math.max(0, 192 - end) * 0.23 + 3 * sin(x / 135))
    ctx.clearRect(x, 0, 1, y)
    d(shade, x, y, 1, 24)
    d(trim, x, y + 3, 1, 9)
    d(cap, x, y + 3, 1, 2)
    d('#592f43', x, y + 10, 1, 4)
    d(board, x, y + 18, 1, 2)
    if (!(x % 12)) d(timber, x, y + 5, 1, 6)
    if (x < 148 || x > 814) ctx.clearRect(x, y + 24, 1, 396 - y - 24)
  }
  for (const side of [-1, 1]) {
    const x = side === -1 ? 28 : 932
    const y = side === -1 ? 244 : 96
    const u = x - 123 * side
    // Load-bearing timbers carry the outer sill and sliding shutters.
    frame(b, x, 58, 396, 0)
    frame(b, u, 30, 396, 0)
    for (const v of [y, 47]) {
      line(shade, x - 4, v + 46, x - side * 46 - 4, v, 8)
      line(timber, x - 2, v + 46, x - side * 46 - 2, v, 4)
    }
  }
}

function building(night) {
  const cut = woodcut(960, 448, 803)
  const b = cut.b
  const { d, line, between } = b
  d(shade, 0, 0, 960, 448)
  for (let y = 10; y < 396; y += 13) {
    const dy = ((y - 10) / 13) % 2
    for (let x = 0; x < 936; x += 48) {
      const left = x + dy * 24
      d(blend('#1d182e', '#532d3c', between(0.2, 0.55)), left, y, 47, 12)
      d('#cf765619', left, y, between(16, 47))
      d('#0d112728', left + between(2, 28), y + 9, between(4, 16), 3)
      d('#d8785417', left + between(1, 32), y + between(1, 8), between(3, 10), 2)
    }
  }
  for (let i = 0; i < 4; i++) {
    d('#19152a28', 0, 240 + i * 35, 960, 156 - i * 35)
    d('#180c2635', 0, 0, 960, 18 + i * 16)
  }
  halo(b.ctx, 274, 146, 239, night ? '#414584' : '#a55446')
  for (const x of [28, 151, 321, 486, 648, 811, 932]) {
    for (const side of [-1, 1]) {
      line('#1a1529', x - 5, 97, x + 80 * side - 5, 17, 11)
      line('#4a2b40', x - 2, 96, x + 80 * side - 2, 16, 4)
    }
    d('#1a1529', x - 9, 15, 18, 381)
    d('#4a2941', x - 6, 15, 4, 381)
    for (const v of [21, 92, 264]) {
      d('#121127', x - 12, v, 24, 9)
      d('#45263a', x - 10, v + 1, 20, 5)
      d('#985751', x - 7, v + 3, 3, 2)
    }
  }
  for (let j = 0; j < 6; j++) d('#0e0d221c', 0, 0, 960, 23 + j * 14)
  d(shade, 0, 0, 960, 19)
  vent(b, 396, 82, night)
  vent(b, 617, 102, night)
  bay(b, night)
  // Tongues of shadow under the mezzanines at either end of the mill.
  for (let j = 0; j < 7; j++) {
    d('#0b0a1d21', 24, 244, 311 - j * 10, 18 + j * 10)
    d('#0b0a1d1d', 685 + j * 8, 96, 250 - j * 8, 16 + j * 10)
  }
  for (const x of [221, 302]) sluice(b, x, night)
  for (const x of [202, 291]) frame(b, x, 244, 396, 40)
  frame(b, 719, 96, 396, 27)
  // Shafts driven by the millrace. A pair of leather drive belts
  // runs behind the wheel and the fixed beams of the loft.
  for (const dx of [-8, 8]) {
    line('#141226', 614 + dx, 22, 621 + dx, 263, 4)
    line('#6d3843', 615 + dx, 22, 622 + dx, 263)
  }
  frame(b, 623, 264, 396, 0)
  frame(b, 700, 312, 396, 0)
  for (const x of [190, 646]) sacks(b, x, 396)
  halo(b.ctx, 708, 245, 154, night ? '#583657' : '#82423b')
  hopper(b, 367, 458, 196, 78)
  hopper(b, 521, 602, 146, 76)
  // Flour chute under the eastern bin feeds the low box below it.
  line(shade, 555, 225, 489, 344, 13)
  line(timber, 559, 226, 492, 344, 7)
  line(board, 560, 227, 494, 344, 2)
  // The sieve catches grain from the western bin.
  for (const x of [365, 415]) frame(b, x, 294, 396, 0)
  for (let y = 306; y <= 322; y += 6) {
    d(shade, 362, y, 58, 6)
    d(timber, 363, y, 56, 3)
  }
  for (let j = 0; j < 5; j++) {
    d(timber, 468, 354 + j * 8, 62, 7)
    d(board, 468, 354 + j * 8, 62)
  }
  for (const x of [471, 521]) d(iron, x, 353, 5, 43)
  sill(b, 355, 424, 294)
  sill(b, 462, 535, 345)
  eaves(b, night)
  sill(b, 24, 334, 244)
  sill(b, 676, 936, 96)
  sill(b, 24, 936, 396)
  return cut.finish()
}

// Geared 2:1. Keep the root of each wooden tooth inside the rim.
function cog({ disk, line, d }, x, y, r, teeth, angle) {
  for (let i = 0; i < teeth; i++) {
    const a = angle + (i * 2 * PI) / teeth
    const u = x + r * cos(a),
      v = y + r * sin(a)
    d('#643847', u - 2, v - 2, 5, 5)
    d('#995150', u - 2, v - 2, 4)
  }
  disk(shade, x, y, r - 2)
  disk('#9c5851', x, y, r - 4)
  disk('#693a49', x, y, r - 6)
  disk(shade, x, y, r - 11)
  for (let i = 0; i < 6; i++) {
    const a = angle + (i * PI) / 3
    const u = x + (r - 8) * cos(a),
      v = y + (r - 8) * sin(a)
    line(timber, x - 3, y - 3, u - 3, v - 3, 6)
    line('#985251', x - 2, y - 2, u - 2, v - 2)
    disk('#bd7a5a', u, v, 2)
  }
  for (let i = 0; i < teeth; i++) {
    const a = angle + ((2 * i + 1) * PI) / teeth
    d('#b97157', x + (r - 7) * cos(a), y + (r - 7) * sin(a), 2)
  }
  disk(shade, x, y, 12)
  disk('#985251', x, y, 9)
  disk(timber, x, y, 6)
  disk('#d08e65', x, y, 3)
}

function hoist(b, t) {
  const { line, disk, d } = b
  const lift = 0.5 - 0.5 * cos(t * 0.89)
  const y = round(326 - 131 * lift)
  const weight = 164 + (326 - y)
  // One rope over a sheave. The counterweight takes up the same travel
  // that the laden cradle gives up.
  d(shade, 765, 108, 7, 34)
  disk(shade, 768, 141, 19)
  disk('#83474b', 768, 141, 15)
  for (let j = 0; j < 4; j++) {
    const a = (326 - y) / 16 + (PI * j) / 2
    line(shade, 767, 140, 767 + 14 * cos(a), 140 + 14 * sin(a), 3)
  }
  disk('#cc7755', 768, 141, 4)
  d('#99614e', 752, 141, 2, y - 141)
  d('#99614e', 783, 141, 2, weight - 141)
  d(shade, 777, weight, 15, 42)
  d('#553144', 779, weight + 2, 11, 38)
  for (const v of [6, 30]) d('#ac6654', 779, weight + v, 11, 4)
  for (const side of [-1, 1]) line(timber, 752, y, 752 + side * 18, y + 22, 2)
  disk('#d39057', 752, y + 23, 15, 5)
  for (let i = 0; i < 22; i++) {
    const w = 20 - (i >> 2)
    d(shade, 752 - w, y + 22 + i, 2 * w + 1)
    d(i % 6 ? '#81484d' : '#543044', 754 - w, y + 22 + i, 2 * w - 3)
  }
  d('#ba7853', 731, y + 22, 43, 3)
}

let wall, moonlit

export function mill(ctx, g) {
  const b = brush(ctx, 357)
  const t = g.reduced ? 0 : g.time
  if (!wall || moonlit !== g.night) {
    wall = building(g.night)
    moonlit = g.night
  }
  ctx.drawImage(wall, 0, 0)
  for (let i = 0; i < 7; i++) {
    const y = 167 + 5 * i
    b.d(g.night ? '#7297bf' : '#ebb276', 212 + sin(t + i) * 4, y, 5 + sin(t * 0.7 + i) * 2)
    b.d('#5e9aa381', 221 + sin(t + i) * 3, 361 + 4 * i, 4)
  }
  const running = g.finds.has(clutch)
  const drive = running ? Math.max(0, t - (g.foundAt[clutch] ?? 0)) : 0
  const angle = drive * 0.28
  // The seam rises on the left and descends on the right of the shaft.
  for (const side of [-1, 1]) {
    const v = (173 + side * ((angle * 8) % 173)) % 173
    b.d('#91604f', 615 + side * 8 + (7 * v) / 241, 22 + v, 2, 3)
  }
  cog(b, 623, 264, 60, 36, angle)
  cog(b, 700, 312, 30, 18, 3 * Math.atan2(48, 77) + PI / 18 - 2 * angle)
  hoist(b, drive)
  // The little gate on the first landing is reachable from the street.
  // It stays visibly shut when the drive is still, even with sound off.
  b.d(shade, chuteX + 7, 298, 31, 15)
  b.d(running ? '#ad7547' : '#723848', chuteX + 9, 300, 27, 11)
  b.d(running ? '#ffdb93' : '#ce7560', chuteX + 9, 300, 27, 2)
  if (!running) {
    b.line('#e99b69', chuteX + 10, 310, chuteX + 32, 301, 2)
  } else if (!g.finds.has(sack) && !g.finds.has(batch) && !g.finds.has('mill-delivery')) {
    halo(ctx, chuteX, 332, 39, '#ffd07d')
    flourBag(b, chuteX, 344)
  }
  if (running)
    for (let i = 0; i < 11; i++) {
      const u = (drive * 2.6 + b.rnd()) % 1
      b.d('#ce8958', 407 + b.rnd() * 11, 282 + 11 * u ** 2, 1, 2)
    }
  for (let i = 0; i < 22; i++) {
    const u = (t * 0.066 + b.rnd()) % 1
    const x = (i % 2 ? 387 : 615) + b.rnd() * 28 + u * 73
    b.d(g.night ? '#baccea83' : '#ffcf8189', x, (i % 2 ? 85 : 102) + u * 75)
  }
  for (let i = 0; i < 38; i++) {
    const u = (t * 0.041 + b.rnd()) % 1
    const x = 177 + b.rnd() * 170 + u * 93 + 5 * sin(t + i)
    b.d(g.night ? '#afb7d785' : '#ffce8899', x, 87 + 166 * u, 1 + b.rnd())
  }
}
