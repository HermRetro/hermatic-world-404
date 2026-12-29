import { landmarks } from './landmarks.js'
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { head, neck } from '../../lands/marsh/parts/stiltlook.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'
import { halo } from '../scenery/light.js'
import { wheel } from '../life/craft.js'
import { hand } from '../scenery/hand.js'
import { nib, platformAt } from './motion.js'

const { sin, cos, round, abs, PI } = Math
const trees = new WeakMap()

function crown(c) {
  const cut = woodcut(1370, 880, 2511, -155, 685)
  const b = cut.b
  const { disk, d, rnd, line } = b
  const bark = blend(c.dark, c.pine, 0.3)
  const sun = blend(c.wood, c.iron, 0.54)
  const leaves = blend(c.pine, bark, 0.46)
  const trunk = (...path) => {
    limb(b, c.ink, path, 2)
    limb(b, bark, path)
    const cut = path.map(([x, y, r]) => [x - r * 0.5, y, r * 0.35])
    limb(b, sun, cut)
    limb(
      b,
      bark,
      cut.map(([x, y, r]) => [x + 3, y, r * 0.65]),
    )
  }
  for (let i = 0; i < 36; i++) {
    const x = 475 + rnd() * 855,
      y = -568 + rnd() * 158
    const h = 15 + rnd() * 37
    disk(i % 2 ? leaves : bark, x, y, h * 1.5, h)
    if (i % 4 === 0) for (let l = 0; l < 6; l++) d(leaves, x + l * 4, y, 2, rnd() * 101)
  }
  trunk([797, 156, 98], [730, 7, 78], [734, -165, 70], [831, -319, 58], [837, -472, 44], [791, -560, 27])
  trunk([1128, 70, 76], [1173, -76, 54], [1125, -242, 42], [1168, -437, 35], [1083, -544, 20])
  trunk([749, -26, 49], [695, -92, 31], [590, -127, 6])
  trunk([758, -110, 43], [850, -181, 25], [952, -199, 4])
  trunk([823, -370, 38], [709, -427, 24], [606, -455, 7])
  trunk([1144, -118, 39], [987, -176, 23], [941, -200, 7])
  trunk([1155, -366, 33], [1089, -388, 17], [1057, -410, 5])
  trunk([1172, -418, 29], [1268, -464, 17], [1315, -475, 4])
  trunk([1138, -469, 25], [1018, -500, 13], [970, -515, 7])
  // The inside face is almost black. Knots, windows and inhabited
  // cavities read behind the rim even where two routes cross a trunk.
  for (const [x, y, r] of [
    [766, -195, 35],
    [822, -365, 31],
    [1141, -307, 24],
    [729, 10, 49],
  ]) {
    disk(sun, x, y, r + 4, r * 1.65)
    disk(c.ink, x, y, r, r * 1.55)
    disk(c.dark, x + 5, y + 4, r - 6, r * 1.35)
    for (const sign of [-1, 1]) d(c.grain, x + sign * 7 - 3, y - 5, 5, 10)
  }
  for (let i = 0; i < 9; i++) {
    const x = 614 + i * 30,
      y = -444 + sin(i) * 12
    d(bark, x, -475, 2, 31 + y + 444)
    for (let j = 0; j < 6; j++)
      disk(j % 2 ? c.wood : c.shade, x, y + j * 5, round(14 * sin((PI * (j + 1)) / 7)), 4)
    disk(c.ink, x, y + 14, 4)
    d(c.rope, x - 8, y + 1, 4, 2)
  }
  for (const [x, y] of [
    [1183, -545],
    [769, -556],
    [606, -463],
    [930, -205],
    [576, -126],
    [1282, -485],
    [1059, -423],
  ]) {
    for (let i = 0; i < 12; i++) {
      const a = x + rnd() * 100 - 48,
        v = y - rnd() * 39
      disk(bark, a, v + 5, 22, 19)
      disk(leaves, a, v, 21, 17)
      disk(c.pine, a - 5, v - 10, 12, 6)
      if (i % 3 === 0) for (let j = 0; j < 6; j++) d(leaves, a + 4 * j, v + 7, 2, rnd() * 50)
    }
  }
  for (const x of [1027, 1072, 1108]) {
    const y = -539 - (x % 7)
    disk(c.dark, x, y, 21, 28)
    disk(c.steel, x, y, 18, 26)
    disk(c.ice, x - 5, y - 7, 11, 17)
    for (let i = 0; i < 9; i++) disk(c.iron, x + sin(i * 21) * 12, y + sin(i * 33) * 14, 2)
  }
  for (let i = 0; i < 96; i++) {
    const x = 975 + rnd() * 198,
      h = -515 - 0.0019 * (x - 1085) ** 2 + rnd() * 20
    line(i % 2 ? c.shade : c.wood, x - 18, h + 6, x + 22, h - 5, 3)
  }
  return cut.finish()
}

