import { ink, plum, violet, rose, peach, cream } from '../../../brush.js'
import { cable, crate, forest, glow, near, pane, path, pennant, shape, smoke, wheel } from './marks.js'

const patina = '#437179',
  copper = '#a6524f',
  brass = '#da8957'

function back(b, { night, H, W }) {
  const { d, disk, rnd } = b
  const far = night ? '#3d4a74' : '#956078'
  const light = night ? '#6979a0' : '#ec9779'
  const ridge = [
    [-1, 142],
    [48, 149],
    [106, 120],
    [131, 127],
    [152, 124],
    [231, 161],
    [273, 151],
    [326, 170],
    [405, 115],
    [438, 130],
    [464, 128],
    [526, 158],
    [612, 171],
    [674, 148],
    [718, 152],
    [793, 123],
    [849, 151],
    [884, 144],
    [925, 166],
    [1025, 123],
    [1160, 165],
    [1230, 152],
    [1317, 108],
    [1358, 139],
    [1393, 133],
    [W, 151],
  ]
  shape(b, far, [...ridge, [W, H], [0, H]])
  path(b, light, ridge)
  for (const [x, y] of [
    [106, 120],
    [405, 115],
    [793, 123],
    [1025, 123],
    [1317, 108],
  ]) {
    shape(b, night ? '#323d65' : '#815673', [
      [x, y + 1],
      [x + 18, y + 16],
      [x + 13, y + 14],
      [x + 49, y + 49],
      [x + 14, y + 45],
    ])
    path(b, night ? '#525f87' : '#be7478', [
      [x, y + 2],
      [x - 15, y + 25],
      [x - 9, y + 22],
      [x - 24, y + 40],
    ])
  }
  // The high line vanishes into two tunnel mouths across the gorge.
  const stone = night ? '#2a355a' : '#574061'
  for (let x = 255; x < 1015; x += 38) {
    d(stone, x, 174, 7, H - 174)
    for (let j = 0; j < 16; j++) {
      const h = 17 - Math.round(Math.sqrt(256 - (j - 16) ** 2))
      d(stone, x + 6 + j, 174, 1, h)
      d(stone, x + 38 - j, 174, 1, h)
    }
  }
  d(stone, 255, 169, 767, 6)
  d(light, 255, 169, 767)
  for (const [x, y, side] of [
    [260, 167, -1],
    [1016, 167, 1],
  ]) {
    shape(b, stone, [
      [x - side * 15, H],
      [x - side * 15, y - 6],
      [x + side * 18, y - 30],
      [x + side * 74, y - 4],
      [x + side * 129, H],
    ])
    disk(stone, x, y - 4, 14)
    disk(light, x, y - 4, 10)
    disk(ink, x, y - 4, 8)
    d(ink, x - 8, y - 4, 17, 6)
    d(peach, x - 4, y - 6, 2, 2)
  }
  forest(
    b,
    [
      [0, 136],
      [78, 165],
      [186, 168],
      [242, 150],
      [322, 214],
      [398, 201],
      [480, 223],
      [542, 214],
      [631, 235],
      [722, 196],
      [779, 198],
      [836, 216],
      [936, 192],
      [1011, 149],
      [1099, 194],
      [1330, 155],
      [W, 182],
    ],
    H,
    night ? '#243156' : '#443858',
    far,
    25,
  )
  // A cluster of switchbacks and signal boxes beyond the far bridge.
  for (const [x, y] of [
    [306, 167],
    [332, 164],
    [538, 163],
    [557, 165],
    [725, 165],
    [740, 165],
    [757, 164],
    [941, 165],
  ]) {
    d(stone, x - 7, y - 6, 15, 170 - y + 6)
    shape(b, stone, [
      [x - 10, y - 6],
      [x, y - 13],
      [x + 11, y - 6],
    ])
    b.line(light, x - 10, y - 6, x, y - 13)
    for (let u = -4; u <= 4; u += 4) d(night ? peach : light, x + u, y - 4, 1, 2)
  }
  // Below the high line, the river splits over the lip of the basalt.
  for (const [x, y, w] of [
    [330, 209, 11],
    [455, 228, 19],
    [487, 230, 7],
    [650, 237, 21],
    [688, 232, 9],
    [865, 214, 16],
    [890, 217, 6],
  ]) {
    d(night ? '#384e72' : '#646887', x, y, w, H - y)
    d(night ? '#567399' : '#a794a1', x, y, w, 2)
    for (let i = 1; i < w; i += 3) {
      d('#adc8df52', x + i, y + 2, 1, 11 + rnd() * 45)
      for (let j = 0; j < 4; j++) d('#aacae73b', x + i, y + 8 + rnd() * 86, 2, 4 + rnd() * 15)
    }
  }
  forest(
    b,
    [
      [0, 193],
      [90, 177],
      [143, 193],
      [252, 178],
      [316, 263],
      [390, 236],
      [456, 338],
      [603, 256],
      [672, 342],
      [733, 279],
      [815, 258],
      [865, 325],
      [947, 212],
      [988, 233],
      [1090, 165],
      [1250, 206],
      [1319, 168],
      [W, 175],
    ],
    Math.max(H, 343),
    '#212744',
    '#47405a',
    32,
  )
  for (let i = 0; i < 82; i++) d('#b099c11a', rnd() * W, 196 + rnd() * 106, 16 + rnd() * 52)
}

