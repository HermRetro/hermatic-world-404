import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { flame, lamp, lineOf } from './craft.js'
import { jar, folded } from './fittings.js'
import { soffit } from './joinery.js'

const { sin, cos, round, abs, PI } = Math
export function boards(b, c, x, y, w, h, paint = c.shade) {
  const { d, rnd } = b
  const plank = blend(c.ink, paint, 0.63)
  d(c.ink, x, y, w, h)
  for (let j = 1; j < h; j += 11) {
    d(plank, x, y + j, w, 10)
    d(c.wood + '36', x, y + j, w)
    for (let i = 0; i < w / 55; i++)
      d(c.ink + '4e', x + rnd() * (w - 23), y + j + 3 + rnd() * 5, 6 + rnd() * 14)
  }
}
export function curtain(b, c, x, top, w, h, col) {
  const { d, disk, line } = b
  d(c.ink, x - 6, top, w + 12, 5)
  d(c.grain, x - 5, top, w + 10)
  for (const side of [-1, 1]) {
    const u = side < 0 ? x : x + w
    disk(c.wood, u, top, 4)
    for (let j = 0; j < h; j++) {
      const f = j / h,
        span = round(8 + w * (f < 0.63 ? 0.32 * (1 - f / 0.63) ** 2 : (f - 0.63) * 0.31))
      d(c.ink, u, top + j, -side * (span + 2))
      d(col, u, top + j, -side * span)
      for (let i = 1; i < 4; i++) d(c.ink + '55', u - side * round((span * i) / 4), top + j, 2)
    }
    line(c.grain, u + side, top + h * 0.63, u - 11 * side, top + h * 0.63, 3)
    disk(c.rope, u - 8 * side, top + h * 0.63 + 4, 2)
  }
}
function fireplace(b, c, x, width, top) {
  const { d, line, disk } = b
  const r = round(width / 2),
    k = round(r * 0.6)
  for (let y = top; y < 0; y += 10) {
    const dx = y < -94 ? round(r * 0.43) : y < -72 ? round(r - (abs(y) - 72) * r * 0.026) : r
    d(c.ink, x - dx - 2, y, dx * 2 + 5, 11)
    d(c.shade, x - dx, y + 1, 2 * dx, 9)
    d(c.wood, x - dx, y + 1, 3, 9)
    for (let i = x - dx + (y % 20 ? 16 : 6); i < x + dx; i += 27) d(c.dark, i, y, 2, 10)
  }
  for (let u = -k; u <= k; u++) {
    const v = -26 - round(Math.sqrt(k * k - u * u) * 0.83)
    d(c.wood, x + u, v - 3, 1, 3 - v)
    if (abs(u) < k - 4) d(c.ink, x + u, v + 3, 1, -v - 2)
  }
  for (let i = 0; i < 13; i++) {
    const f = (i * PI) / 12
    line(
      c.shade,
      x + k * cos(f),
      -26 - k * 0.83 * sin(f),
      x + (k + 7) * cos(f),
      -26 - (k + 6) * 0.83 * sin(f),
      2,
    )
  }
  for (const y of [-77, -6]) {
    d(c.ink, x - r - 7, y, 2 * r + 14, 9)
    d(c.wood, x - r - 5, y + 1, 2 * r + 10, 4)
    d(c.grain, x - r - 5, y + 1, 2 * r + 10)
  }
  for (let i = -1; i <= 1; i++) {
    line(c.wood, x - 16, -10 + i * 2, x + 14, -11 - i * 3, 4)
    disk(c.grain, x + 13, -11 - i * 3, 2)
  }
}
function coats(b, c, x, y, w) {
  const { d, disk, line } = b
  d(c.ink, x - 2, y - 2, w + 4, 9)
  d(c.wood, x, y, w, 4)
  for (let i = 12; i < w; i += 23) {
    disk(c.grain, x + i, y + 3, 2)
    if (i === 35) continue
    const u = x + i
    line(c.grain, u, y + 4, u, y + 11)
    hull(b, i === 12 ? c.red : c.pine, [
      [u, y + 9],
      [u - 10, y + 15],
      [u - 11, y + 32],
      [u - 6, y + 29],
      [u - 7, y + 42],
      [u + 7, y + 42],
      [u + 6, y + 28],
      [u + 10, y + 34],
      [u + 10, y + 15],
    ])
    d(c.ink, u, y + 14, 2, 27)
    d(c.rope, u - 6, y + 10, 13, 4)
    d(c.rope, u + 3, y + 12, 3, 15)
  }
  const sill = 0
  for (const u of [x + 19, x + 33]) {
    d(c.ink, u, sill - 17, 10, 17)
    d(c.wood, u, sill - 16, 9, 12)
    d(c.rope, u, sill - 16, 9, 3)
    d(c.shade, u, sill - 7, 14, 6)
  }
}
export function hangingLight(b, c, x, top, y, color = '#ffad54') {
  b.d(c.ink, x - 1, top, 3, y - top - 5)
  b.d(c.wood, x, top, 1, y - top - 6)
  lamp(b, c, x, y)
  halo(b.ctx, x, y, 76, color)
}