function district(b, c, g, site, t) {
  const { d, line, disk } = b
  switch (site.id) {
    case 'canopy': {
      if (!trees.has(c)) trees.set(c, crown(c))
      b.ctx.drawImage(trees.get(c), 155, -685)
      for (let i = 0; i < 23; i++) {
        const x = 780 + sin(17 * i + t * 0.77) * 169,
          y = -451 + cos(i * 9 + t) * 38
        d(c.light, x, y, 3)
        d(c.ice, x + 1, y - 2, 1, 1 + round(abs(sin(t * 28 + i))))
      }
      for (const [x, y] of [
        [729, 10],
        [766, -195],
        [822, -365],
        [1141, -307],
      ])
        halo(b.ctx, x, y, round(31 + 4 * sin(t + x)), c.light)
      if (g.finds.has(site.journey.keys[0])) {
        for (const path of [
          [
            [788, -235, 23],
            [633, -248, 15],
            [576, -277, 10],
            [497, -317, 7],
            [418, -331, 3],
          ],
          [
            [633, -251, 11],
            [482, -293, 9],
            [391, -344, 7],
            [329, -379, 3],
          ],
          [
            [571, -279, 9],
            [521, -364, 8],
            [495, -427, 3],
          ],
        ]) {
          limb(b, c.ink, path, 2)
          limb(b, c.shade, path)
          limb(
            b,
            c.wood,
            path.map(([x, y, r]) => [x, y - r * 0.49, r * 0.22]),
          )
        }
        const a = t * 0.43
        const x = 1105 + 49 * sin(a),
          y = -598 + 13 * cos(a * 2)
        // A single flight feather snagged in the crown.
        line(c.ink, 1061, -525, x, y, 2)
        for (let i = 0; i < 39; i++) {
          const u = i / 39
          const h = round(sin(u * PI) * 11)
          if (i === 7 || i === 17) continue
          const v = x + (1061 - x) * u,
            z = y + (-525 - y) * u
          line(c.steel, v, z, v - h, z - h * 0.7, 2)
          line(c.ice, v + 1, z, v + 1 + h, z + 1, 2)
        }
      }
      break
    }
    case 'silent': {
      for (const [x, y, r, rows] of [
        [237, -431, 83, 7],
        [592, -350, 122, 6],
        [984, -275, 94, 5],
        [1213, -210, 63, 3],
        [1477, -374, 78, 6],
        [3464, -263, 87, 3],
      ]) {
        const end = site.floor.surface(site.journey.left + x) - site.journey.base + 48
        d(c.ink, x - r - 4, y, 2 * r + 8, end - y)
        d(c.dark, x - r, y, 2 * r, end - y)
        d(c.iron, x - r, y, 12, end - y)
        for (let j = 0; j < rows; j++) {
          const v = y + j * 57 + 29
          for (let i = 0; i < 3; i++) {
            const a = x + (i - 1) * round(r * 0.55)
            const lit = (x + i + j * 11) % 5 === 0
            d(c.ink, a - 16, v - 11, 32, 34)
            d(lit ? c.grain : c.iron, a - 12, v - 9, 24, 27)
            if (lit) {
              const shade = 6 + sin(t * 0.57 + x + j) * 3
              d(c.shade, a - 12, v - 9, 24, shade)
              halo(b.ctx, a, v + 5, 33, c.grain)
              // Silhouettes pass through the lit apartments.
              if (j % 2 === 0) {
                const dx = a + round(sin(t * 0.6 + j) * 8)
                disk(c.dark, dx, v + 5, 4)
                d(c.dark, dx - 4, v + 9, 9, 10)
              }
            }
            d(c.ink, a - 1, v - 12, 2, 34)
            d(c.ink, a - 14, v, 29, 2)
          }
        }
      }
      for (const x of [181, 571, 1484, 3503]) {
        const y = x === 181 ? -437 : x === 571 ? -352 : x === 1484 ? -381 : -272
        line(c.ink, x, y, x, y - 60, 2)
        for (let i = 0; i < 3; i++)
          line(c.ink, x - 14 + i * 3, y - 55 + 8 * i, x + 13 - i * 3, y - 60 + 8 * i)
        d(sin(t * 2 + x) > 0 ? c.red : c.shade, x, y - 62, 3, 3)
      }
      break
    }
    case 'marsh': {
      // Shuttered boat house, one net left drying in the eaves.
      hull(b, c.ink, [
        [1026, -221],
        [1160, -305],
        [1327, -221],
      ])
      hull(b, c.shade, [
        [1051, -229],
        [1160, -301],
        [1303, -229],
      ])
      d(c.ink, 1081, -221, 193, 48)
      for (let i = 0; i < 22; i++) if (i < 9 || i > 13) d(c.shade, 1082 + i * 9, -220, 7, 47)
      d(c.grain, 1098, -203, 30, 18)
      d(c.dark, 1110, -203, 3, 18)
      for (let i = 0; i < 11; i++) {
        const x = 767 + i * 9
        line(c.wood, x, -84, x + 31, -9 + sin(t) * 3)
        line(c.shade, x + 27, -84, x, -9 + sin(t) * 3)
      }
      break
    }
    case 'rail': {
      const lit = g.finds.has(site.journey.points.key)
      for (const x of [1172, 1486]) {
        const y = x === 1172 ? -106 : -168
        d(c.ink, x - 7, y, 14, 199)
        d(c.iron, x - 4, y, 7, 199)
        wheel(b, c, x, y, 19, lit ? 1.1 : 0)
        d(c.ink, x - 3, y - 61, 5, 50)
        disk(c.ink, x, y - 64, 10)
        disk(lit ? c.sage : c.red, x, y - 64, 6)
        if (lit) halo(b.ctx, x, y - 64, 22, c.sage)
      }
      break
    }
    case 'amber': {
      const x = 1132,
        y = -358
      hull(b, c.dark, [
        [x - 95, 53],
        [x - 55, y],
        [x + 55, y],
        [x + 95, 53],
      ])
      hull(b, c.shade, [
        [x - 55, y],
        [x, y - 88],
        [x + 55, y],
      ])
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + t * 0.2
        const tip = (r, l) => [x + cos(a) * r - sin(a) * l, y + sin(a) * r + cos(a) * l]
        hull(b, c.wood, [tip(7, 0), tip(157, 0), tip(157, 33), tip(36, 17)])
        hull(b, c.rope, [tip(38, 4), tip(150, 4), tip(150, 30), tip(38, 15)])
        for (let k = 50; k < 150; k += 15) line(c.wood, ...tip(k, 0), ...tip(k, 10 + k * 0.12), 2)
      }
      wheel(b, c, x, y, 17, t * 0.2)
      break
    }
    case 'thumbnail': {
      // At the focus, the town behind the frame takes the scale of the
      // traveller. Outside the glass the same hill fits under one thumb.
      const phase = platformAt(g, site.journey.rides[0]).time
      const zoom = g.finds.has(site.journey.keys[0]) ? 1 : 0.27 + 0.73 * phase * phase * (3 - 2 * phase)
      for (const [x, y, w, h] of [
        [450, -416, 926, 17],
        [450, -416, 15, 504],
        [1360, -416, 16, 452],
        [450, 18, 925, 13],
      ]) {
        d(c.ink, x, y, w, h)
        d(c.wood, x + 2, y + 2, w - 4, h - 4)
        d(c.rope, x + 3, y + 2, w - 6, 2)
      }
      for (let i = 0; i < 13; i++) {
        const x = 1063 + (i - 6) * 36 * zoom
        const h = (30 + ((i * 71) % 43)) * zoom
        const y = -270 - h
        d(i % 2 ? c.iron : c.shade, x - 15 * zoom, y, 31 * zoom, h)
        hull(b, c.red, [
          [x - 19 * zoom, y],
          [x, y - 22 * zoom],
          [x + 19 * zoom, y],
        ])
        d(c.light, x - 6 * zoom, y + 9 * zoom, 8 * zoom, 11 * zoom)
      }
      break
    }
    case 'unfinished': {
      const f = nib(t)
      const rise = sin((PI * Math.max(0, (t % 9) - 4.4)) / 4.6)
      const x = 481 + 348 * (f === 1 ? (9 - (t % 9)) / 4.6 : f),
        y = -28 - 90 * rise
      if (!g.finds.has('ink-bridge')) d(c.steel, 481, -28, x - 481)
      hand(b.ctx, round(x), round(y), round(4 * rise))
      halo(b.ctx, x, y, 22, c.light)
      break
    }
    case 'blank': {
      // Each foothold puts another layer of hatching into the paper.
      const [grass, ears, ink, rabbit] = site.journey.keys.map((k) => g.finds.has(k))
      const paper = blend(c.steel, c.ice, 0.37)
      for (let i = 0; i < 16; i++) {
        const x = 52 + i * 79,
          y = -55 - round(53 * sin(i))
        line(c.steel + '48', x, y, x + 52, y - 69)
        if (grass) for (let j = 0; j < 6; j++) line(c.steel + '83', x + j * 5, y, x + j * 5 + 16, y - 22)
      }
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.43 + i * 0.47) % 1
        const x = 248 + 16 * sin(i * 21 + f),
          y = 29 - f * 71
        d(c.ice, x, y, 2, 2)
      }
      const x = 685 + round(66 * sin(t * 0.5))
      const y = -253 - (rabbit ? round(21 * abs(sin(t * 3))) : 0)
      for (const side of [-1, 1]) {
        const a = x + side * 41
        const h = y - 104
        if (ears) {
          const v = a + side * 18 + sin(t) * 7
          line(paper, a, h, v, h - 72, 18)
          line(c.iron, a + 3, h, v + 3, h - 69, 11)
        }
        if (ink) disk(c.ice, a - 7, y - 73, 5, 9)
      }
      if (rabbit) {
        disk(c.iron, x, y - 52, 82, 58)
        disk(paper, x - 4, y - 57, 73, 55)
        for (const side of [-1, 1]) {
          disk(c.ink, x + side * 34, y - 65, 5, 8)
          disk(c.cloth, x + side * 32, y - 68, 2)
          for (let i = 0; i < 3; i++)
            line(c.steel, x + side * 21, y - 41 + i * 4, x + side * 102, y - 63 + i * 21)
        }
        disk(c.shade, x, y - 46, 7, 5)
        line(c.shade, x, y - 42, x, y - 31, 2)
      } else {
        for (let i = 0; i < 58; i++) {
          const a = i * 0.11
          d(c.ice + '88', x + cos(a) * 82, y - 52 + sin(a) * 58, 3, 2)
        }
      }
      break
    }
    case 'frames': {
      const old = g.finds.has(site.journey.keys[1])
      for (let i = 0; i < 4; i++) {
        const x = 424 + 113 * i,
          y = (old ? -106 : 5) - i * 4
        const col = old ? c.iron : c.dark
        d(c.ink, x, y, 104, 56)
        d(col, x + 3, y + 3, 98, 50)
        for (let k = 0; k < 4; k++) d(old ? c.grain : c.iron, x + 8 + k * 23, y + 9, 17, 19)
        for (const dx of [17, 83]) wheel(b, c, x + dx, y + 53, 8)
        d(c.ink, x - 4, y + 61, 114, 4)
        if (i % 2) d(c.iron, x + 11, y + 65, 8, 171)
      }
      // A registration mark peels away from the damaged negative.
      for (let i = 0; i < 10; i++)
        d(c.ice + '65', 430 + ((i * 233) % 440), -122 + ((i * 13 + t * 10) % 119), 20 + i * 3)
      break
    }
    case 'glass': {
      const y = -232
      disk(c.cloth, 556, y, 32)
      halo(b.ctx, 556, y, 83, c.light)
      const lit = g.finds.has(site.journey.keys[0])
      for (let i = 0; i < 4; i++) {
        const u = 551 + sin(t * 0.3) * 7 + i * 2
        line(c.cloth + '66', u, y, u, -12)
        if (lit) line([c.ice, c.red, c.rope, c.sage][i] + '99', u, -12, 934, -159 + i * 4)
      }
      if (g.finds.has(site.journey.keys[1])) {
        disk(c.ice, 1204, -339, 29)
        halo(b.ctx, 1204, -339, 77, c.ice)
        line(c.ice + 'a6', 934, -146, 1204, -339)
      }
      break
    }
    case 'drowned': {
      // The bell that no longer rings remains hung in the high belfry.
      for (const x of [352, 466]) d(c.dark, x, -361, 7, 106)
      hull(b, c.ink, [
        [323, -359],
        [411, -437],
        [498, -359],
      ])
      hull(b, c.shade, [
        [340, -363],
        [411, -429],
        [482, -363],
      ])
      d(c.wood, 403, -360, 12, 34)
      const x = 408 + sin(t) * 4
      disk(c.grain, x, -318, 25, 21)
      hull(b, c.wood, [
        [x - 25, -318],
        [x + 25, -318],
        [x + 37, -283],
        [x - 37, -283],
      ])
      disk(c.grain, x, -283, 39, 6)
      disk(c.ink, x, -282, 32, 4)
      disk(c.rope, x, -280, 7)
      break
    }
  }
}