function viaduct(b, H) {
  const { d, line } = b
  // Three long iron bows with short verticals supporting the sleepers.
  for (const left of [400, 610, 820]) {
    for (let i = 0; i < 210; i++) {
      const y = 330 - Math.round(75 * Math.sqrt(1 - ((i - 105) / 105) ** 2))
      const x = left + i
      if (i % 15 < 4) d(ink, x, 248, 1, y - 247)
      if (i % 15 === 1) d('#834451', x, 249, 1, y - 249)
      d(ink, x, y, 1, 12)
      d('#713748', x, y + 2, 1, 5)
      d(rose, x, y + 2)
      if (i % 6 === 0) d(brass, x, y + 4)
    }
    for (let x = left; x < left + 210; x += 15) {
      d(ink, x, 224, 3, 17)
      d('#714356', x + 1, 224, 1, 15)
    }
    d(ink, left, 224, 210, 3)
    d('#94505b', left, 224, 210)
  }
  for (const x of [400, 610, 820, 1030]) {
    d(ink, x - 15, 244, 31, H - 244)
    for (let y = 256; y < H; y += 9) {
      d('#342843', x - 12, y, 25, 8)
      d('#53344b', x - 12, y, 8, 8)
      d('#874954', x - 12, y, 7)
      d(ink, x - 5 + (y % 2) * 10, y, 1, 8)
    }
    for (const s of [-1, 1]) {
      line(ink, x, 289, x + s * 34, 268, 5)
      line(copper, x + 1, 289, x + s * 34 + 1, 269, 2)
      d(ink, x + s * 12 - 3, 249, 6, H - 249)
      d(copper, x + s * 12 - 2, 250, 2, H - 250)
    }
    for (const y of [253, 289, 335]) {
      d(ink, x - 19, y, 39, 7)
      d(copper, x - 18, y + 1, 37, 2)
      d(rose, x - 17, y + 1, 35)
    }
    if (x === 610 || x === 820) wheel(b, x, 276, 8, copper, peach)
  }
  d(ink, 390, 239, 652, 14)
  d('#753a50', 390, 245, 652, 4)
  d(rose, 390, 245, 652)
  for (let x = 390; x <= 1040; x += 9) {
    d(copper, x, 240, 6, 4)
    d(peach, x, 240, 6)
    d(brass, x + 3, 247)
  }
  d('#ffbd83', 390, 238, 652, 2)
}

function signal(b, x, y, open) {
  const { d, line, disk } = b
  d(ink, x - 3, y - 80, 7, 84)
  d('#934d51', x - 2, y - 80, 2, 76)
  d(ink, x - 7, y - 9, 15, 12)
  d(rose, x - 6, y - 8, 13)
  for (let i = 0; i < 7; i++) d(ink, x - 6, y - 58 + i * 7, 13, 3)
  const end = y - (open ? 94 : 73)
  line(ink, x - 24, end, x, y - 73, 7)
  line('#de5148', x - 23, end + 1, x, y - 72, 4)
  d(cream, x - 19, end + (open ? 4 : 1), 3, 4)
  disk(ink, x, y - 70, 9)
  disk(open ? '#78ebc8' : '#f9715b', x, y - 70, 4)
  d(cream, x - 2, y - 72, 2, 2)
  glow(b, x, y - 70, 15, open ? '#27ffe01c' : '#ff653d20')
}

