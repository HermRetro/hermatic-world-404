import { stamp } from '../scenery/cache.js'
import { bell } from '../hollows/marks.js'
// Positions in these tableaux belong to the passage, even when the camera
// is over another district. Small moving parts share the same local clock.
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { impression, signatures } from './cuts.js'
const { sin, cos, PI, round, abs } = Math

export function seal(b, id, x, y, c, on) {
  const light = on ? c.lamp : c.face
  b.disk(c.ink, x, y, 9)
  b.disk(c.stone, x, y, 8)
  b.disk(c.deep, x, y, 7)
  if (id === 'hush') b.d(light, x - 3, y - 3, 7, 7)
  else if (id === 'choir')
    hull(b, light, [
      [x, y - 5],
      [x + 5, y + 4],
      [x - 5, y + 4],
    ])
  else b.disk(light, x, y, 4)
  if (on) halo(b.ctx, x, y, 19, c.lamp)
}

export function gear(b, c, x, y, r, a, n) {
  const { disk, line } = b
  const size = r * 2 + 7
  stamp(
    b,
    ['gear', c.deep, c.face, c.stone, r].join('/'),
    x - r - 3,
    y - r - 3,
    size,
    size,
    ({ disk }) => {
      disk(c.deep, x, y, r + 3)
      disk(c.face, x, y, r)
      disk(c.stone, x, y, r - 3)
      disk(c.deep, x, y, r - 10)
    },
  )
  for (let i = 0; i < n; i++) {
    const j = a + (2 * PI * i) / n,
      X = cos(j),
      Y = sin(j)
    line(c.stone, x + X * (r - 5) - 4, y + Y * (r - 5) - 4, x + X * (r + 4) - 4, y + Y * (r + 4) - 4, 8)
    if (i % 3 === 0) {
      line(c.stone, x - 4, y - 4, x + X * (r - 6) - 4, y + Y * (r - 6) - 4, 8)
      line(c.face, x, y, x + X * (r - 7), y + Y * (r - 7), 1)
    }
  }
  disk(c.face, x, y, 18)
  disk(c.ink, x, y, 15)
  disk(c.stone, x, y, 10)
  disk(c.glow, x, y, 4)
}

export function mouse(b, c, x, y, dir, t) {
  const { line, disk, d } = b
  line(c.face, x - dir * 4, y - 3, x - dir * 11, y - 1)
  line(c.face, x - dir * 11, y - 1, x - dir * 15, y - 4 + sin(t * 7))
  disk(c.ink, x, y - 4, 6, 4)
  disk(c.face, x, y - 5, 5, 3)
  disk(c.ink, x + dir * 4, y - 8, 3)
  disk(c.glow, x + dir * 4, y - 8, 2)
  disk(c.face, x + dir * 6, y - 5, 3)
  d(c.ink, x + dir * 7, y - 6)
  d(c.lamp, x + dir * 9, y - 5)
}

function mill(b, c, t) {
  const { d, line, disk } = b
  for (let i = 0; i < 4; i++) {
    const x = 106 + i * 137
    d(c.stone, x, -228, 18, 409)
    d(c.deep, x + 6, -228, 9, 409)
    line(c.deep, x, -36, x + 80, -111, 8)
    line(c.face, x, -36, x + 80, -111, 2)
  }
  gear(b, c, 329, 8, 85, t * 0.123, 36)
  gear(b, c, 451, -63, 47, -t * 0.246, 18)
  for (const y of [66, 81]) {
    d(c.stone, 120, y, 218, 4)
    for (let i = 0; i < 7; i++) disk(c.face, 120 + ((i * 31 + t * 14) % 218), y + 1, 2)
  }
  for (let i = 0; i < 8; i++) {
    const x = 178 + 37 * i,
      y = 108 - (i === 3 || i === 4 ? 34 : 0)
    disk(c.deep, x, y - 13, 21, 19)
    disk(c.stone, x, y - 16, 17, 19)
    disk(c.face, x - 7, y - 19, 6, 11)
    d(c.face, x - 7, y - 41, 15, 6)
    d(c.ink, x - 6, y - 36, 12, 3)
    line(c.deep, x, y - 22, x + 9, y - 16, 2)
    line(c.deep, x, y - 13, x + 9, y - 19, 2)
  }
  const x = 253 + 42 * sin(t * 1.25)
  mouse(b, c, x, 109, Math.sign(cos(t * 1.25)) || 1, t)
  for (let i = 0; i < 17; i++) d(c.glow, 286 + 9 * sin(82 * i + t), ((t * 48 + 11 * i) % 85) - 27)
}