function spring(b, c, site, t) {
  const { disk, d } = b
  // The stream disappears inside this root. Seen from the tunnel,
  // its mouth lines up with the last hop out of the water.
  const x = 141,
    y = round(site.floor.surface(site.left + x))
  const root = [
    [x - 48, y + 44, 28],
    [x - 21, y - 52, 38],
    [x + 42, y - 110, 25],
    [x + 76, y - 88, 18],
  ]
  limb(b, c.ink, root, 4)
  limb(b, c.shade, root)
  limb(
    b,
    c.wood,
    root.map(([u, v, r]) => [u - r * 0.6, v, r * 0.18]),
  )
  disk(c.ink, x - 8, y - 22, 19, 34)
  disk(c.pine, x - 10, y - 33, 11, 14)
  for (let i = 0; i < 12; i++) {
    const a = 46 + i * 6
    disk(c.pine, a, y - 73 + sin(i * 7) * 16, 17, 9)
    d(c.sage, a, y - 74 + sin(i * 7) * 16, 6)
  }
  for (let i = 0; i < 5; i++) {
    const a = x - 8 + sin(t + i * 22) * 20,
      v = y - 33 + cos(i + t) * 16
    disk(c.light, a, v, 1)
    halo(b.ctx, a, v, 8, c.light)
  }
}

export function places(b, c, g, s, t, ox, W) {
  const j = s.journey
  if (s.id === 'whispering-pines' && ox < s.left + 265) {
    b.ctx.save()
    b.ctx.translate(s.left, 0)
    spring(b, c, s, t)
    b.ctx.restore()
  }
  if (j && ox + W >= j.left - 28) {
    b.ctx.save()
    b.ctx.translate(j.left, j.base)
    district(b, c, g, s, t)
    landmarks(b, c, g, s, t, ox - j.left, W)
    b.ctx.restore()
  }
  if (s.id === 'moonlit-heights' && ox < s.left + 1830 && ox + W > s.left + 784) {
    const x = s.left + 986 + sin(t * 0.36) * 48,
      y = -314 + sin(t * 0.57) * 18
    b.ctx.save()
    b.ctx.globalAlpha = 0.79
    neck(b, { x: s.left + 1146, y: 308 }, { x, y }, -1)
    head(b, x, y, -1, { lid: t % 5.6 > 5.38 ? 'shut' : 'calm', look: [0.3, 0.61] })
    b.ctx.restore()
  }
}