function waterTower(b, x, y, on) {
  const { d, line, disk } = b
  for (const s of [-1, 1]) {
    const u = x + s * 22
    d(ink, u - 4, y - 86, 9, 91)
    d('#63354a', u - 2, y - 81, 4, 82)
    d(rose, u - 3, y - 81, 1, 82)
    line(ink, u, y - 77, x - s * 22, y - 13, 4)
    line('#814451', u + 1, y - 77, x - s * 22 + 1, y - 13, 2)
    d(ink, u - 7, y - 10, 15, 15)
    d(violet, u - 6, y - 9, 13, 2)
  }
  d(ink, x - 31, y - 134, 63, 59)
  for (let j = -28; j <= 28; j += 5) {
    d(j < 11 ? '#7c3e48' : '#482b42', x + j, y - 131, 4, 54)
    d(j < 11 ? '#c46351' : '#69394c', x + j, y - 131, 1, 54)
  }
  for (const h of [128, 111, 88, 79]) {
    d(ink, x - 33, y - h, 67, 5)
    d('#41455e', x - 32, y - h + 1, 65, 2)
    d(rose, x - 31, y - h + 1, 35)
    for (let j = -28; j < 32; j += 8) d(brass, x + j, y - h + 2)
  }
  shape(b, ink, [
    [x - 38, y - 132],
    [x, y - 155],
    [x + 39, y - 132],
  ])
  shape(b, patina, [
    [x - 36, y - 132],
    [x, y - 154],
    [x + 9, y - 132],
  ])
  path(b, peach, [
    [x - 38, y - 132],
    [x, y - 155],
    [x + 39, y - 132],
  ])
  for (let j = -2; j < 3; j++) line('#27334b', x, y - 153, x + j * 11, y - 132)
  d(ink, x - 39, y - 133, 79, 5)
  d(rose, x - 38, y - 133, 77)
  d(ink, x - 1, y - 164, 3, 10)
  disk(ink, x, y - 164, 3)
  d(peach, x - 1, y - 166, 2, 2)
  // Gauge, ladder, swinging delivery pipe and the hoist chain.
  d(ink, x - 9, y - 119, 8, 40)
  d('#657e94', x - 7, y - 117, 4, 36)
  d('#76d1d1', x - 7, y - (on ? 111 : 89), 4, on ? 30 : 8)
  for (let h = 86; h < 117; h += 6) d(cream, x - 7, y - h, 2)
  for (const u of [x + 18, x + 27]) d(ink, u, y - 132, 2, 123)
  for (let h = 15; h < 132; h += 6) d('#bb8675', x + 19, y - h, 9)
  d(ink, x + 32, y - 98, 7, 52)
  line(ink, x + 34, y - 91, x + 68, y - 68, 2)
  for (let i = 0; i < 11; i++) d(brass, x + 35 + i * 3, y - 91 + i * 2, 2)
  d(ink, x + 32, y - 70, 41, 7)
  d(rose, x + 34, y - 69, 36, 2)
  d(ink, x + 67, y - 69, 7, 17)
  d('#986061', x + 68, y - 67, 2, 14)
  d(ink, x + 65, y - 56, 11, 5)
  d(rose, x + 65, y - 56, 11)
  wheel(b, x + 35, y - 66, 7, brass, cream)
}