function nest(b, c, t, g) {
  const { line, disk, d } = b
  for (let i = 0; i < 17; i++) {
    const x = 796 + 14 * i,
      y = 168 - 80 * abs(cos(i * 0.18))
    line(c.stone, x, 193, x + 44, y, 6)
    line(c.face, x, 193, x + 41, y, 1)
  }
  for (let i = 0; i < 3; i++) {
    const x = 879 + 53 * i,
      y = 87 + 10 * sin(i * 4)
    disk(c.stone, x, y, 26, 38)
    disk(c.face, x, y - 4, 24, 32)
    disk(c.glow, x - 6, y - 13, 14, 19)
    for (let j = 0; j < 11; j++) disk(c.stone, x + sin(j * 42) * 17, y + cos(j * 9) * 21, 1 + (j % 3))
    if (i === 1 && g.finds.has(impression('rookery'))) {
      const a = x + sin(t * 1.1) * 7,
        z = y - 74 + cos(t * 1.9) * 5
      disk(c.stone, x, y, 31, 33)
      limb(b, c.face, [
        [x, y, 26],
        [x + 9, y - 24, 11],
        [a, z, 9],
      ])
      limb(b, c.glow, [
        [x - 5, y - 2, 15],
        [x + 4, y - 22, 6],
        [a - 4, z, 6],
      ])
      for (let k = 0; k < 4; k++) line(c.glow, a, z - 11, a + 14 + k * 4, z - 28 + k * 6, 3)
      disk(c.deep, a, z, 22, 20)
      disk(c.face, a, z, 20, 18)
      hull(b, '#bf765a', [
        [a - 11, z + 2],
        [a - 56, z + 15],
        [a - 7, z + 13],
      ])
      line('#fbb87c', a - 51, z + 14, a - 12, z + 3, 2)
      disk(c.ink, a - 6, z - 2, 12)
      disk(c.lamp, a - 6, z - 2, 10, t % 5 > 4.82 ? 1 : 10)
      disk(c.ink, a - 9, z + 1, 3)
      d(c.lamp, a - 11, z - 1, 2, 2)
    }
  }
  for (let i = 0; i < 52; i++) {
    const x = 798 + i * 5,
      y = 87 + 52 * sin(i * 0.061) + 9 * sin(21 * i)
    line([c.deep, c.stone, c.face][i % 3], x, y, x + 42, y + sin(i) * 18, 4)
  }
}

