import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { clockHands } from '../../../art/clock.js'
import { forest, glow, near, pane, path, pennant, shape, smoke, wheel } from './marks.js'

const patina = '#437179',
  copper = '#a6524f',
  brass = '#da8957'

function back(b, { night, H, W }) {
  const { d, rnd } = b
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
  // The river widens into a quiet reach at the bottom of the gorge.
  const level = 291
  d(night ? '#2a405e' : '#514761', 0, level, W, H - level)
  for (let j = 0; j < 340; j++) {
    const depth = rnd()
    d(
      j % 3 ? '#1d2b5366' : '#b899a66b',
      rnd() * W,
      level + depth * Math.max(0, H - level),
      3 + depth * 19,
    )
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
      [456, 358],
      [566, 324],
      [672, 351],
      [733, 330],
      [815, 318],
      [865, 357],
      [947, 212],
      [988, 233],
      [1090, 165],
      [1250, 206],
      [1319, 168],
      [W, 175],
    ],
    Math.max(H, 358),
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
  if (lit) glow(b, x, y - 96, 31)
  else clockHands(b, x, y - 96, 10 + 4 / 60, { short: 9, long: 13 })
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
  for (const [x, h] of [
    [4, 144],
    [56, 108],
    [76, 82],
    [127, 64],
    [159, 123],
    [184, 90],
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
  for (const [x, w, h] of [
    [10, 30, 32],
    [59, 19, 20],
    [134, 23, 24],
    [157, 28, 39],
    [201, 22, 18],
    [248, 32, 23],
    [275, 19, 14],
    [1247, 18, 16],
    [1372, 33, 27],
    [1420, 32, 35],
  ]) {
    b.rock(x, ground(x) + 6, w, h, [ink, '#282742', plum, violet])
  }
  signal(b, 354, ground(354), restored)
  signal(b, 977, ground(977), restored)
  viaduct(b, H)
  clockHouse(b, 1120, ground(1120), restored)
  for (const x of [20, 63, 165, 179, 272, 1321, 1360, 1394]) b.tuft(x, ground(x))
}

function live(b, f) {
  if (!f.restored) return
  if (near(f, 1120, 110)) {
    const t = f.t
    smoke(b, 1179, 130, t)
    pennant(b, 1121, 59, t)
    const y = f.ground(1120) - 96
    clockHands(b, 1120, y, f.hour, { short: 9, long: 13, thin: 1, minute: '#ae4145' })
    b.disk(ink, 1120, y, 2)
    b.d(brass, 1119, y - 1, 2, 2)
    const swing = Math.sin(t * 6) * Math.max(0, Math.cos(t))
    b.line(ink, 1120, 107, 1120 + 6 * swing, 110)
    b.d(peach, 1119 + 6 * swing, 110, 3, 2)
  }
}

export const rail = { back, land, live }
