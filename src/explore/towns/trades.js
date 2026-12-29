// Street-facing parts of a business are recognizable even when the
// camera crops the ridge. Workbenches are set back from both doors.
import { wheel, bookcase, lineOf, note, bag, flame } from '../life/craft.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
const { cos, sin, round, abs, sqrt } = Math

function shutter(b, c, x, y, w, h, tint) {
  b.d(c.ink, x - 3, y - 3, w + 6, h + 6)
  b.d(tint, x, y, w, h)
  for (let j = 4; j < h - 1; j += 6) b.d(c.dark, x, y + j, w)
  b.line(c.ink, x + 1, y + 2, x + w - 1, y + h - 3, 4)
  b.line(c.wood, x + 2, y + 2, x + w - 1, y + h - 4, 2)
}
function arch(b, c, x, y, r, material) {
  for (let i = -r; i <= r; i++) {
    const q = round(sqrt(r * r - i * i))
    b.d(c.ink, x + i, y - q, 1, q - y)
    if (abs(i) < r - 3) b.d(material, x + i, y - q + 4, 1, q - y - 4)
    if (abs(i) < r - 11) b.d(c.dark, x + i, y - q + 16, 1, q - y - 16)
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i * Math.PI) / 12
    b.line(c.ink, x + cos(a) * r, y - sin(a) * r, x + cos(a) * (r - 12), y - sin(a) * (r - 12), 2)
  }
}
function drape(b, c, x, y, w, h, col) {
  for (let i = 0; i < w; i++) {
    const v = h - round(3 * cos(i * 0.18))
    b.d(c.ink, x + i, y, 1, v + 2)
    b.d(i % 11 < 3 ? blend(col, c.ink, 0.24) : col, x + i, y, 1, v)
    b.d(c.cloth, x + i, y + v - 7, 1, 2)
    if (i % 6 < 4) b.d(col, x + i, y + v + 1, 1, 4)
  }
}
function aperture(b, c, x, y, r) {
  b.disk(c.ink, x, y, r + 3)
  b.disk(c.grain, x, y, r)
  b.disk(c.dark, x, y, r - 3)
  b.disk(c.iron, x, y, r - 6)
  b.disk(c.steel, x - 4, y - 4, r * 0.38)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    b.disk(c.ink, x + (r - 2) * cos(a), y + (r - 2) * sin(a), 1)
  }
}
export function shopfront(b, c, p, r, high) {
  const { d, line, disk } = b
  const col = c.pine
  const ground = (x) => round(p.site.floor.surface(p.x + x)) - round(p.y)
  switch (p.plan) {
    case 'dye':
      d(c.ink, -r + 2, -123, 2 * r - 4, 7)
      d(c.grain, -r + 4, -122, 2 * r - 8, 2)
      for (const [x, w, h, ink] of [
        [-96, 35, 43, c.iron],
        [-55, 24, 48, c.pine],
        [29, 29, 42, c.red],
        [63, 39, 33, c.steel],
      ]) {
        drape(b, c, x, -117, w, h, ink)
        d(c.grain, x + 2, -126, 2, 11)
        d(c.grain, x + w - 4, -126, 2, 11)
      }
      break
    case 'sail':
      for (const sign of [-1, 1]) {
        const x = sign * 64
        line(c.ink, x, -113, x, -1, 5)
        for (let j = 0; j < 64; j++) {
          const w = round(j * 0.72)
          d(c.dark, x, -111 + j, sign * (w + 2), 3)
          d(j % 17 === 0 ? c.grain : sign < 0 ? c.cloth : c.red, x, -111 + j, sign * w)
        }
        d(c.wood, x - 3, -113, 3, 113)
      }
      break
    case 'dispatch':
      arch(b, c, 0, -51, 65, c.shade)
      for (const q of [-1, 1]) {
        d(c.ink, q * 106 - 14, -49, 28, 48)
        d(c.red, q * 106 - 11, -46, 22, 44)
        d(c.ink, q * 106 - 8, -40, 16, 4)
        note(b, c, q * 106, -21)
      }
      note(b, c, 0, -92)
      break
    case 'hangar':
      for (let i = -2; i <= 2; i++) aperture(b, c, i * 39, -122, 16)
      for (let i = -1; i <= 1; i++) {
        const x = i * 57
        d(c.ink, x - 19, -221, 38, 62)
        d(c.steel, x - 14, -216, 28, 52)
        d(c.iron, x - 13, -211, 26, 47)
        for (let j = 0; j < 4; j++) d(c.dark, x - 14, -205 + j * 10, 28, 3)
      }
      for (const q of [-1, 1]) line(c.grain, q * 101, -224, q * 91, -139, 2)
      break
    case 'seed':
    case 'pit':
      arch(b, c, 0, -39, p.plan === 'pit' ? 75 : 54, c.wood)
      // Seed heads dry in pairs either side of the arch.
      lineOf(b, c.mortar, -r + 7, high + 7, r - 7, high + 7, 8, 2)
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const x = side * round((r - 8) * (0.34 + i * 0.2))
          const y = high + 8 + round(8 * (1 - (x / (r - 7)) ** 2))
          const tip = y + 13 + round(sin(i * 4 + side) * 6)
          line(col, x, y, x + side * 2, tip, 2)
          disk(c.pine, x + side * 5, tip - 4, 4, 2)
          disk(c.mortar, x + side * 2, tip + 3, 5, 7)
          disk(c.sage, x + side * 2, tip + 3, 4, 5)
          d(c.grain, x + side * 2, tip, 1, 5)
        }
      if (p.plan === 'pit') {
        aperture(b, c, 0, -152, 27)
        for (const sign of [-1, 1])
          for (let j = 0; j < 3; j++) {
            const x = (72 + j * 8) * sign
            d(c.ink, x - 2, -31 - j * 12, 5, 31 + j * 12)
            disk(c.pine, x, -31 - j * 12, 10, 7)
            disk(c.sage, x, -34 - j * 12, 8, 4)
            disk(c.ice, x - 2, -34 - j * 12, 2)
          }
      } else {
        // Leave the hoist wheels and cage clear at the end of the bay.
        bag(b, c, -59, ground(-59) + 1, 10)
      }
      break
    case 'cistern':
      for (const q of [-1, 1]) {
        const x = q * 93
        d(c.ink, x - 8, high, 17, -high)
        d(c.steel, x - 6, high, 12, -high)
        d(c.iron, x - 2, high, 8, -high)
        for (let j = 0; j < 5; j++) d(c.ink, x - 9, high + 26 * j, 18, 5)
      }
      for (let i = 0; i < 3; i++) aperture(b, c, (i - 1) * 43, -100, 18)
      break
    case 'belfry':
      arch(b, c, 0, -63, 77, c.iron)
      for (let i = -4; i <= 4; i++) {
        const x = i * 10,
          y = -77 - round(sqrt(1600 - x * x))
        d(c.ink, x - 4, y - 3, 9, -66 - y)
        d(i % 2 ? c.steel : c.grain, x - 3, y, 6, -70 - y)
      }
      break
    case 'wool':
      for (const q of [-1, 1]) {
        shutter(b, c, 54 * q - 15, -59, 30, 56, col)
        line(c.wood, q * 117, -69, 0, -107, 5)
        line(c.wood, q * 43, -66, 0, -107, 4)
      }
      for (let i = 0; i < 4; i++) disk(c.cloth, -93 + 8 * i, -22 - (i % 2) * 7, 10)
      d(c.ink, -106, -19, 51, 19)
      d(c.wood, -104, -17, 47, 13)
      break
    case 'foundry':
    case 'winder':
      for (let i = -1; i <= 1; i += 2) {
        const x = i * (r - 20)
        d(c.ink, x - 9, high, 18, -high)
        for (let j = high; j < -8; j += 16) {
          d(c.iron, x - 7, j + 1, 14, 15)
          disk(c.steel, x, j + 8, 2)
        }
      }
      if (p.plan === 'winder') {
        for (const q of [-1, 1]) {
          lineOf(b, c.grain, 0, -154, q * (r - 15), -102, 19, 2)
          wheel(b, c, q * 47, -134, 21)
        }
      } else {
        d(c.ink, -49, -102, 98, 29)
        for (let i = -4; i <= 4; i++) d(i % 3 ? c.red : c.grain, i * 10 - 3, -98, 6, 21)
      }
      break
    case 'charcoal':
      arch(b, c, 0, -39, 61, c.shade)
      // Stack the split logs on a level timber cradle over the falling bank.
      for (const x of [48, 79, 104]) {
        d(c.ink, x - 4, -4, 9, ground(x) + 7)
        d(c.wood, x - 2, -4, 4, ground(x) + 4)
      }
      d(c.ink, 43, -7, 70, 9)
      d(c.shade, 45, -5, 66, 5)
      d(c.wood, 45, -5, 66)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4 - j; i++) {
          const x = 55 + 15 * i + 8 * j,
            y = -15 - j * 14
          disk(c.ink, x, y, 9)
          disk(c.wood, x, y, 7)
          disk(c.grain, x, y, 4)
          disk(c.shade, x, y, 2)
        }
      break
    case 'fold':
    case 'binding':
      for (let i = -3; i <= 3; i++) {
        const x = i * 27,
          y = high + 22
        const h = -y - 71
        d(c.ink, x - 13, y, 27, h)
        const leather = [c.shade, c.pine, c.iron, c.wood][abs(i)]
        const gilding = blend(c.grain, leather, 0.39)
        d(leather, x - 11, y + 3, 22, h - 5)
        d(blend(c.dark, leather, 0.35), x + 6, y + 3, 5, h - 5)
        d(blend(leather, c.cloth, 0.16), x - 9, y + 4, 3, h - 7)
        for (const v of [y + 9, y + 14, -85, -81]) {
          d(c.dark, x - 11, v, 22, 3)
          d(gilding, x - 10, v, 18)
        }
        if (h > 82) {
          const v = y + 31 + abs(i) * 4
          d(c.ink, x - 9, v - 2, 18, 27)
          d(blend(c.ink, leather, 0.36), x - 8, v - 1, 16, 25)
          if (i % 2) {
            disk(gilding, x, v + 10, 6, 8)
            disk(c.dark, x, v + 10, 4, 5)
          } else for (let j = 0; j < 3; j++) d(gilding, x - 6 + j, v + 4 + 5 * j, 12 - 2 * j, 2)
        }
      }
      bookcase(b, c, 51, -1, 36, 48)
  }
}