export function hearthRooms(b, c, p) {
  const { d, line, disk } = b
  const snow = p.plan === 'chimney',
    bee = p.plan === 'garden'
  if (bee) {
    // An open bank of comb above the kitchen, with a copper hood to
    // catch wax. The stove and extractor share a flue.
    boards(b, c, -380, -146, 690, 146)
    fireplace(b, c, -307, 96, -402)
    d(c.ink, -381, -151, 688, 13)
    d(c.wood, -381, -149, 688, 4)
    for (let i = 0; i < 5; i++) {
      const x = -219 + i * 19
      const y = -111 + 9 * cos(i)
      d(c.grain, x, -146, 1, y + 146)
      disk(c.ink, x, y, 10, 12)
      disk(c.wood, x, y, 8, 10)
      d(c.grain, x - 5, y - 6, 3, 12)
      d(c.rope, x - 5, y + 2, 2, 5)
    }
    d(c.ink, 61, -108, 97, 33)
    for (let i = 0; i < 5; i++) jar(b, c, 73 + i * 18, -80, i % 2 ? c.wood : c.grain, 18)
    d(c.wood, 56, -80, 106, 6)
    for (let i = 0; i < 3; i++) jar(b, c, -274 - i * 31, -77, c.grain, 15)
    hangingLight(b, c, -57, -150, -93)
    hangingLight(b, c, 171, soffit(p, 171), -124)
    return
  }
  // Close up the ends of the hall. Only the recessed bays between
  // timbers are glazed. The upper bunks have privacy curtains.
  boards(b, c, -360, -480, 760, 480)
  const bays = snow
    ? [
        [-262, -371, 171, 206],
        [-70, -299, 167, 131],
        [41, -139, 147, 112],
      ]
    : [
        [-318, -208, 111, 81],
        [-75, -317, 196, 148],
        [-74, -120, 126, 50],
        [154, -127, 55, 111],
      ]
  for (const [x, y, w, h] of bays) {
    d(c.ink, x - 6, y - 6, w + 12, h + 14)
    for (let i = 0; i < h; i++)
      d(
        blend(snow ? '#293451' : '#232541', c.night ? '#425984' : snow ? '#86bad1' : '#cf7958', i / h),
        x,
        y + i,
        w,
      )
    for (let i = 0; i < 10; i++) {
      const u = x + 12 + b.rnd() * (w - 24)
      b.pine(u, y + h, round(h * (0.23 + b.rnd() * 0.47)), i % 3 ? c.iron : c.pine)
    }
    d(c.ink, x, y + h - 4, w, 5)
    for (let i = 1; i < 4; i++) d(c.ink, x + round((i * w) / 4), y, 4, h)
    d(c.ink, x, y + h * 0.45, w, 4)
    d(c.wood, x - 6, y + h + 1, w + 12, 4)
    curtain(b, c, x, y, w, h, snow ? c.iron : c.pine)
  }
  for (const x of snow ? [-281, -86, 115, 329] : [-332, -179, 68, 186, 353]) {
    const y = soffit(p, x)
    d(c.ink, x, y, 12, -y)
    d(c.shade, x + 2, y, 8, -y)
    d(c.wood, x + 2, y, 1, -y)
    line(c.ink, x + 2, y + 75, x + 51, soffit(p, x + 51) + 1, 7)
    line(c.shade, x + 3, y + 74, x + 52, soffit(p, x + 51) + 2, 4)
  }
  if (snow) {
    fireplace(b, c, -211, 102, -461)
    folded(b, c, -140, -144, 43, c.red)
    coats(b, c, -129, -75, 73)
    hangingLight(b, c, -20, -375, -246, '#ffbc70')
    hangingLight(b, c, 200, -242, -49)
    // A pair of skis with leather bindings leans against the wall.
    for (let i = 0; i < 2; i++) {
      const x = -307 + 14 * i
      line(c.wood, x, -3, x + 12, -105, 5)
      line(c.rope, x + 1, -4, x + 13, -105, 1)
      d(c.red, x + 5, -60, 7, 14)
    }
  } else {
    fireplace(b, c, 251, 92, -332)
    // A sleeping stag in a carved oval, over the log store.
    disk(c.ink, -155, -173, 29, 37)
    disk(c.wood, -155, -173, 26, 34)
    disk(c.shade, -155, -173, 24, 32)
    for (const q of [-1, 1]) {
      line(c.grain, -155, -170, -155 + q * 16, -181, 2)
      line(c.grain, -155 + q * 16, -181, -155 + q * 18, -192, 2)
      line(c.grain, -155 + q * 10, -177, -155 + q * 8, -192, 2)
    }
    disk(c.wood, -155, -166, 9, 15)
    disk(c.grain, -155, -160, 6, 8)
    disk(c.ink, -155, -156, 4, 2)
    coats(b, c, -334, -79, 70)
    hangingLight(b, c, 99, -144, -83)
    hangingLight(b, c, -136, soffit(p, -136), -223)
    jar(b, c, 69, -175, c.pine, 19)
    for (const u of [52, 130]) {
      d(c.wood, u, -21, 6, 21)
      d(c.shade, u - 4, -25, 16, 6)
    }
  }
}
export function hearthMotion(b, c, p, t) {
  const x = p.plan === 'lodge' ? 251 : p.plan === 'garden' ? -307 : -211
  const y = -14
  halo(b.ctx, x, y, 126, '#ff7941')
  for (let i = -2; i <= 2; i++) flame(b, c, x + i * 7, y, t + i, 1.22 - abs(i) * 0.2)
  for (let i = 0; i < 9; i++) {
    const f = (t * 0.36 + i / 9) % 1
    b.d('#ffbb67aa', x + 13 * sin(i * 4 + f * 2), y - f * 35, 1, 2)
  }
  if (p.plan === 'chimney') {
    // Snow sits behind the mullions, beside the chimney breast.
    for (let i = 0; i < 24; i++) {
      const u = -177 + ((i * 13) % 56)
      const v = -339 + ((i * 63 + t * 15) % 160)
      if (v > soffit(p, u) + 18 && (u < -147 || u > -138) && (v < -278 || v > -271))
        b.d(c.ice, u, v, 1, 2)
    }
  }
  if (p.plan === 'lodge') {
    lineOf(b, c.ink, 205, -118, 298, -114, 16, 2)
    for (let i = 0; i < 4; i++) {
      const u = 225 + i * 17
      const v = -104 + sin(i) * 2
      b.d(c.rope, u, v, 4, 14)
      b.d(c.red, u - 2, v + 12, 9, 5)
    }
  }
}