function bulbs(b, c, t, orchard, cut, left, right) {
  const { line, disk, d } = b
  for (let i = 0; i < 18; i++) {
    const x = 110 + 173 * i
    // Include the outermost swinging lamp and the full radius of its light.
    if (x + 128 < left || x - 176 > right) continue
    const y = cut.bed.surface(cut.start + x) - cut.datum
    const a = orchard ? 1 : -1
    const root = orchard ? y + 25 : y - 294
    const top = Math.floor(root) - (orchard ? 264 : 30)
    stamp(b, cut.id + '/' + i, x - 90, top, 182, 296, (b) => {
      const { disk, d } = b
      if (orchard) {
        for (let k = 0; k < 10; k++) {
          const X = x + 56 * sin(k * 5.13 + i),
            Y = root - 194 + 28 * cos(4 * k)
          disk(c.stone, X, Y, 31, 27)
          disk(c.deep, X, Y + 7, 31, 24)
          for (let j = 0; j < 4; j++) d(c.face, X + 14 * sin(j), Y - 11 + j * 7, 4, 2)
        }
      }
      limb(b, c.deep, [
        [x, root, 29],
        [x - 20, root - 127 * a, 14],
        [x + 27, root - 203 * a, 8],
        [x + 81, root - 258 * a, 2],
      ])
      limb(b, c.stone, [
        [x - 8, root, 8],
        [x - 24, root - 127 * a, 4],
        [x + 27, root - 208 * a, 2],
      ])
    })
    for (let j = 0; j < 4; j++) {
      const u = x - 115 + j * 59,
        v = root - a * ((orchard ? 180 : 127) + 42 * cos(i + j))
      line(c.stone, x - 12, root - 123 * a, u, v, 4)
      const X = u + sin(t + j) * 4,
        Y = v + 38 + 33 * cos(i * 2 + j)
      line(c.face, u, v, X, Y)
      disk(c.stone, X + 7, Y - 17, 10, 4)
      disk(c.deep, X, Y, 13, 19)
      disk(c.face, X, Y, 11, 16)
      disk(c.glow, X, Y + 3, 8, 10)
      d(c.lamp, X - 5, Y - 2, 3, 9)
      if (j === 2 || i % 5 === 0) halo(b.ctx, X, Y, 54, c.glow)
      if (orchard) {
        disk(c.lamp, X, Y + 9, 2)
        for (let k = 0; k < 4; k++) {
          const px = X + 24 * cos(t * 0.7 + k * 7)
          const py = Y - ((t * 11 + k * 15) % 60)
          d(c.lamp, px, py, 2, 2)
        }
      }
      if (!orchard)
        for (let k = 0; k < 3; k++)
          d(c.lamp, X + 13 * sin(k * 9 + t), Y + ((t * 11 + k * 39) % 119), 1, 2)
    }
  }
}

function clock(b, c, t, g, cut, left, right) {
  const { line, disk, d } = b
  for (let i = 0; i < 8; i++) {
    const x = 376 + i * 302
    if (x + 156 < left || x - 156 > right) continue
    line(c.face, x - 60, -302, x + 70, 221, 14)
    line(c.deep, x - 56, -302, x + 74, 221, 10)
    const y = sin(t * 0.42 + PI * i) * 80 - 40
    d(c.stone, x - 6, -324, 13, 346 + y)
    d(c.face, x - 32, y, 65, 14)
    d(c.deep, x - 24, y + 14, 49, 57)
    for (let j = 0; j < 5; j++) d(c.face, x - 24, y + 17 + j * 10, 48, 2)
    gear(b, c, x, -32, 146, t * 0.21 * (i % 2 ? 1 : -1), 42)
    disk(c.lamp, x, -32, 2)
  }
  for (let i = 0; i < 7; i++) {
    const x = 1904 + 48 * sin(t + i * 6.9),
      y = 32 - ((t * 44 + 31 * i) % 223),
      u = 8 * sin(t * 11 + i)
    disk(c.ink, x, y, 3, 4)
    for (const a of [-1, 1])
      hull(b, c.ink, [
        [x, y],
        [x + a * 7, y + u - 4],
        [x + a * 14, y + u],
        [x + a * 6, y + u + 1],
        [x + a * 4, y + 4],
      ])
  }
}