export function runningShop(b, c, p, t, inside) {
  const { line, d, disk } = b
  const y = inside ? -p.levels[0].rise : 0
  if (p.plan === 'winder') {
    const x = 0,
      v = inside ? y + 47 : -134
    wheel(b, c, x, v, 34, t * 0.27)
    line(c.ink, x, v, x + sin(t) * 23, v + cos(sin(t) * 0.42) * 63, 5)
    line(c.grain, x, v, x + sin(t) * 23, v + cos(sin(t) * 0.42) * 63, 2)
    disk(c.grain, x + sin(t) * 23, v + cos(sin(t) * 0.42) * 63, 9)
  } else if (!inside && p.plan === 'foundry') halo(b.ctx, 0, -84, 38 + 4 * sin(t * 2), c.red)
  if (!inside) return
  // An interior tells the same story on both storeys. The furniture at
  // the outer wall leaves a clear aisle between the door and the stairs.
  const x = -p.side * 181
  if (p.plan === 'hangar') {
    for (let j = 0; j < 3; j++) {
      const k = -85 + j * 64
      line(c.ink, k, y + 13, k, -178 + sin(t + j) * 4, 2)
      disk(c.ink, k, -167 + sin(t + j) * 4, 18, 25)
      disk([c.red, c.pine, c.grain][j], k, -167 + sin(t + j) * 4, 15, 23)
      disk(c.cloth, k - 4, -174 + sin(t + j) * 4, 4, 10)
    }
    lineOf(b, c.wood, -199, -123, 203, -135, 12, 2)
  }
  if (p.plan === 'binding' || p.plan === 'fold') {
    bookcase(b, c, -111, -88, 204, -y - 108)
    for (let i = 0; i < 4; i++) note(b, c, 77 - i * 45, y + 48 + sin(t + i) * 5)
  }
  if (p.plan === 'seed' || p.plan === 'pit') {
    for (let i = -3; i <= 3; i++) {
      const u = i * 36,
        v = y + 42 + sin(i * 1.7) * 13
      line(c.pine, u, y + 5, u, v, 3)
      disk(c.sage, u, v, 7, 9)
      disk(c.light, u - 2, v + 1, 3, 4)
      halo(b.ctx, u, v, 18 + sin(t + i) * 3, c.sage)
    }
  }
  if (p.plan === 'belfry') {
    for (let i = -2; i <= 2; i++) {
      const k = 42 * i,
        z = y + 26 + abs(i) * 10
      d(c.rope, k - 1, y + 10, 2, z - y - 2)
      disk(c.grain, k, z, 9, 11)
      d(c.rope, k - 12, z + 6, 25, 4)
      disk(c.light, k, z + 11, 3)
    }
  }
  if (p.plan === 'charcoal') flame(b, c, 96, -9, t)
  if (p.plan === 'dye' || p.plan === 'sail' || p.plan === 'wool') {
    const v = y + 29
    for (let i = 0; i < 5; i++) {
      const u = p.side * (50 + i * 16)
      d(c.ink, u - 7, v, 15, 27)
      d([c.pine, c.red, c.iron, c.grain, c.steel][i], u - 5, v + 2, 11, 23)
      d(c.cloth, u - 5, v + 5, 10, 2)
    }
    d(c.wood, p.side * 42, v + 25, p.side * 80, 4)
  }
  if (p.plan === 'dispatch') {
    d(c.ink, x - 15, -146, 30, 70)
    d(c.wood, x - 12, -143, 24, 64)
    for (let j = 0; j < 4; j++) note(b, c, x, -89 - j * 14)
  }
}
