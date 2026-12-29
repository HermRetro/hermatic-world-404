import { outlook } from './outlook.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { footing, motes } from '../scenery/near/strip.js'
import { cottage, lamp, pennant, ring, stain, timber, windowpane } from '../scenery/near/workshop.js'
import { cluster, snowbank } from '../scenery/near/stone.js'

const { sin, cos, round, PI } = Math

// The lower lanes still have a view when the player skips a climb.
// One fixed origin per landmark keeps each group on the same bank.
export function hinterland(add, p, site) {
  if (!site.journey) return
  const { start } = site.journey
  const { dark, shadow, face, trim, glow } = stain(p)
  const at = (x, r, h, fn) => add(start + x, r, h, fn)
  outlook(at, p, site.id)
  switch (site.id) {
    case 'frost':
      snowbank(add, p, start + 1400, 148, 168)
      snowbank(add, p, start + 3462, 134, 205)
      at(2523, 203, 390, (b, move, ground) => {
        footing(b, p, 183, ground, 24, true)
        cottage(b, p, move, 0, -16, 89, 45)
        timber(b, p, 56, -138, 12, 3)
        pennant(move, p, 56, -136, 54, 17)
        for (let i = 0; i < 4; i++) b.pine(-96 - i * 16, 21, 65 + i * 21, dark, face)
        move((b, t) => {
          for (let i = 0; i < 24; i++)
            b.d(p.rim + '85', ((t * 64 + i * 131) % 350) - 175, -97 + sin(i) * 42 + 4 * cos(t + i), 6, 1)
        })
      })
      break
    case 'marsh':
      at(1640, 185, 256, (b, move) => {
        for (let x = -167; x < 175; x += 6) {
          const h = 12 + round(b.rnd() * 56)
          b.line(dark, x, 56, x + 5, -h, 2)
          b.disk(face, x + 5, -h, 3, 9)
        }
        // A heron slips between the reeds and dips its beak toward
        // the water, directly above the entrance to the river.
        move((b, t) => {
          const x = sin(t * 0.49) * 98,
            y = -54
          for (const i of [-1, 1]) b.line(dark, x + 4 * i, y, x + 8 * i, y + 36 + 5 * sin(t * 4 + i), 2)
          b.disk(face, x, y, 15, 9)
          const a = x + 8 + 13 * sin(t * 0.69),
            v = y - 19 + 20 * cos(t * 0.69)
          b.line(face, x + 8, y, a, v, 4)
          b.disk(trim, a, v, 5)
          b.line(glow, a + 4, v, a + 18, v + 4)
        })
      })
      break
    case 'canopy':
      at(1563, 161, 337, (b, move, ground) => {
        const floor = footing(b, p, 153, ground, 14)
        for (const x of [-91, 55]) {
          timber(b, p, x, -177, floor(x) + 45, 12)
          const h = x < 0 ? -142 : -89
          cottage(b, p, move, x, h, 66, 34)
          lamp(move, p, x + 25, h, 28, 4)
        }
        motes(move, p, -27, -97, 185, 71, true)
      })
      break
    case 'mines':
      at(2127, 265, 295, (b, move) => {
        for (let i = -2; i <= 2; i++) {
          const x = i * 93
          timber(b, p, x, -190, 301, 11)
          for (const side of [-1, 1]) b.line(shadow, x, -95, x + side * 44, -162, 7)
          b.d(shadow, x - 47, -164, 94, 16)
          lamp(move, p, x + 44, -150, 35 + 7 * i, 4)
        }
        move((b, t) => {
          const x = round(((t * 39) % 422) - 211)
          b.d(dark, x - 24, -189, 48, 24)
          b.d(face, x - 20, -188, 40, 15)
          b.disk(glow, x + 24, -180, 3)
          halo(b.ctx, x + 24, -180, 27, p.light)
        })
      })
      cluster(add, p, start + 3245, 202, -35, p.light)
      break
    case 'silent':
      at(2850, 349, 488, (b, move) => {
        for (let i = -3; i <= 3; i++) {
          const x = i * 85,
            h = 74 + round(b.rnd() * 278)
          b.d(dark, x - 39, -h, 78, h + 208)
          b.d(shadow, x - 31, -h + 6, 56, h + 184)
          b.d(face, x - 41, -h, 82, 4)
          for (let j = 1; j < h / 23; j++)
            for (let k = -1; k < 2; k++)
              windowpane(b, p, x + k * 18 - 3, -h + j * 23, 4, 6, b.rnd() < 0.09)
          if (i % 3 === 0) {
            b.line(dark, x, -h, x, -h - 81, 2)
            move((b, t) => {
              if (sin(t * 2 + i) > 0) b.disk(glow, x, -h - 80, 2)
            })
          }
        }
      })
      break
    case 'harbour':
      at(1502, 221, 335, (b, move) => {
        hull(b, dark, [
          [-172, -36],
          [176, -36],
          [107, 21],
          [-108, 17],
        ])
        for (let x = -131; x < 140; x += 22) b.disk(x % 3 ? shadow : glow, x, -21, 4)
        for (const [x, h] of [
          [-87, 165],
          [14, 239],
          [107, 126],
        ]) {
          timber(b, p, x, -h, -28, 4)
          pennant(move, p, x, -h + 2, 37, 13)
          for (const sign of [-1, 1]) {
            b.line(face, x, -h + 22, x + sign * 57, -36)
            hull(b, sign < 0 ? face : shadow, [
              [x + sign * 5, -h + 25],
              [x + sign * 40, -60],
              [x + sign * 5, -55],
            ])
          }
        }
      })
      break
    case 'waterworks':
      at(1176, 203, 383, (b, move, ground) => {
        footing(b, p, 134, ground, 37, true)
        for (let i = -1; i <= 1; i++) {
          const x = i * 81,
            h = 210 - 46 * i * i
          b.d(dark, x - 25, -h, 50, h + 73)
          b.d(face, x - 25, -h, 12, h + 73)
          for (let y = 25; y < h; y += 49) b.d(shadow, x - 29, -y, 58, 13)
          b.disk(shadow, x, -h, 25, 24)
          ring(b, trim, x, -h, 17, 17, 0, 3)
          move((b, t) => {
            for (let j = 0; j < 4; j++) {
              const a = t * 0.8 + (j * PI) / 2
              b.line(trim, x, -h, x + 14 * cos(a), -h + 14 * sin(a), 2)
            }
          })
        }
        motes(move, p, 24, -176, 129, 132)
      })
      break
    case 'rail':
      at(1634, 205, 341, (b, move, ground) => {
        footing(b, p, 169, ground, 19, true)
        for (let x = -106; x <= 106; x += 53) {
          timber(b, p, x, -152, 18, 4)
          b.line(shadow, x, -132, x + 53, -32, 5)
        }
        b.d(dark, -139, -153, 278, 66)
        b.d(face, -139, -148, 278, 9)
        for (let x = -115; x <= 115; x += 23) windowpane(b, p, x, -115, 7, 10, x < 45)
        lamp(move, p, 98, -84, 33)
        pennant(move, p, 105, -181, 43, 15, -1)
        b.d(dark, 104, -186, 3, 33)
      })
      break
    case 'root':
      at(1657, 188, 347, (b, move) => {
        for (let i = -2; i <= 2; i++) {
          const x = i * 67,
            h = 87 + round(b.rnd() * 112)
          b.d(shadow, x - 7, -h, 15, h + 134)
          b.disk(face, x, -h, 48, 22)
          b.disk(shadow, x, -h + 7, 45, 12)
          for (let j = -2; j <= 2; j++) b.d(trim, x + 11 * j, -h + 8, 1, 19 + 6 * sin(j * 12))
          motes(move, p, x, -h, 59, 80, true, 5)
        }
      })
      break
    case 'crystal-caverns':
      cluster(add, p, start + 1180, 262, 51, p.light)
      cluster(add, p, start + 410, 110, -36, p.rim)
      break
    case 'drowned':
      at(1566, 222, 384, (b, move) => {
        for (let i = -1; i <= 1; i++) {
          const x = i * 109,
            y = -139 + 39 * i
          b.d(dark, x - 42, y, 84, 401)
          for (let j = 0; j < 5; j++)
            for (const k of [-1, 1]) windowpane(b, p, x + k * 18, y + 22 + 29 * j, 7, 8, j + i === 2)
          hull(b, shadow, [
            [x - 49, y],
            [x - 11, y - 73],
            [x + 49, y],
          ])
          motes(move, p, x, y + 88, 42, 156)
        }
      })
      break
    case 'amber':
      at(1579, 170, 269, (b, move, ground) => {
        footing(b, p, 149, ground, 21)
        cottage(b, p, move, -37, -10, 114, 59)
        b.disk(face, 42, -115, 26, 24)
        b.d(shadow, 16, -115, 52, 164)
        for (let k = -109; k < 0; k += 16) b.d(face, 16, k, 52, 2)
        motes(move, p, -98, 0, 122, 85)
      })
      break
  }
}