function skeleton(b, c, t, g, cut, left, right) {
  const { disk, d } = b
  if (left > 832 || right < 24) return
  stamp(b, 'whale', 24, -96, 808, 272, bones)
  function bones(b) {
    const { disk, line } = b
    for (let i = 0; i < 39; i++) {
      const x = 803 - i * 15,
        y = -8 - 55 * sin(i / 13)
      disk(c.deep, x, y, 14, 11)
      disk(c.face, x, y, 10, 8)
      line(c.stone, x, y, x + 9, y - 15, 5)
      if (i > 9 && i < 34) {
        const rise = 108 + 58 * sin((i - 10) / 8)
        for (const a of [1, -1])
          limb(b, a === 1 ? c.stone : c.face, [
            [x, y, 5],
            [x + 22 * a, y + 38, 5],
            [x + 29 * a, y + rise - 40, 3],
            [x + 5 * a, y + rise, 1],
          ])
      }
    }
    hull(b, c.face, [
      [284, -45],
      [216, -83],
      [161, -78],
      [76, -12],
      [37, 3],
      [201, -18],
      [242, -9],
    ])
    hull(b, c.stone, [
      [232, -40],
      [191, -59],
      [101, -17],
      [35, 6],
      [184, -10],
    ])
    disk(c.deep, 218, -44, 18, 13)
    limb(b, c.face, [
      [251, -22, 7],
      [178, 10, 4],
      [48, 11, 1],
    ])
  }
  for (let i = 0; i < 7; i++) {
    const x = 217 + 71 * i + 14 * sin(t + i),
      y = 118 + 24 * cos(0.7 * t + 5 * i)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 18; j++) d(c.face, x - 6 + 4 * k + sin(k + t * 3 + 0.2 * j) * 3, y + j)
    disk(c.glow, x, y, 10 + 2 * sin(t * 3), 6)
    disk(c.lamp, x - 3, y - 2, 3, 2)
    halo(b.ctx, x, y, 31, c.glow)
  }
}

function stacks(b, c, t, g) {
  const { d, disk } = b
  for (let i = 0; i < 13; i++) {
    const x = 171 + i * 133
    d(c.deep, x, -172, 115, 386)
    for (let j = 0; j < 10; j++) {
      const y = -148 + j * 34
      d(c.stone, x, y, 115, 4)
      for (let k = 0; k < 11; k++) {
        const h = 12 + round(15 * abs(sin(i * 17 + j * 11 + k)))
        if (h < 15) continue
        const X = x + 3 + 10 * k
        d(k % 3 ? c.stone : c.face, X, y - h, 8, h)
        d(c.deep, X, y - 5, 8, 2)
        if (h === 25) d(c.glow, X + 2, y - h + 4, 3, 3)
      }
    }
  }
  for (const x of [822, 1265]) {
    const y = x === 822 ? -78 : 79
    disk(c.deep, x, y, 55)
    disk(c.face, x, y, 49)
    disk(c.deep, x, y, 45)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4 + (g.finds.has('empty-tide') ? 0.4 : 0)
      b.line(c.stone, x, y, x + 44 * cos(a), y + 44 * sin(a), 2)
    }
    if (x === 822) {
      disk(c.glow, x, y + 12, 5)
      disk(c.glow, x, y - 5, 12, 14)
      d(c.glow, x - 16, y + 4, 33, 6)
    } else {
      const released = g.finds.has('low-bell')
      const wave = Math.max(0, 1 - (g.time - (g.echo?.at ?? -4)) / 1.8)
      if (!released) bell(b, x + (g.reduced ? 0 : wave * 4 * sin(t * 25)), 176, false, t)
      if (!g.finds.has('empty-tide'))
        for (let i = 0; i < 7; i++) {
          const X = x + (54 + wave * 111) * sin(0.7 * t + i),
            Y = y + 38 * sin(i * 1.78 + t)
          disk(c.glow, X, Y, 7, 3)
          disk(c.face, X - 7 * cos(0.7 * t + i), Y, 2, 4)
        }
      if (released) disk(c.lamp, x, y, 5 + sin(t))
    }
  }
}

function organ(b, c, t, g) {
  const { d, disk } = b
  for (let i = 0; i < 25; i++) {
    const x = 131 + 36 * i,
      y = -57 - 90 * cos(i * 0.47) + 21 * sin(i * 4)
    const power = g.time - (g.echo?.at ?? -6) - i * 0.027
    d(c.deep, x - 15, y, 31, 256)
    d(c.stone, x - 12, y, 24, 256)
    d(c.face, x - 8, y, 6, 256)
    d(c.deep, x - 13, y + 26, 26, 12)
    disk(c.face, x, y, 15, 5)
    disk(c.deep, x, y, 12, 4)
    if ((power > 0 && power < 1) || i % 5 === 0) {
      d(c.glow, x - 13, y + 32, 26, 3)
      halo(b.ctx, x, y + 29, 47, c.glow)
      if (!g.reduced) d(c.lamp, x + 7 * sin(i + t), y + 29 - ((t * 19 + i * 41) % 86), 2, 3)
    }
  }
}