function clockHouse(b, x, y, lit) {
  const { d, line, disk } = b
  d(ink, x - 84, y - 71, 169, 78)
  for (let j = 0; j < 12; j++) {
    d(j % 2 ? '#683849' : '#703e4a', x - 82, y - 69 + j * 6, 165, 5)
    d('#9b5151', x - 82, y - 69 + j * 6, 165)
    for (let u = -77; u < 74; u += 21) d('#402841', x + u + (j % 2) * 9, y - 69 + j * 6, 1, 6)
  }
  for (const u of [-72, -49, 34, 57]) pane(b, x + u, y - 45, 15, 27, lit)
  for (const s of [-1, 1]) {
    d(ink, x + s * 59 - 6, y - 107, 13, 42)
    d(copper, x + s * 59 - 4, y - 105, 5, 37)
    d(ink, x + s * 59 - 8, y - 109, 17, 5)
    d(peach, x + s * 59 - 7, y - 109, 15)
  }
  for (let i = 0; i < 28; i++) {
    const w = 68 + i
    d(i % 6 === 0 ? ink : '#2b4155', x - w, y - 97 + i, 2 * w)
    if (i % 6 === 1) d(patina, x - w, y - 97 + i, 2 * w)
    for (let j = -3; j <= 3; j++) d(ink, x + (w * j) / 4, y - 97 + i, 2)
  }
  d(ink, x - 98, y - 71, 197, 7)
  d(brass, x - 97, y - 71, 195)
  // Open belfry above the clock face. The clapper moves only once the cog is fitted.
  d(ink, x - 26, y - 125, 53, 125)
  d('#73394b', x - 23, y - 123, 47, 65)
  for (const s of [-1, 1]) {
    d(ink, x + s * 14 - 2, y - 155, 5, 32)
    d(brass, x + s * 14 - 1, y - 152, 1, 28)
    d(ink, x + s * 22 - 3, y - 127, 7, 62)
    d(rose, x + s * 22 - 2, y - 127, 2, 60)
  }
  disk(ink, x, y - 153, 18, 17)
  disk(patina, x - 3, y - 153, 13, 16)
  disk('#26374d', x + 1, y - 153, 9, 16)
  d(ink, x - 1, y - 180, 3, 16)
  d(ink, x - 21, y - 155, 43, 5)
  d(peach, x - 20, y - 155, 41)
  d(ink, x - 1, y - 152, 3, 9)
  disk(ink, x, y - 141, 7)
  disk(brass, x, y - 141, 5)
  d(brass, x - 6, y - 141, 13, 6)
  d(cream, x - 4, y - 144, 2, 7)
  d(ink, x - 10, y - 136, 21, 4)
  d(peach, x - 9, y - 135, 19, 2)
  d(ink, x - 31, y - 127, 63, 7)
  d(peach, x - 30, y - 127, 61)
  disk(ink, x, y - 96, 23)
  disk(brass, x, y - 96, 20)
  disk('#412a41', x, y - 96, 19)
  disk(lit ? cream : '#94809a', x, y - 96, 17)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    d(ink, x + Math.sin(a) * 14 - 1, y - 97 + Math.cos(a) * 14, 2, 2)
  }
  line(ink, x, y - 96, x - 8, y - 101, 2)
  if (!lit) line(ink, x, y - 96, x + 5, y - 108)
  else glow(b, x, y - 96, 31)
  disk(ink, x, y - 31, 17)
  d(ink, x - 17, y - 31, 35, 32)
  disk(lit ? peach : violet, x, y - 31, 12)
  for (const u of [-8, 0, 8]) line(ink, x, y - 31, x + u, y - 43)
  pane(b, x - 12, y - 31, 24, 30, lit)
  for (let i = -10; i <= 10; i += 4) d('#472a40', x + i, y - 14, 3, 13)
  // Glass awning, ornamental cast-iron brackets and suspended lamps.
  d(ink, x - 108, y - 65, 217, 11)
  for (let i = -105; i < 105; i += 10) {
    d('#396072', x + i, y - 64, 8, 6)
    line('#7f999c', x + i + 1, y - 59, x + i + 5, y - 63)
    d(copper, x + i, y - 57, 8, 2)
  }
  d(peach, x - 108, y - 65, 217)
  for (const s of [-1, 1]) {
    const u = x + s * 82
    d(ink, u - 3, y - 54, 7, 61)
    d(rose, u - 2, y - 51, 1, 51)
    for (const side of [-1, 1]) {
      line(ink, u, y - 34, u + 19 * side, y - 54, 3)
      disk(ink, u + side * 6, y - 48, 5)
      disk('#775062', u + side * 6, y - 48, 3)
    }
    d(ink, u - 6, y - 12, 13, 18)
    const lamp = x + s * 99
    d(ink, lamp, y - 55, 1, 10)
    d(ink, lamp - 5, y - 46, 11, 13)
    d(lit ? peach : violet, lamp - 3, y - 44, 7, 8)
    if (lit) glow(b, lamp, y - 40, 19)
  }
}

