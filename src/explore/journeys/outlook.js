import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain, lamp, pennant, ring, timber, windowpane } from '../scenery/near/workshop.js'
import { lineOf, wheel } from '../life/craft.js'
import { blend } from '../scenery/palettes.js'

const { sin, cos, PI, round } = Math
// The view along the low road. Use the same strip and world origin as
// the adjoining neighbourhood so these never move with the player.
export function outlook(at, p, id) {
  const c = stain(p)
  const { dark, shadow, trim, face, glow } = c
  switch (id) {
    case 'deadair':
      at(1453, 153, 355, (b, move, ground) => {
        footing(b, p, 141, ground, 12, true)
        for (let i = -1; i <= 1; i++) {
          const x = i * 57,
            y = i === 0 ? -173 : -118
          b.d(dark, x - 17, y, 34, 222)
          b.d(face, x - 13, y + 2, 26, 105)
          for (let j = 0; j < 5; j++) b.d(shadow, x - 13, y + 5 + j * 18, 26, 6)
          move((b, t) => b.disk(sin(t * 4 + i) > 0 ? glow : face, x, y, 4))
        }
      })
      break
    case 'cloud':
      at(1518, 156, 409, (b, move, ground) => {
        const h = footing(b, p, 128, ground, 8)
        timber(b, p, 21, -145, h(21) + 159, 9)
        pennant(move, p, 21, -144, 75, 22)
        for (let i = 0; i < 6; i++) b.line(dark, 21, -88, 23 - i * 10, h(23 - i * 10), 2)
        move((b, t) => {
          const x = -45 + 25 * sin(t * 0.38),
            y = -235 + 19 * cos(t * 0.62)
          b.disk(face, x, y, 46, 20)
          b.disk(trim, x - 4, y - 5, 40, 13)
          for (const k of [-1, 1]) b.line(dark, x + k * 29, y + 11, x + k * 12, y + 36)
          b.d(dark, x - 17, y + 31, 34, 11)
          b.d(glow, x - 12, y + 33, 8, 5)
        })
      })
      break
    case 'observatory':
      at(1536, 185, 327, (b, move, ground) => {
        const h = footing(b, p, 163, ground, 18, true)
        b.disk(dark, 0, -81, 89, 93)
        b.disk(face, 0, -90, 80, 80)
        b.d(shadow, -91, -77, 183, 120)
        for (let i = -2; i <= 2; i++) windowpane(b, p, i * 32, -49, 6, 13, i !== 0)
        b.d(dark, -105, -82, 211, 12)
        b.d(dark, -29, -169, 48, 87)
        b.line(dark, -4, -107, 85, -195, 21)
        b.line(trim, 1, -107, 91, -196, 6)
        b.line(dark, 76, -205, 106, -176, 10)
        b.d(dark, -89, h(-89) - 6, 178, 19)
        move((b, t) => {
          const y = -245 + sin(t * 0.52) * 19
          halo(b.ctx, -72, y, 21, glow)
          b.d(glow, -77, y, 11, 1)
          b.d(glow, -72, y - 5, 1, 11)
        })
      })
      break
    case 'edge':
      at(1437, 190, 338, (b, move) => {
        for (let j = 0; j < 12; j++) {
          const x = -152 + j * 27,
            y = round(-86 - 71 * cos(j))
          b.d(dark, x, y, 25, 265)
          for (let i = 0; i < 6; i++) b.d(face, x + 3, y + i * 19 + 4, 18, 6)
          move((b, t) => b.d(trim, x + 3, y + 3 + 19 * round(2 + 2 * sin(t + j)), 17, 5))
        }
      })
      break
    case 'sleeper':
      at(1613, 145, 244, (b, move, ground) => {
        footing(b, p, 120, ground, 8, true)
        b.d(dark, -101, -82, 191, 133)
        hull(b, face, [
          [-120, -79],
          [-78, -121],
          [66, -121],
          [116, -79],
        ])
        for (let i = 0; i < 6; i++) windowpane(b, p, -78 + i * 27, -54, 7, 15, i !== 2)
        lamp(move, p, -73, -74, 47, 5)
      })
      break
    case 'moonlit-heights':
      at(1532, 157, 336, (b, move, ground) => {
        const h = footing(b, p, 145, ground, 14)
        for (let i = -4; i <= 3; i++) b.pine(i * 21, h(i * 21) + 18, 104 + 57 * sin(21 * i), dark, face)
        motes(move, p, 0, -227, 192, 212, true, 24)
      })
      break
    case 'burrows':
      at(1460, 162, 267, (b, move, ground) => {
        footing(b, p, 148, ground, 15)
        for (let j = -2; j < 3; j++) {
          const x = j * 43,
            y = -66 - 32 * sin(j)
          b.disk(dark, x, y, 31, 39)
          b.d(dark, x - 31, y, 62, 121)
          windowpane(b, p, x, y - 7, 6, 10)
          b.disk(shadow, x, y - 31, 41, 18)
          b.disk(face, x - 5, y - 39, 30, 9)
        }
        motes(move, p, 12, -39, 180, 141)
      })
      break
    case 'clockwork':
      at(917, 211, 468, (b, move) => {
        for (const x of [-142, 128]) {
          b.d(dark, x - 11, -336, 22, 488)
          b.d(shadow, x - 8, -336, 4, 488)
          for (let i = 0; i < 9; i++) b.d(dark, x - 21, -i * 37, 42, 6)
        }
        const iron = { ink: dark, dark: shadow, grain: face, wood: trim, rope: glow }
        move((b, t) => {
          wheel(b, iron, -142, -112, 60, t * 0.31)
          wheel(b, iron, 128, -227, 71, -t * 0.27)
          for (let i = 0; i < 24; i++) {
            const x = -142 + Math.round(115 * sin(i * 0.54)),
              y = -85 + 64 * cos(i * 0.54)
            b.d(face, x, y, 2, 2)
          }
        })
      })
      break
    case 'underside':
      at(1129, 183, 362, (b, move) => {
        b.d(dark, -161, -255, 322, 23)
        for (let i = -2; i <= 2; i++) {
          const x = i * 59,
            y = -162 + 31 * cos(i * 5)
          b.d(shadow, x - 25, -241, 51, 242 + y)
          hull(b, dark, [
            [x - 27, y],
            [x + 28, y],
            [x, y + 34],
          ])
          windowpane(b, p, x, y - 24, 7, 10)
          move((b, t) => b.d(glow, x + 5 * sin(i + t), y + 7 - 63 * ((i + 3 + t * 0.46) % 1), 2, 3))
        }
      })
      break
    case 'seam':
      at(338, 139, 312, (b, move, ground) => {
        footing(b, p, 126, ground, 22)
        for (let k = -1; k < 2; k++) {
          const x = k * 63,
            y = -151 + 31 * k
          b.d(dark, x - 23, y, 46, 214)
          for (let j = 0; j < 31; j++) b.d(j % 3 ? shadow : face, x - 25, y + 5 * j, 50, 4)
          b.d(dark, x - 31, y, 62, 7)
          lineOf(b, trim, x, y + 17, x + 59, -15, 32)
        }
        motes(move, p, -8, -160, 170, 144, true)
      })
      break
    case 'rainwell':
      at(1592, 136, 311, (b, move) => {
        for (const k of [-1, 1]) b.d(shadow, k * 57 - 8, -241, 16, 341)
        for (let j = 0; j < 4; j++) ring(b, face, 0, -107 - j * 39, 80, 21, 0, 5)
        move((b, t) => {
          for (let i = 0; i < 24; i++) b.d(trim, -52 + i * 4, 5 - ((i * 123 + 47 * t) % 267), 1, 10)
        })
      })
      break
    case 'shore':
      at(1422, 198, 286, (b, move, ground) => {
        footing(b, p, 158, ground, 8, true)
        b.d(dark, -98, -22, 196, 67)
        for (const x of [-64, 49]) {
          timber(b, p, x, -152, 148, 6)
          hull(b, face, [
            [x - 5, -146],
            [x - 5, -52],
            [x - 81, -45],
          ])
          hull(b, shadow, [
            [x + 5, -142],
            [x + 5, -52],
            [x + 53, -50],
          ])
          pennant(move, p, x, -156, 32, 9)
        }
        hull(b, dark, [
          [-138, -42],
          [127, -42],
          [77, 4],
          [-82, 4],
        ])
        b.d(trim, -101, -38, 201, 3)
      })
      break
    case 'coast':
      at(471, 174, 230, (b, move) => {
        for (const k of [-1, 1]) {
          b.line(dark, k * 60, 64, k * 96, -112, 8)
          b.line(shadow, k * 61, 64, k * 97, -112, 3)
        }
        lineOf(b, shadow, -93, -97, 94, -97, 43, 2)
        for (let i = 0; i < 12; i++)
          lineOf(b, shadow, -93 + i * 8, -97 + i * 2, 8 + i * 7, -48 - i * 2, 51)
        lamp(move, p, -93, -94, 29, 4)
      })
      break
    case 'ember':
      at(345, 164, 334, (b, move, ground) => {
        const h = footing(b, p, 144, ground, 11)
        for (let i = -5; i < 5; i++) {
          const x = i * 22,
            y = h(x)
          const v = y - 152 - 49 * sin(i * 11)
          b.line(dark, x, y + 14, x + 5, v, 9)
          b.line(face, x, y - 101, x + 24, v + 14, 3)
          b.d(trim, x, v, 6, 3)
        }
        motes(move, p, 1, -40, 216, 193)
      })
      break
    case 'basin':
      at(1019, 211, 344, (b, move, ground) => {
        const h = footing(b, p, 178, ground, 24)
        for (let i = 0; i < 7; i++) {
          const x = -128 + i * 42,
            y = h(x),
            u = -109 + 54 * sin(i * 8)
          hull(b, dark, [
            [x - 24, y + 26],
            [x + 24, y + 26],
            [x + 37, u],
            [x + 7, u - 29],
          ])
          hull(b, face, [
            [x + 16, y],
            [x + 37, u],
            [x + 7, u - 29],
          ])
        }
        const sky = blend(p.rim, p.light, 0.28)
        move((b, t) => {
          for (let i = 0; i < 11; i++) {
            const a = t * 0.31 + (i * 2 * PI) / 11
            b.disk(sky, sin(a) * 99, -216 + cos(a) * 19 + sin(a) * 44, 2)
          }
        })
      })
      break
  }
}