function ice(b, c, t, g, cut, left, right) {
  const { line, disk } = b
  for (let i = 0; i < 36; i++) {
    const x = 45 + i * 87,
      y = sin(i * 3.47) * 99
    if (x + 46 < left || x - 40 > right) continue
    hull(b, c.stone, [
      [x - 38, -275],
      [x + 44, -292],
      [x + 37, y + 44],
      [x + 11, y + 75],
      [x - 19, y + 46],
    ])
    hull(b, c.face, [
      [x - 19, -269],
      [x + 4, -264],
      [x + 11, y + 75],
      [x - 19, y + 46],
    ])
  }
  // A traveller from the last thaw still encased in blue ice.
  if (left > 862 || right < 359) return
  b.ctx.save()
  b.ctx.translate(159, -10)
  disk(c.face, 455, 82, 228, 163)
  disk(c.stone, 455, 82, 217, 154)
  halo(b.ctx, 379, 70, 136, c.glow)
  stamp(b, 'ice/traveller', 222, -42, 368, 264, (b) => {
    const { line, disk } = b
    limb(b, c.face, [
      [378, 91, 6],
      [347, 126, 5],
      [273, 108, 4],
      [252, 91, 1],
    ])
    for (const x of [403, 446, 514, 552]) b.d(c.deep, x, 103, 26, 112)
    disk(c.deep, 482, 94, 102, 81)
    disk(c.deep, 414, 50, 66)
    limb(b, c.deep, [
      [375, 54, 32],
      [342, 125, 22],
      [324, 157, 10],
      [303, 144, 7],
    ])
    for (let i = 0; i < 23; i++) {
      const x = 389 + i * 8,
        y = 120 + 7 * cos(i * 8)
      hull(b, c.deep, [
        [x, y],
        [x + 8, y + 62 + 10 * sin(i * 5.3)],
        [x + 18, y],
      ])
      line(c.stone, x, y, x + 6, y + 31)
    }
    for (let i = 0; i < 7; i++) {
      const x = 364 + i * 12,
        y = -6 + 5 * sin(i * 3)
      hull(b, c.deep, [
        [x, y + 18],
        [x + 18, y - 22],
        [x + 16, y + 15],
      ])
    }
    disk(c.stone, 426, 50, 34, 43)
    disk(c.deep, 435, 52, 29, 39)
    limb(b, c.glow, [
      [391, 82, 7],
      [362, 114, 7],
      [302, 121, 5],
      [257, 87, 2],
      [259, 65, 1],
    ])
    disk(c.glow, 374, 56, 3)
  })
  for (let i = 0; i < 7; i++) line(c.glow + '26', 221 + i * 51, 190, 324 + i * 51, -94, 2 + (i % 4))
  for (let i = 0; i < 27; i++) {
    const x = 205 + ((i * 373) % 493),
      y = 55 + 70 * sin(7 * i)
    const v = y + ((t * 37 + i * 31) % 109)
    b.d(c.glow + 'a0', x, v, 1, 2)
  }
  b.ctx.restore()
}