function land(b, f) {
  const { ground, restored, H } = f
  const { d, line } = b
  for (const [x, h] of [
    [4, 144],
    [56, 108],
    [76, 82],
    [230, 111],
    [279, 154],
    [306, 99],
    [329, 119],
    [1296, 88],
    [1314, 111],
    [1382, 155],
    [1432, 116],
  ])
    b.pine(x, ground(x) + 4, h, '#1a1d38', '#544260')
  waterTower(b, 128, 221, restored)
  // The coal merchant's scales and stacked ties at the west siding.
  for (let i = 0; i < 12; i++) {
    const x = 211 + i * 5
    b.rock(x, ground(x), 7, 13 + Math.min(i, 12 - i) * 4, [ink, '#21203a', plum, violet])
  }
  d(ink, 205, 211, 65, 29)
  for (let j = 0; j < 4; j++) {
    d(ink, 205, 208 + j * 7, 65, 8)
    d('#77404d', 206, 209 + j * 7, 63, 4)
    d(rose, 206, 209 + j * 7, 63)
  }
  for (const x of [208, 236, 264]) b.post(x, ground(x), 24)
  for (const x of [289, 319]) crate(b, x, Math.round(ground(x)), 12, 12)
  wheel(b, 241, ground(241) - 14, 12, copper, peach)
  signal(b, 354, 239, restored)
  signal(b, 951, 239, restored)
  const poles = [425, 591, 799, 982]
  for (const [i, x] of poles.entries()) {
    d(ink, x - 2, 128, 5, 113)
    d('#8f535b', x - 1, 129, 1, 110)
    d(ink, x - 5, 227, 11, 13)
    for (const offset of [-7, 7]) {
      const y = offset < 0 ? 134 : 143
      if (i > 0) cable(b, poles[i - 1] + offset, y, x + offset, 0, 14, '#292038')
      d(ink, x - 11, y + 2, 23, 3)
      d(rose, x - 10, y + 2, 20)
      d(ink, x + offset - 1, y - 2, 3, 5)
      d('#b5b2ba', x + offset - 1, y - 2, 2)
    }
  }
  viaduct(b, H)
  clockHouse(b, 1120, 239, restored)
  // Two strapped trunks wait on the porter's cart beside the bench.
  line(ink, 1256, 222, 1269, 204, 3)
  d(ink, 1265, 204, 10, 3)
  d(ink, 1226, 220, 35, 5)
  for (const x of [1234, 1254]) wheel(b, x, 229, 6, rose, peach)
  for (const [x, y, w] of [
    [1229, 219, 27],
    [1233, 206, 19],
  ]) {
    d(ink, x, y - 12, w, 14)
    d('#984549', x + 1, y - 11, w - 2, 10)
    d(peach, x + 1, y - 10, w - 2)
    for (const u of [3, w - 6]) d(brass, x + u, y - 11, 2, 10)
    d(ink, x + w / 2 - 3, y - 14, 6, 3)
  }
  for (let x = 1330; x <= 1390; x += 20) b.post(x, ground(x), 23)
  for (const h of [9, 21]) {
    line(ink, 1330, ground(1330) - h, 1390, 225 - h, 3)
    line(rose, 1330, ground(1330) - h, 1390, 225 - h)
  }
  for (const x of [20, 63, 165, 179, 272, 1321, 1360, 1394]) b.tuft(x, ground(x))
}

function live(b, f) {
  if (!f.restored) return
  if (near(f, 1120, 110)) {
    const t = f.t
    smoke(b, 1179, 130, t)
    pennant(b, 1121, 59, t)
    b.line('#ae4145', 1120, 143, 1120 + 13 * Math.sin(t * 0.38), 143 - 13 * Math.cos(t * 0.38))
    const swing = Math.sin(t * 6) * Math.max(0, Math.cos(t))
    b.line(ink, 1120, 107, 1120 + 6 * swing, 110)
    b.d(peach, 1119 + 6 * swing, 110, 3, 2)
  }
  if (near(f, 198)) b.d('#99d1e0', 197, 170 + ((f.t * 30) % 48), 2, 3)
}

export const rail = { back, land, live }
