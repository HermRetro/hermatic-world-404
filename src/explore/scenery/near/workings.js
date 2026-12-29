import { gear, beaten } from '../../../lands/clockwork/look/gear.js'
import { cabin, cable, smoke } from '../craft.js'
import { hull } from '../../../lands/kit/behind/marks.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { woodcut } from '../woodcut.js'
import { exposure } from '../exposure.js'
import { footing, motes, speed } from './strip.js'
import { ring, stain, timber } from './workshop.js'
import { pier } from './stone.js'

const { sin, cos, round, PI, abs } = Math

function pipe(b, p, x, y, end, r) {
  const { dark, face, shadow, trim } = stain(p)
  const { d } = b
  d(dark, x - r, y, r * 2 + 1, end - y)
  d(shadow, x - r + 3, y, r * 1.52, end - y)
  d(p.mid, x - r + 5, y, r * 0.84, end - y)
  d(face, x - r + 7, y, r * 0.35, end - y)
  d(trim, x - r + 9, y, 2, end - y)
  for (let v = y; v < end - 10; v += 54) {
    d(dark, x - r - 5, v, 2 * r + 11, 14)
    d(p.mid, x - r - 3, v + 1, r * 1.82, 8)
    d(face, x - r - 3, v + 1, r * 0.73, 8)
    d(trim, x - r - 3, v + 1, r * 1.73)
    for (let i = -r; i < r; i += 8) d(dark, x + i, v + 4, 3, 3)
  }
}

function waterworks(add, p) {
  for (const [x, h, r] of [
    [166, 125, 25],
    [789, 115, 19],
    [1321, 139, 29],
    [1718, 102, 19],
  ]) {
    add(x, 113, 303, (b, move, ground) => {
      const { dark, face, trim, shadow } = stain(p)
      const { d, disk } = b
      pipe(b, p, -17, -h, 214, r)
      pipe(b, p, r + 22, -h + 35, 162, 16)
      const y = 38 - h
      disk(dark, -17, y, 31)
      disk(face, -17, y, 27)
      disk(shadow, -17, y, 22)
      disk(blend(p.light, p.mid, 0.58), -17, y, 18)
      for (let i = 0; i <= 10; i++) {
        const a = PI * (0.8 + 0.14 * i)
        b.line(dark, -17 + sin(a) * 14, y + cos(a) * 14, -17 + sin(a) * 17, y + cos(a) * 17, 2)
      }
      d(dark, -24, -h - 18, 14, 22)
      d(face, -21, -h - 17, 6, 20)
      d(dark, -27, -h - 21, 20, 6)
      d(trim, -26, -h - 21, 17)
      footing(b, p, 112, ground, 6, true)
      const mist = { ...p, light: p.rim }
      move((b, t) => {
        const pressure = sin(t * 0.81 + x)
        const a = pressure * 0.93
        b.line(dark, -17, y, -17 + sin(a) * 14, y - cos(a) * 14, 2)
        b.disk(dark, -17, y, 3)
        b.ctx.globalAlpha = 0.46 + 0.44 * pressure
        smoke(b, mist, -17, -h - 21, t * 1.63)
        halo(b.ctx, -17, y, 26, p.light)
        b.ctx.globalAlpha = 1
      })
    })
  }
  for (const x of [433, 981]) {
    add(x, 80, 421, (b, move, ground) => {
      pipe(b, p, -10, -403, 196, 23)
      const y = ground(0) - 129
      for (let i = 0; i < 7; i++) b.d(p.mid, 11, y + i * 3, 8 + b.rnd() * 3, 2)
      move((b, t) => {
        for (let j = 0; j < 9; j++) {
          const age = (j / 9 + t * 0.74) % 1
          b.d(p.rim + '96', 19 + age * 42, y + 17 + age * age * 117, 2, 2 + age * 5)
        }
      })
      footing(b, p, 79, ground, 2, true)
    })
  }
}