function railway(b, c, t, g) {
  const { line, disk, d } = b
  for (let i = 0; i < 8; i++) {
    const x = 158 + i * 258
    disk(c.ink, x, -26, 119, 118)
    d(c.ink, x - 119, -26, 239, 265)
    d(c.stone, x - 132, -245, 26, 484)
    d(c.face, x - 132, -245, 4, 484)
    d(c.deep, x - 69, 75, 139, 115)
    d(c.stone, x - 64, 71, 129, 14)
  }
  const phase = (t + 8) % 31
  // Brake, wait, then accelerate out of the station.
  const sx = 510 + Math.min(0, phase - 9) ** 3 * 6 + Math.max(0, phase - 16) ** 3 * 6
  for (let i = -3; i < 7; i++) {
    const x = sx + 239 * i
    if (x < -240 || x > 2200) continue
    d(c.deep, x, 33, 232, 87)
    d(c.stone, x + 2, 36, 228, 61)
    d(c.face, x, 38, 232, 4)
    d(c.face, x, 89, 232, 3)
    for (let j = 0; j < 6; j++) {
      const u = x + 9 + j * 36
      d(c.deep, u, 49, 32, 33)
      if (j !== 3) {
        d(c.glow, u + 3, 51, 26, 26)
        d(c.lamp, u + 4, 51, 24, 3)
        d(c.deep, u + 5, 63, 22, 2)
      } else d(c.deep, u, 45, 32, 59)
      disk(c.ink, u + 2, 118, 9)
      disk(c.stone, u + 2, 118, 5)
    }
  }
  d(c.face, 0, 128, 2120, 3)
  d(c.ink, 342, -38, 217, 61)
  d(c.face, 342, -38, 217, 3)
  d(c.stone, 341, 19, 219, 4)
  line(c.stone, 361, -15, 516, -15, 2)
  line(c.stone, 516, -15, 542, 8, 2)
  for (const [i, id] of signatures.entries())
    seal(b, id, 380 + i * 58, -15, c, g.finds.has('seal-' + id))
  disk(g.finds.has('zero') ? c.lamp : c.stone, 542, 8, 5)
}

