import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { bookcase, note, wheel } from './craft.js'

const { sin, cos, round, abs, PI } = Math
// A different section through each building. These are the things behind
// the play surface, seen through the open trusses of the loft.
export function section(b, c, p, h) {
  const { d, line, disk, rnd } = b
  const { plan } = p
  const tile = (x, y, w, z, color) => {
    d(c.ink, x - 3, y - 3, w + 6, z + 6)
    d(color, x, y, w, z)
  }
  if (plan === 'archive') {
    tile(-278, -h + 40, 551, h - 64, c.wood)
    tile(-267, -h + 46, 531, h - 81, c.grain)
    for (let i = 0; i < 137; i++) {
      const x = -248 + rnd() * 479,
        y = -h + 68 + rnd() * (h - 125)
      if (sin(x * 0.035 + y * 0.022) + cos(y * 0.05 - x * 0.004) > 0.1)
        hull(b, c.shade, [
          [x - 14, y],
          [x, y - 19],
          [x + 10, y],
        ])
    }
    for (let i = 0; i < 123; i++) d(c.cloth, -233 + i * 4, -126 - 33 * cos(i * 0.1), 2, 2)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        r = i % 2 ? 24 : 50
      hull(b, i % 2 ? c.pine : c.red, [
        [158, -212],
        [158 + r * cos(a), -212 + r * sin(a)],
        [158 + 14 * cos(a + 0.6), -212 + 14 * sin(a + 0.6)],
      ])
    }
  } else if (plan === 'stacks') {
    for (let i = 0; i < 9; i++) {
      const x = -380 + i * 87
      bookcase(b, c, x, 0, 81, h - 34 - round(51 * cos(i)))
    }
  } else if (plan === 'organ') {
    for (let i = -13; i <= 13; i++) {
      const y = -h + 39 + abs(i) * 15
      const x = i * 24
      tile(x - 10, y, 20, -y, c.iron)
      d(c.steel, x - 7, y, 3, -y)
      for (const u of [y + 5, y + 42, -38]) d(c.grain, x - 11, u, 22, 4)
      d(c.ink, x - 7, y + 31, 14, 10)
    }
  } else if (plan === 'bazaar' || plan === 'mycelium') {
    for (let i = -3; i <= 3; i++) {
      const x = i * 99,
        y = -81 - rnd() * (h - 170)
      for (let v = 0; v < -y; v++) d(c.wood, x + sin(v * 0.02 + i) * 21 - 11, -v, 22)
      disk(c.ink, x, y, 90, 40)
      disk(plan === 'bazaar' ? c.red : c.pine, x, y, 87, 36)
      disk(c.shade, x, y + 9, 84, 21)
      for (let j = -3; j <= 3; j++) line(c.grain, x + j * 21, y + 10, x + j * 10, y + 28, 2)
      disk(c.grain, x - 32, y - 17, 10, 6)
    }
  } else if (plan === 'negative' || plan === 'rubber') {
    for (let i = -16; i < 17; i++) d(c.iron, i * 24, -h, 1, h)
    for (let i = 0; i < h; i += 24) d(c.iron, -390, -i, 780)
    if (plan === 'negative') {
      for (let y = -111; y > -h; y -= 158) {
        d(c.ink, -390, y - 95, 781, 105)
        for (let i = -32; i < 33; i++) for (const v of [y - 90, y - 2]) d(c.cloth, i * 12, v, 6, 6)
        for (let i = -3; i < 4; i++) {
          tile(i * 110 - 50, y - 79, 102, 73, c.iron)
          disk(c.grain, i * 110, y - 48 + 22 * sin(i), 18)
          disk(c.iron, i * 110 - 9 + i * 4, y - 54, 17)
        }
      }
    } else {
      for (let x = -329; x < 345; x += 43) line(c.ice, x, -81, x + 55, -237 + 78 * cos(x), 1)
      for (let i = 0; i < 280; i++) {
        const a = (i * PI) / 140
        d(c.ice, -156 + 109 * cos(a), -174 + 109 * sin(a))
      }
    }
  } else if (plan === 'loft' || plan === 'gantry') {
    for (let k = 0; k < 5; k++) {
      const x = -274 + 135 * k
      tile(x - 19, -h, 38, h, c.iron)
      for (let y = 0; y > -h; y -= 73) tile(x - 23, y - 18, 46, 9, c.steel)
    }
    if (plan === 'gantry') {
      for (let i = 0; i < 4; i++) line(c.shade, -358, -42 - 8 * i, 357, -292 - 8 * i, 6)
      for (let i = -2; i <= 2; i++) tile(131 * i - 57, -145, 114, 92, c.dark)
    }
  } else if (plan === 'garden') {
    for (let i = -7; i <= 7; i++)
      for (let j = 1; j < h / 58; j++) {
        const x = 53 * i,
          y = -59 * j + 29 * (i % 2)
        const cell = (r) =>
          Array.from({ length: 6 }, (_, q) => [x + cos((PI * q) / 3) * r, y + sin((PI * q) / 3) * r])
        hull(b, c.grain, cell(32))
        hull(b, rnd() > 0.7 ? c.wood : c.shade, cell(29))
      }
  } else if (plan === 'sorting') {
    for (let i = -4; i <= 4; i++)
      for (let j = 1; j < h / 49; j++) {
        const x = i * 76 - 32,
          y = -j * 49
        tile(x, y, 67, 42, c.shade)
        d(c.wood, x, y + 27, 67, 14)
        d(c.grain, x + 21, y + 26, 26, 6)
        if (rnd() > 0.46) note(b, c, x + 31, y + 23)
      }
  }
}
// After the player works the counter the machinery stays in motion.
export function industry(b, c, p, t, open) {
  const { d, line, disk, ctx } = b
  const { plan } = p
  const cycle = t * (open ? 1 : 0.12)
  ctx.save()
  ctx.globalAlpha = 0.73
  if (plan === 'loft') {
    for (const [x, y, r, s] of [
      [-163, -165, 89, 1],
      [-278, -251, 59, -1.52],
      [-78, -289, 60, -1.49],
    ]) {
      wheel(b, c, x, y, r, s * cycle * 0.36)
      for (let i = 0; i < 20; i++) {
        const a = (i * PI) / 10 + s * cycle * 0.36
        d(c.grain, x + r * cos(a) - 4, y + r * sin(a) - 4, 9, 9)
      }
    }
    const x = -163 + 100 * sin(cycle) * 0.65
    line(c.grain, -163, -165, x, -55, 4)
    disk(c.rope, x, -55, 16)
  } else if (plan === 'sorting' || plan === 'gantry') {
    const y = plan === 'gantry' ? -194 : -241
    line(c.ink, -390, y, 390, y, 6)
    for (let i = 0; i < 6; i++) {
      const x = -389 + ((cycle * 47 + 130 * i) % 780)
      d(c.grain, x, y, 1, 15)
      if (plan === 'sorting') note(b, c, x, y + 19)
      else {
        disk(c.ink, x, y + 18, 8)
        disk(open ? c.sage : c.red, x, y + 18, 5)
      }
    }
  } else if (plan === 'stacks' || plan === 'rubber' || plan === 'negative' || plan === 'archive') {
    for (let i = 0; i < 9; i++) {
      const x = 272 * sin(t * 0.24 + i * 1.42),
        y = -174 + 113 * cos(t * 0.56 + i)
      if (plan === 'rubber') {
        line(c.ice, x, y, x + 13, y - 17)
        line(c.ice, x + 13, y - 17, x + 18, y - 6)
      } else if (plan === 'negative') {
        disk(c.ice, x, y, 6)
        d(c.ink, x - 2, y - 3, 4, 3)
      } else if (plan === 'archive') disk(c.light, x, y, 2)
      else {
        const q = 10 * cos(t * 4 + i)
        for (const side of [-1, 1])
          hull(b, c.rope, [
            [x, y],
            [x + side * 10, y - q],
            [x + side * 10, y - q + 7],
            [x, y + 6],
          ])
      }
    }
  } else if (plan === 'garden' || plan === 'mycelium' || plan === 'terrarium') {
    for (let i = -6; i <= 6; i++) {
      const x = i * 51,
        y = -44 - ((i * i * 13) % 132)
      const u = x + 17 * cos(t * 1.3 + i),
        v = y + 21 * sin(t * 2 + i * 13)
      if (plan === 'garden') {
        disk(c.rope, u, v, 5, 3)
        d(c.ink, u - 1, v - 3, 2, 6)
        disk(c.ice, u + 2, v - 4, 3, abs(sin(t * 14)) * 4)
      } else {
        disk(open ? c.light : c.ice, u, v, 2)
        halo(ctx, u, v, 19, c.sage)
      }
    }
  } else if (plan === 'organ') {
    if (open)
      for (let i = -11; i <= 11; i++) {
        const a = sin(4 * t + i)
        if (a > 0) disk(c.ice, i * 24, -67 - 145 * a, 3)
      }
  }
  ctx.restore()
}
