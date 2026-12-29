import { hull, trailing } from '../../../lands/kit/behind/marks.js'
import { speck } from '../../../lands/kit/paint/raster.js'
import { cabin, waterfall } from '../craft.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { footing, motes } from './strip.js'
import { lamp, stain, timber } from './workshop.js'
import { pier } from './stone.js'

const { PI, round, sin, cos, abs } = Math

function bubbles(move, p, x, y, h, n = 14) {
  move((b, t) => {
    for (let i = 0; i < n; i++) {
      const age = (t * 0.16 * (0.65 + speck(i, x)) + i * 0.614) % 1
      const a = x + sin(age * 11 + i) * 7 + cos(age * 4 + i * 5) * 18
      const v = y - h * age
      b.ctx.globalAlpha = sin(PI * age) * 0.77
      b.disk(p.far, a, v, 1 + (i % 3))
      b.d(p.light, a - 1, v - 1, 2)
    }
    b.ctx.globalAlpha = 1
  })
}

function kelp(add, p, at, h) {
  add(at, 111, h + 54, (b, move, ground) => {
    const { dark, face, shadow, trim } = stain(p)
    for (let i = -3; i <= 3; i++) {
      const x = i * 16,
        y = ground(x) - 8
      const length = round(h * (0.68 + b.rnd() * 0.32) * (1 - abs(i) * 0.15))
      const stem = i % 2 ? dark : shadow
      const green = i % 2 ? face : trim
      move((b, t) => {
        let last = x
        for (let j = 0; j < length; j += 7) {
          const v = y - j
          const u = x + (j / length) * (sin(j * 0.05 + t + x) * 9 + 15 * sin(t * 0.61 + i))
          b.line(stem, last, v + 9, u, v, 3)
          const side = j % 2 ? 1 : -1
          const w = 5 + sin(j * 0.37 + t) * 3
          hull(b, stem, [
            [u, v],
            [u + side * w, v - 4],
            [u + side * w, v - 14],
            [u, v - 2],
          ])
          b.line(green, u, v, u + side * w, v - 11)
          last = u
        }
      })
    }
    for (let i = 0; i < 9; i++) {
      const x = round(b.between(-56, 56))
      b.rock(x, ground(x) + 15, 11 + b.rnd() * 14, 31 + b.rnd() * 17, [dark, shadow, p.mid, face])
    }
    footing(b, p, 110, ground, 12, true)
    bubbles(move, p, 21, -29, h + 42)
  })
}

function overflow(add, p) {
  // The water pouring out of each little world has to land somewhere.
  // Run it right down to the rocks under the tank.
  for (const [x, h] of [
    [236, 129],
    [808, 193],
    [1642, 175],
  ]) {
    add(x, 124, h + 137, (b, move, ground) => {
      const { dark, face, shadow, trim } = stain(p)
      const y = -h
      const { d } = b
      for (const side of [-1, 1]) {
        timber(b, p, side * 76, y - 94, 180, 10)
        d(face, side * 76 - 5, y - 92, 9, 99)
      }
      d(dark, -84, y - 98, 168, 109)
      d(face, -83, y - 96, 162, 2)
      d(p.sky, -68, y - 83, 136, 84)
      for (let i = 0; i < 15; i++) d(blend(p.sky, p.far, i / 14), -68, y - 83 + i * 5, 136, 5)
      // The water in each frame shares a current with the spill. The
      // reflection on the glass moves while the carved frame stays put.
      const moon = blend(p.light, p.far, 0.5)
      b.disk(moon, 30, y - 56, 16)
      for (let i = -68; i <= 68; i++) {
        const v = round(y - 17 + 8 * cos(i * 0.055 + x))
        d(shadow, i, v, 1, y - v + 1)
        d(face, i, v, 1, 4)
        if (abs(i) > 29 && i % 11 === 0) b.pine(i, v + 3, b.between(22, 49), p.near, face)
      }
      if (x === 236) cabin(b, p, 4, y - 9, 35, 18, false)
      else b.pine(-7, y - 11, 54, p.near, trim)
      d(blend(p.mid, p.rim, 0.42), -68, y - 6, 136, 8)

      d(dark, -91, y, 182, 15)
      d(trim, -86, y + 2, 172)
      for (let i = -71; i < 82; i += 19) d(shadow, i, y + 4, 5, 6)
      const bed = footing(b, p, 119, ground, 11, true)
      const end = bed(16)
      move((b, t) => {
        const time = t + x
        for (const j of [-43, -29, 35]) {
          const a = j + sin(time * 0.59) * 6
          b.line(p.light + '36', a, y - 83, a - 17, y - 6)
        }
        for (let i = -66; i < 66; i += 3) {
          const phase = time * 2.4 + (i > 16 ? i : 32 - i) * 0.13
          b.d(p.rim + '91', i, y - 5 + sin(phase), 3)
          if (cos(phase) > 0.5) b.d(p.light + '69', i, y - 2, 3)
        }
        waterfall(b, p, 8, y - 4, end, 17, time)
      })
      bubbles(move, p, -19, y - 4, 65, 7)
    })
  }
  kelp(add, p, 1190, 87)
}

