import { halo } from '../scenery/light.js'
import { wheel, lineOf, note, crate } from '../life/craft.js'
import { blend } from '../scenery/palettes.js'
import { ring } from '../scenery/near/workshop.js'
const { sin, round, abs } = Math

export function cellar(b, c, w, roof, floor, move) {
  const { left, right } = w
  const { d, disk, line } = b
  const id = w.site.id
  const stone = blend(c.iron, c.ink, 0.59)
  const edge = blend(c.wood, c.ink, 0.42)
  const wet = id === 'coast' || id === 'waterworks' || id === 'marsh'
  const warm = id === 'ember' || id === 'twilight-ruins'
  const light = warm ? c.grain : wet ? c.ice : c.sage
  const x = left + 190
  const y = round((floor(x) + roof(x)) / 2)
  for (let u = left; u <= right; u++) {
    const v = floor(u),
      a = roof(u),
      f = sin(u * 0.036) + sin(u * 0.025 + 4)
    const h = round((v - a) * 0.38 + 11 * f)
    d(stone, u, v - h, 1, h)
    d(c.ink, u, v - h, 1, 3)
    const k = round((v - a) * 0.11 + 4 * f)
    d(c.ink, u, a, 1, k + 2)
    if (u % 6 < 2) d(stone, u, a + k, 1, 4)
    if (warm) d(edge, u, v - 14 - f * 5, 1, 14 + f * 5)
  }
  function glow(u, v, r) {
    disk(light, u, v, r)
    halo(b.ctx, u, v, 6 * r, light)
  }
  switch (id) {
    case 'marsh':
      for (let j = 0; j < 6; j++) {
        const u = left + 92 + j * 71
        lineOf(b, c.pine, u, roof(u), u + 13, roof(u) + 65, 16, 3)
        disk(c.pine, u + 12, roof(u) + 56, 8, 14)
        glow(u + 12, roof(u) + 63, 4)
      }
      move((b, t) => {
        const u = round(x + 82 * sin(0.4 * t)),
          v = floor(u) - 11
        for (let k of [-1, 1]) {
          b.line(c.red, u, v, u + 18 * k, v - 4, 3)
          b.disk(c.wood, u + 18 * k, v - 7, 6, 4)
          for (let j = 0; j < 3; j++)
            b.line(c.wood, u + 6 * k, v, u + k * (9 + j * 4), v + 6 + sin(4 * t + j) * 3, 2)
        }
        b.disk(c.red, u, v, 11, 6)
        for (const k of [-1, 1]) b.disk(c.light, u + 4 * k, v - 5, 2)
      })
      break
    case 'waterworks':
      for (let k of [-1, 1]) {
        d(c.ink, x + 63 * k - 9, y - 59, 18, 151)
        d(c.iron, x + 63 * k - 6, y - 56, 12, 143)
      }
      disk(c.ink, x, y, 54)
      ring(b, c.steel, x, y, 50, 50, 0, 3)
      move((b, t) => {
        wheel(b, c, x, y, 39, t * 0.34)
        for (let j = 0; j < 10; j++)
          b.disk(c.ice, x + sin(j * 5 + t) * 33, y + 39 - ((t * 15 + j * 17) % 77), 1)
      })
      break
    case 'undercroft':
      for (let u = left + 115; u < right - 172; u += 89) {
        const v = round((floor(u) + roof(u)) / 2)
        disk(c.iron, u, v - 21, 33, 45)
        d(c.iron, u - 33, v - 20, 67, 78)
        disk(c.ink, u, v - 17, 26, 40)
        d(c.ink, u - 26, v - 18, 53, 68)
        for (let j = 0; j < 3; j++) {
          const a = u + j * 13 - 13
          disk(c.shade, a, v + 19, 7, 9)
          d(c.wood, a - 5, v + 9, 11, 6)
        }
        glow(u, v - 13, 4)
      }
      break
    case 'root':
      for (let u = left + 116; u < right - 210; u += 54) {
        const a = roof(u),
          v = a + 68 + round(18 * sin(u))
        line(c.shade, u, a, u, v, 6)
        disk(c.pine, u, v, 19, 35)
        disk(c.sage, u - 2, v, 13, 26)
        disk(c.wood, u, v + 5, 7, 14)
        move((b, t) => b.disk(c.light, u + 2 * sin(t + u), v + sin(t * 1.4 + u) * 6, 4, 7))
      }
      break
    case 'mines':
      for (let i = -3; i <= 3; i++) {
        const a = x + 33 * i
        for (let j = -16; j < 16; j++) {
          const v = y + abs(i) * 15 + abs(j) * 1.7
          d(j < 0 ? stone : c.iron, a + j, v, 1, floor(a + j) - v)
          d(c.steel, a + j, v, 1, 2)
        }
        glow(a, y + abs(i) * 15 + 12, 3)
      }
      break
    case 'coast':
      for (let j = 0; j < 4; j++) {
        const a = x + 43 * j
        d(c.ink, a, floor(a) - 20, 44, 56)
        crate(b, c, a, floor(a) - 18, 42, 33)
        if (j === 1 || j === 2) crate(b, c, a, floor(a) - 51, 42, 32)
      }
      note(b, c, x + 62, floor(x + 43) - 91)
      for (let k of [-1, 1]) line(c.rope, x + 46 * k, roof(x + 46 * k), x, y, 2)
      glow(x, y, 7)
      break
    case 'silent':
      for (let j = -2; j <= 2; j++) {
        const a = x + j * 34
        d(c.ink, a - 14, y - 46, 30, 99)
        d(edge, a - 12, y - 44, 26, 95)
        for (let k = -2; k <= 2; k++) {
          d(c.ink, a - 10, y + 17 * k, 22, 12)
          d(c.grain, a - 4, y + 17 * k + 4, 8, 2)
        }
        lineOf(b, c.wood, a, y - 45, a + 92, roof(a + 92), 18, 2)
        move((b, t) => b.disk(sin(t * 2 + j * 1.31) > 0.6 ? c.light : c.iron, a, y - 38, 3))
      }
      break
    case 'twilight-ruins':
      for (let i = -1; i <= 1; i++) {
        const u = x + i * 79,
          v = floor(u) - 43
        disk(c.ink, u, v, 38, 63)
        disk(edge, u, v, 34, 56)
        disk(c.dark, u, v, 26, 42)
        for (let j = 0; j < 4; j++) d(c.wood, u - 22, v + 6 * j, 45, 3)
        move((b, t) => halo(b.ctx, u, v + 4, 49 + 5 * sin(t + i), c.red))
      }
      break
    case 'ember':
      for (let j = 0; j < 7; j++) {
        const a = left + 128 + j * 56
        line(c.ink, a, roof(a), a - 13, floor(a) - 10, 13)
        line(c.wood, a - 4, roof(a) + 15, a - 17, floor(a) - 21, 2)
        for (let i = 0; i < 4; i++) {
          const v = roof(a) + 63 + 17 * i
          disk(c.shade, a - 11, v, 12, 6)
          disk(c.red, a - 11, v, 9, 3)
        }
      }
  }
  move((b, t) => {
    for (let j = 0; j < 22; j++) {
      const u = left + 80 + ((j * 73) % (right - left - 120))
      const v = floor(u) - 12 - ((t * 13 + j * 23) % 79)
      b.disk(light + '99', u + sin(t * 2 + j) * 3, v, 1)
      if (wet) b.d(c.steel + '9c', u + sin(t + j) * 4, floor(u) - 11, 12)
    }
  })
}