export function paper(b, c, x, y, s, t) {
  const wing = s * (0.58 + 0.41 * cos(t * 3))
  hull(b, c.face, [
    [x - s, y],
    [x, y + s * 0.29],
    [x + s, y - s * 0.47],
    [x, y - s * 0.21],
  ])
  hull(b, c.glow, [
    [x, y],
    [x - s * 0.68, y - wing],
    [x + s * 0.39, y],
  ])
  hull(b, c.lamp, [
    [x, y],
    [x + s * 0.34, y - wing],
    [x + s * 0.45, y - s * 0.22],
  ])
}
function pages(b, c, t) {
  for (let i = 0; i < 23; i++) {
    const x = i * 99,
      y = sin(i * 8) * 85
    const level = y - (x > 230 && x < 650 ? 162 : 44)
    b.d(c.stone, x - 35, level - 55, 84, 99)
    b.d(c.face, x - 35, level - 55, 84, 3)
    hull(b, c.face, [
      [x + 35, level + 44],
      [x + 48, level + 31],
      [x + 35, level + 31],
    ])
    b.line(c.face, x - 23, level - 40, x - 23, level + 33)
    for (let j = 0; j < 6; j++) b.d(c.deep, x - 19, level + 10 * j - 35, 33 + 23 * sin(j * i), 2)
    const u = (x + t * 23) % 2210
    paper(b, c, u, y - 123 + 21 * sin(t + i), 14 + 9 * (i % 3), t + i)
    for (let j = 0; j < 5; j++)
      b.d(c.glow, u - 20 - 8 * j, y - 123 + 21 * sin(t + i - j * 0.2), 3 - j * 0.5)
  }
}
function loom(b, c, t, g, cut, left, right) {
  for (let j = 0; j < 12; j++) {
    const x = 131 + j * 234
    if (x + 222 < left || x - 44 > right) continue
    b.d(c.deep, x, -330, 68, 1093)
    gear(b, c, x + 31, 95 + j * 12, 64, t * 0.27, 18)
    for (let i = 0; i < 12; i++) {
      const y = j * 28 - 32 + i * 7
      b.line(i % 2 ? c.stone : c.face, x + 2, y, x + 218, y + 42 * sin(t * 0.88 + i * 0.07), 2)
      b.d(c.glow, x + ((t * 77 + i * 41) % 216), y, 3, 1)
    }
  }
}
// At first the station is the only place with an awake resident.
// A single peal wakes successive blocks, including on the return trip.
function lostStreet(b, c, t, g) {
  const wake = g.finds.has('homecoming')
    ? g.reduced
      ? Infinity
      : g.time - (g.foundAt.homecoming ?? -12)
    : -1
  const { d, disk } = b
  for (let j = 0; j < 12; j++) {
    const x = 72 + j * 115,
      y = -94 - 72 * sin(j * 4)
    d(c.deep, x - 50, y, 101, 368)
    hull(b, c.stone, [
      [x - 57, y],
      [x + 7, y - 53],
      [x + 57, y + 1],
    ])
    b.line(c.face, x - 57, y, x + 7, y - 53, 3)
    d(c.stone, x + 24, y - 48, 12, 38)
    for (let i = 0; i < 4; i++)
      disk(c.face + '44', x + 30 + 5 * sin(i + t), y - 48 - ((i * 14 + 8 * t) % 56), 3 + i)
    for (let k = 0; k < 4; k++)
      for (let i = -1; i <= 1; i++) {
        const u = x + i * 30,
          v = y + 22 + 51 * k
        d(c.stone, u - 11, v - 2, 23, 36)
        const lit = wake > abs(u - 706) / 211 + 0.075 * k
        if (!lit && sin(k + 8 * j + i) < 0.68) {
          d(c.ink, u - 9, v, 19, 31)
          continue
        }
        d(c.glow, u - 9, v, 19, 31)
        if (lit && i === 1) halo(b.ctx, u, v + 15, 37, c.glow)
        if (lit && i === 0) {
          const X = u + 5 * sin(0.45 * t + j)
          disk(c.deep, X, v + 12, 5)
          disk(c.deep, X, v + 24, 6, 8)
        }
        d(c.deep, u, v, 2, 31)
        d(c.deep, u - 9, v + 17, 20, 2)
      }
  }
  const x = 706,
    y = -166
  const { line } = b
  d(c.deep, x - 56, y - 91, 113, 92)
  d(c.stone, x - 42, y - 83, 85, 83)
  disk(c.deep, x, y - 65, 31)
  d(c.deep, x - 31, y - 69, 63, 67)
  hull(b, c.stone, [
    [x - 70, y - 90],
    [x, y - 142],
    [x + 70, y - 90],
  ])
  line(c.face, x - 70, y - 90, x, y - 142, 4)
  line(c.face, x, y - 142, x + 70, y - 90, 4)
  for (const dir of [-1, 1]) {
    d(c.ink, x + dir * 50 - 5, y - 90, 11, 94)
    d(c.face, x + dir * 50 - 4, y - 90, 4, 93)
    d(c.face, x + dir * 50 - 9, y - 90, 19, 4)
    d(c.face, x + dir * 50 - 9, y - 11, 19, 3)
  }
  const bell = x + (wake > 0 && wake < 5 ? sin(8 * wake) * (5 - wake) * 2 : 0)
  disk(c.face, bell, y - 61, 15, 19)
  d(c.glow, bell - 14, y - 63, 6, 17)
  d(c.glow, bell - 19, y - 50, 39, 6)
  disk(c.lamp, bell, y - 40, 4)
  if (wake > 0) {
    halo(b.ctx, x, y - 60, 77, c.glow)
    for (let i = 0; i < 35; i++) {
      const px = 74 + i * 37 + 21 * sin(i + t)
      const py = 70 - ((t * 13 + i * 53) % 302)
      disk(c.glow, px, py, 3, 4)
      d(c.lamp, px - 1, py - 2, 3, 5)
      d(c.stone, px - 2, py + 3, 5, 2)
      if (i % 3 === 1) halo(b.ctx, px, py, 22, c.glow)
    }
  }
}
const tableaux = {
  flour: mill,
  rookery: nest,
  nursery: (b, c, t, g, cut, l, r) => bulbs(b, c, t, false, cut, l, r),
  lung: clock,
  whale: skeleton,
  tide: stacks,
  choir: organ,
  ice,
  hush: railway,
  margin: pages,
  weft: loom,
  orchard: (b, c, t, g, cut, l, r) => bulbs(b, c, t, true, cut, l, r),
  zero: lostStreet,
}
export function vault(b, c, t, g, cut, left, right) {
  tableaux[cut.id](b, c, t, g, cut, left, right)
}