function clockwork(add, p) {
  for (const [x, h, r] of [
    [208, 175, 67],
    [702, 272, 77],
    [1818, 191, 64],
  ]) {
    add(x, r + 54, h + r + 65, (b, move, ground) => {
      const { dark, shadow, face, trim } = stain(p)
      const tones = { body: face, shade: dark, rim: trim }
      const wheel = gear({ r, teeth: 32, arms: 8, tones })
      const y = -h
      pier(b, p, 0, y, 186, 22, true)
      b.disk(dark, 0, y, 25)
      ring(b, shadow, 0, y, r - 5, r - 5, 0, 8)
      footing(b, p, r + 53, ground, 14, true)
      // The escapement releases one tooth at either end of the swing.
      // A longer rod sets a slower beat.
      const beat = Math.sqrt((h - 47) / 69)
      move((b, t) => {
        const time = t + (x % 11)
        wheel(b.ctx, 0, y, beaten({ time }, beat))
        const turn = 0.36 * cos(((time - 0.125) * PI) / beat)
        const u = sin(turn) * (h - 47),
          v = y + cos(turn) * (h - 47)
        b.line(dark, 1, y, u, v, 5)
        b.line(trim, 2, y, u + 1, v, 2)
        b.disk(dark, 0, y, 14)
        b.disk(trim, 0, y, 9)
        b.disk(shadow, 0, y, 6)
        b.disk(dark, u, v, 20)
        b.disk(face, u, v, 16)
        b.disk(trim, u - 2, v - 2, 12)
        b.disk(shadow, u, v, 8)
        b.disk(p.light, u - 2, v - 2, 3)
        halo(b.ctx, u, v, 23, p.light)
      })
    })
  }
  // The long return chain carries a counterweight past the upper walks.
  for (const x of [404, 925, 1348]) {
    add(x, 60, 736, (b, move) => {
      const { dark, face, trim } = stain(p)
      move((b, t) => {
        const v = round(-275 + 152 * sin(t * 0.47 + x))
        b.d(dark, -3, -730, 7, v + 730)
        // Copper sleeves move with the chain and disappear into the ceiling.
        for (let link = v - 16; link > -730; link -= 26) {
          b.d(dark, -6, link, 13, 16)
          b.d(face, -4, link + 1, 9, 12)
          b.d(dark, -2, link + 3, 5, 8)
        }
        b.d(trim, -2, v - 4, 2, 6)
        b.d(dark, -25, v, 50, 86)
        b.d(face, -20, v + 4, 33, 76)
        b.d(trim, -17, v + 4, 4, 76)
        for (let j = 8; j < 83; j += 17) b.d(dark, -24, v + j, 49, 4)
      })
    })
  }
}

function still(add, p) {
  // Three mounted slides revisit the same cabin. Only the sky advances
  // behind the trees. The two outside slides face the projector lenses.
  const slides = [
    [236, 134],
    [1124, 122],
    [1772, 86],
  ]
  const { dark, face, trim, shadow } = stain(p)
  for (const [x, h] of slides) {
    add(x, 109, h + 56, (b, move, ground) => {
      for (const side of [-1, 1]) timber(b, p, side * 71, -h - 26, 129, 6)
      cable(b, dark, -71, -h - 13, 71, -h - 13, 13)
      b.d(trim, -4, -h - 7, 9, 21)
      b.d(dark, -54, -h + 9, 109, 82)
      b.d(face, -50, -h + 12, 101, 75)
      b.d(trim, -44, -h + 18, 89, 54)
      const cut = woodcut(89, 54, x, 44)
      const slide = cut.b
      for (let j = -40; j <= 41; j += 9) {
        if (abs(j) < 25) continue
        slide.pine(j, 54, round(slide.between(13, 42)), shadow)
      }
      for (let j = -44; j <= 44; j++) {
        const y = round(41 + sin((j + x) * 0.04) * 8)
        slide.d(shadow, j, y, 1, 54 - y)
      }
      cabin(slide, p, -4, 42, 28, 12)
      slide.d(shadow, -25, 42, 44, 12)
      const landscape = cut.finish()
      for (let j = 0; j < 12; j++) b.d(dark, -45 + 8 * j, -h + 79, 4, 3)
      footing(b, p, 108, ground, 8, true)
      move((b, t) => {
        const arc = (exposure(t) / 40 - 0.5) * PI
        const u = 29 * sin(arc)
        const v = 52 - h - 21 * cos(arc)
        b.ctx.globalAlpha = 0.83 - 0.72 * cos(arc)
        b.d(p.near, -44, 18 - h, 89, 54)
        b.ctx.globalAlpha = 1
        b.disk(p.haze, u, v, 11)
        halo(b.ctx, u, v, 26, p.light)
        b.ctx.drawImage(landscape, -44, 18 - h)
      })
      motes(move, p, 3, -18, 141, h + 17, false, 8)
    })
  }
  for (const [i, x] of [527, 1457].entries()) {
    const [at, h] = slides[i * 2]
    const side = Math.sign(at - x)
    const dx = round(at * speed) - round(x * speed)
    add(x, 224, 244, (b, move, ground) => {
      const edge = dx - side * 44
      const top = ground((at - x) * speed) - h + 18
      for (const dir of [-1, 1]) b.line(dark, dir * 35, 97, 0, -104, 7)
      b.d(dark, -36, -137, 73, 49)
      b.d(shadow, -33, -134, 65, 43)
      b.d(face, -28, -132, 59, 4)
      b.d(dark, side * 36 - 14, -125, 28, 23)
      b.d(trim, side * 48 - 3, -127, 6, 27)
      footing(b, p, 116, ground, 12, true)
      for (const a of [-23, 23]) {
        b.disk(dark, a, -153, 22)
        b.disk(face, a, -153, 19)
        move((b, t) => {
          for (let j = 0; j < 6; j++) {
            const angle = exposure(t) * 0.32 + (j * PI) / 3
            b.disk(shadow, a + cos(angle) * 12, -153 + sin(angle) * 12, 5)
          }
        })
      }
      move((b, t) => {
        const u = side * 49
        b.ctx.globalAlpha = 0.72 + 0.25 * sin(exposure(t) * 1.8)
        hull(b, p.light + '1e', [
          [u, -124],
          [edge, top],
          [edge, top + 53],
          [u, -105],
        ])
        halo(b.ctx, u, -114, 47, p.light)
        b.ctx.globalAlpha = 1
      })
    })
  }
}

export const workings = { waterworks, clockwork, still }