function underside(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [x, h] of [
    [221, 98],
    [745, 167],
    [1414, 134],
    [1720, 187],
  ]) {
    add(x, 119, h + 341, (b, move, ground) => {
      // The keels of the boats face the sky. Anchor lines run up
      // from their bows, past the inverted railway.
      for (const side of [-1, 1]) {
        b.d(shadow, side * 61, -h - 320, 3, 312)
        for (let i = 0; i < 5; i++) b.d(face, side * 61 - 1, -h - 57 + i * 7, 5, 3)
      }
      for (let i = -86; i < 87; i++) {
        const y = -h - round(23 * (1 - (i / 86) ** 4))
        b.d(dark, i, y, 1, -h - y + 1)
        b.d(shadow, i, y + 3, 1, (-h - y) * 0.62)
        b.d(face, i, y + 6, 1, 3)
      }
      b.d(dark, -87, -h, 175, 6)
      b.d(trim, -85, 1 - h, 169)
      b.d(shadow, -6, -h, 8, 74)
      b.line(shadow, -5, 73 - h, -52, 4 - h, 2)
      b.line(face, -3, 9 - h, 43, 9 - h, 2)
      move((b, t) => {
        // The sheet is lashed at the head and the spar. The free edge
        // cups with the current, followed by the line behind it.
        const wind = sin(t * 1.35 + x)
        const a = 24 + wind * 6
        const v = 37 - h + sin(t * 1.9 + x) * 3
        hull(b, p.mid, [
          [-3, 10 - h],
          [-3, 65 - h],
          [a, v],
          [41, 10 - h],
        ])
        hull(b, face, [
          [-3, 65 - h],
          [a - 5, v],
          [41, 10 - h],
          [a, v],
        ])
        b.line(trim, -3, 65 - h, a, v)
        b.line(trim, a, v, 41, 10 - h)
        b.line(shadow, 41, 10 - h, 27 + wind * 4, 39 - h)
        b.line(shadow, 27 + wind * 4, 39 - h, -3, 65 - h)
      })
      lamp(move, p, 53, 4 - h, 33, 3)
      bubbles(move, p, 6, ground(7), h + 77)
    })
  }
  for (const x of [449, 1013, 1598]) kelp(add, p, x, x === 1013 ? 66 : 111)
}

