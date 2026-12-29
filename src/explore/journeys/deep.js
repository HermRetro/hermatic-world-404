import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { wheel } from '../life/craft.js'
const { sin, cos, round, abs } = Math

// All attachments sample the two real contours. Keep the animated parts
// between them, even on the underside of another underground passage.
export function deep(b, w, c, ink, light, move) {
  const { left, right, excavation: kind } = w
  const { d, disk, line, rnd } = b
  const stone = blend(ink, light, 0.48)
  const chalk = blend(light, c.cloth, 0.54)
  const bed = (x) => round(w.surface(x))
  const roof = (x) => round(w.support.surface(x))
  switch (kind) {
    case 'acorn':
    case 'husk': {
      const den = kind === 'acorn'
      for (let x = left + 64; x < right - 65; x += den ? 116 : 86) {
        const y = bed(x) - 46
        const v = roof(x)
        line(ink, x - 39, v, x - 39, y + 53, 7)
        line(ink, x - 38, v + 60, x - 15, v, 6)
        if (den) {
          disk(ink, x, y, 44, 53)
          for (let n = 0; n < 6; n++) {
            const u = x + (n % 3) * 21 - 22 + 9 * (n > 2 ? 1 : 0),
              h = y + 13 - 23 * (n % 2) - 11 * (n % 3)
            disk(c.dark, u, h, 12, 17)
            disk(c.wood, u, h, 10, 15)
            disk(c.rope, u - 4, h - 4, 2, 5)
            disk(c.shade, u, h - 12, 13, 7)
          }
        } else {
          const z = v + 52 + rnd() * 16
          line(c.pine, x, v, x, z, 4)
          disk(ink, x, z, 18, 29)
          disk(c.pine, x, z, 15, 25)
          disk(c.sage, x, z + 5, 12, 19)
          disk(c.ice, x - 5, z, 3, 7)
          move((b, t) => {
            const a = sin(x + t * 2)
            b.disk(c.pine, x + 3 * a, z + 9, 6, 4)
            halo(b.ctx, x, z, round(23 + a * 4), c.sage)
          })
        }
      }
      break
    }
    case 'shadow': {
      const mid = (left + right) / 2
      for (let i = -4; i <= 4; i++) {
        const x = mid + 142 * i,
          h = bed(x),
          y = h - 97
        disk(ink, x, y, 53)
        d(ink, x - 53, y, 107, 113)
        if (i === 0) wheel(b, c, x, y, 43)
        else for (let j = 0; j < 7; j++) d(stone, x - 42 + 14 * j, y - 24, 7, 121)
      }
      move((b, t) => {
        for (const sign of [-1, 1]) {
          const x = mid + sign * (288 + 196 * sin(t * 0.6)),
            y = bed(x) - 16
          b.disk(chalk, x, y, 13, 8)
          b.disk(chalk, x + 10 * sign, y - 7, 7)
          b.disk(chalk, x + 7 * sign, y - 17, 3, 9)
          b.disk(chalk, x + 13 * sign, y - 17, 2, 11)
          b.disk(ink, x + 12 * sign, y - 8, 1)
        }
      })
      break
    }
    case 'bells': {
      for (let x = left + 53; x < right - 50; x += 105) {
        const y = bed(x) - 73
        d(ink, x - 4, roof(x), 9, y - roof(x))
        disk(ink, x, y, 28, 37)
        hull(b, ink, [
          [x - 27, y],
          [x - 41, y + 26],
          [x + 42, y + 26],
          [x + 27, y],
        ])
        disk(c.wood, x, y + 27, 42, 8)
        disk(ink, x, y + 28, 37, 6)
        line(c.grain, x - 22, y - 12, x - 28, y + 18, 3)
        move((b, t) => {
          const u = x + 10 * sin(t * 2 + x)
          b.disk(c.rope, u, y + 30, 6)
          halo(b.ctx, u, y + 30, round(13 + 17 * abs(sin(t * 2 + x))), c.grain)
        })
      }
      break
    }
    case 'coal': {
      for (let x = left + 38; x < right - 41; x += 48) {
        const v = roof(x),
          z = bed(x)
        const y = z - 20 - rnd() * 59
        hull(b, ink, [
          [x - 26, z + 11],
          [x - 12, y],
          [x + 5, y - 21],
          [x + 18, y],
          [x + 24, z + 20],
        ])
        d(c.red, x - 9, y, 4, 24)
        d(c.grain, x - 4, y + 9, 3, 8)
        line(ink, x + 8, v, x, v + 47, 5)
        move((b, t) => {
          const u = (x * 0.47 + t * 0.44) % 1
          b.disk(c.grain, x + sin(t + x) * 9, y - u * 43, 1.5)
          halo(b.ctx, x, y + 12, round(23 + 6 * sin(x + t)), c.red)
        })
      }
      break
    }
    case 'bones': {
      // A single curved spine can be followed all the way to the skull.
      const y = (x) => bed(x) - 123 - 18 * sin((x - left) * 0.008)
      for (let x = left + 43; x < right - 306; x += 27) {
        const v = y(x)
        line(stone, x, v, x + 28, y(x + 28), 11)
        disk(chalk, x, v, 10, 7)
        d(ink, x + 4, v - 5, 3, 8)
        if (x > left + 235) {
          const h = bed(x) - 24
          for (const k of [-1, 1]) {
            for (let i = 0; i < 42; i++) {
              const f = i / 41
              disk(i < 12 ? stone : chalk, x + 33 * k * sin(f * 2.6), v + f * (h - v), 5 - f * 3)
            }
          }
        }
      }
      const x = right - 271,
        v = y(x)
      disk(chalk, x, v + 12, 60, 46)
      hull(b, chalk, [
        [x + 9, v - 31],
        [x + 201, v + 37],
        [x + 53, v + 30],
        [x + 14, v + 45],
      ])
      disk(ink, x + 19, v + 1, 19, 16)
      line(chalk, x - 7, v + 51, x + 178, v + 58, 8)
      for (let i = 0; i < 9; i++) line(chalk, x + 59 + i * 13, v + 28, x + 62 + i * 13, v + 43, 3)
      move((b, t) => {
        for (let i = 0; i < 18; i++) {
          const a = left + 72 + ((i * 76 + t * 23) % (right - left - 144)),
            h = y(a) + 38 + 12 * sin(t + i)
          b.disk(c.ice, a, h, 4, 2)
          b.line(c.steel, a - 3, h, a - 8, h + sin(t * 4 + i) * 3)
        }
        halo(b.ctx, x + 21, v + 2, 26, c.ice)
      })
      break
    }
    case 'meteorite': {
      const x = left + 884,
        y = bed(x) - 105
      for (let i = 0; i < 310; i++) {
        const u = left + 17 + rnd() * (right - left - 33)
        d(chalk, u, roof(u) + rnd() * (bed(u) - roof(u)), 1)
      }
      const rock = [
        [x - 62, y - 17],
        [x - 19, y - 62],
        [x + 41, y - 69],
        [x + 69, y + 32],
        [x - 21, y + 62],
      ]
      hull(b, ink, rock)
      for (const [u, v] of rock) line(c.steel, x, y, u, v, 2)
      disk(c.ice, x, y, 11)
      move((b, t) => {
        halo(b.ctx, x, y, round(54 + 11 * sin(t)), c.ice)
        for (let i = 0; i < 23; i++) {
          const a = t * 0.5 + i * 5
          b.disk(chalk, x + sin(a) * 116, y + cos(a) * 29 - 23 * sin(a), i % 4 === 0 ? 3 : 1)
        }
      })
      break
    }
    case 'spring': {
      for (let x = left + 36; x < right - 32; x += 79) {
        const v = roof(x),
          h = bed(x) - v
        d(ink, x - 17, v, 32, h)
        d(c.iron, x - 14, v, 23, h)
        for (let i = 0; i < 4; i++) d(stone, x - 20, v + 38 + i * 38, 37, 6)
        move((b, t) => {
          for (let i = 0; i < 7; i++) {
            const y = v + 37 + ((i * 27 + t * 52) % (h - 62))
            b.d(c.steel, x - 11 + ((i * 17) % 19), y, 2, 11)
          }
        })
      }
      break
    }
    default:
      return false
  }
  return true
}