function seam(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const jade = {
    ...p,
    near: '#142941',
    mid: '#285264',
    far: '#357277',
    rim: '#5bb3a6',
    light: '#95e5c6',
  }
  for (const [x, h] of [
    [239, 213],
    [1192, 174],
  ]) {
    add(x, 103, h + 73, (b, move, ground) => {
      const { d } = b
      d(dark, -74, -h, 148, h + 172)
      for (let v = -h + 32; v < 3; v += 45) {
        let at = -65
        while (at < 56) {
          const w = round(5 + b.rnd() * 11),
            height = round(16 + b.rnd() * 22)
          const color = [p.mid, shadow, p.far, face][round(3 * b.rnd())]
          const band = b.rnd() > 0.57
          if (at < -18 && at + w + 2 >= -18 && v < -34) {
            // A passing current tests one loose spine per shelf. Its
            // foot stays planted, and the neighbouring book stops it.
            const left = at
            move((b, t) => {
              const wave = Math.max(0, sin(t * 0.84 + x + v * 0.047))
              const top = v - Math.min(height, 34)
              const lean = 2 * wave
              hull(b, color, [
                [left, v - 1],
                [left + lean, top],
                [left + lean + w - 1, top],
                [left + w - 1, v - 1],
              ])
              b.d(trim, left + lean, top + 2, w)
              b.d(p.far, left + lean + 2, top + 6, w - 3, 2)
              b.d(trim, left + 2, v - 5, w - 3)
            })
          } else {
            d(color, at, v - height, w, height)
            d(dark, at, v - height + 2, w)
            d(trim, at + 2, v - 5, w - 3)
            if (band) d(p.far, at + 2, v - height + 7, w - 4, 2)
          }
          at += w + 2
        }
        d(p.mid, -78, v, 156, 9)
        d(face, -78, v, 156, 2)
      }
      for (const s of [-1, 1]) timber(b, p, s * 72, -h - 9, 167, 6)
      d(shadow, -87, -h - 14, 174, 16)
      d(trim, -84, -h - 14, 163, 2)
      lamp(move, p, 61, -h - 5, 47, 6, 0.04)
      footing(b, p, 102, ground, 6, true)
      motes(move, p, 33, -31, 97, h - 12, false, 8)
    })
  }
  add(773, 124, 292, (b, move, ground) => {
    timber(b, p, -32, -173, 144, 9)
    b.line(dark, -32, -174, 47, -209, 7)
    b.line(face, -33, -174, 46, -209, 2)
    b.d(dark, 44, -209, 5, 24)
    hull(b, shadow, [
      [37, -187],
      [55, -187],
      [76, -166],
      [17, -166],
    ])
    b.d(trim, 17, -167, 59, 3)
    b.disk(p.light, 46, -163, 7, 4)
    footing(b, p, 120, ground, 7, true)
    move((b, t) => {
      b.ctx.globalAlpha = 0.67 + 0.23 * sin(t * 1.5)
      halo(b.ctx, 46, -163, 55, p.light)
      hull(b, p.light + '19', [
        [21, -163],
        [70, -163],
        [120, -28],
        [-27, -27],
      ])
      b.ctx.globalAlpha = 1
    })
    motes(move, p, 34, -41, 54, 108)
  })
  kelp(add, jade, 1476, 144)
  kelp(add, jade, 1729, 84)
}

function drowned(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [x, h] of [
    [257, 122],
    [714, 189],
    [1359, 137],
    [1668, 242],
  ]) {
    add(x, 108, h + 94, (b, move, ground) => {
      const y = -h
      pier(b, p, 0, y, 170, 37)
      for (const i of [-1, 0, 1]) {
        const a = i * 19
        b.disk(dark, a, y + 43, 7)
        b.d(dark, a - 7, y + 43, 15, 54)
        b.d(shadow, a - 4, y + 44, 9, 52)
        b.d(face, a + 5, y + 45, 1, 54)
      }
      for (let j = 0; j < 4; j++) {
        const a = round(b.between(-26, 26))
        b.rock(a, y + 3, 13, 12 + b.rnd() * 20, [dark, shadow, face, trim])
      }
      for (let j = 0; j < 7; j++) trailing(b, b.between(-41, 42), y + 5, b.between(7, 54), shadow, face)
      footing(b, p, 105, ground, 9, true)
      bubbles(move, p, -27, y + 100, 156)
      move((b, t) => {
        for (let i = 0; i < 4; i++) {
          const u = (t * 0.11 + 0.23 * i) % 1
          const v = y + round(u * 139)
          for (let j = -34; j < 34; j += 3) b.d(p.rim + '2b', j, v + sin(t * 2 + j * 0.08 + i) * 5, 4, 3)
        }
      })
    })
  }
  kelp(add, p, 517, 93)
  kelp(add, p, 980, 73)
  kelp(add, p, 1511, 131)
}

export const tides = { overflow, underside, seam, drowned }
