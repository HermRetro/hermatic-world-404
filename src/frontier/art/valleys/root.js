import { ink, plum, rose, peach } from '../../../brush.js'
import { pattern } from '../actors/pattern.js'
import { bark, halo, footing } from './detail.js'

const S = Math.sin,
  R = Math.round
const turquoise = ['#23375b', '#2e6d86', '#50ccbe', '#bdfff1']
const lilac = ['#332d55', '#6b457f', '#bf72b4', '#ffdded']
const dormant = ['#29203c', '#493254', '#75527a', '#ad8395']
const wood = [ink, '#29213d', '#493858', '#715273']

export function cavern({ d, disk, rnd }, { W, H, night }) {
  const mist = night
    ? ['#10162e', '#181f40', '#1c2f4b', '#23415c', '#265067']
    : ['#151a36', '#1a2544', '#213458', '#264865', '#2a5d72']
  d(mist[0], 0, 0, W, H)
  for (const [i, c] of mist.entries()) {
    for (let x = 0; x < W; x += 2) {
      const y = R(42 + i * 31 + 13 * S(x / 47 + i * 0.62) + 6 * S(x / 23))
      d(c, x, y, 2, H - y)
      if (i > 1 && x % 8 === 0) disk(c, x, y, 4 + rnd() * 6, rnd() * 12 + 3)
    }
  }
  for (const x of [124, 147, 345, 497, 734, 757, 775, 1091, 1298]) {
    d('#55c6d522', x, 44, 13, 157)
    d('#5ab4c45c', x + 9, 69, 2, 130)
    d('#7deff85c', x, 91, 1, 108)
    disk('#aafeea10', x, 197, 91, 21)
  }
  // Fractured stalactites frame fissures of blue light falling on the underground lake.
  for (let x = -10; x < W; x += R(rnd() * 30 + 11)) {
    const y = R(45 + 17 * S(x / 43) + 9 * S(x / 15))
    const h = R(8 + rnd() * 61)
    for (let j = 0; j < h; j += 2) {
      const w = (h - j) * 0.27
      d('#141c38', x - w, y + j, w * 2 + 1, 3)
      d(mist[2], x, y + j, w + 1, 2)
    }
    for (let i = 0; i < 3; i++) d(mist[2], x + i * 4, y + 5, 1, 18 + rnd() * 45)
  }
  for (let x = 0; x < W; x++) {
    const y = R(55 + 17 * S(x / 43) + 9 * S(x / 15) + S(x / 5) * 3)
    d('#10152e', x, 0, 1, y)
    d('#1b2443', x, y, 1, 3 + rnd() * 6)
  }
  for (let x = 0; x < W; x += R(10 + rnd() * 15)) {
    const y = R(137 + 35 * S(x / 58) + rnd() * 42)
    d('#1e344f', x - 2, y, 5, 216 - y)
    disk('#1e344f', x, y, 8 + rnd() * 18, 7 + rnd() * 9)
    disk('#345774', x, y, 11, 2)
  }
  d('#19304f', 0, 201, W, H - 201)
  for (let i = 0; i < 510; i++)
    d(i % 4 ? '#2d4c68' : '#427189', rnd() * W, 201 + rnd() * 37, 4 + rnd() * 32)
}

// Long chimneys flare into a pleated skirt. Brackets growing sideways
// out of the root have the same gills, but a flatter profile and no stipe.
function fungus(b, x, y, r, h, p) {
  const { d, disk, line, rnd } = b
  if (h) {
    const lean = R(S(x) * r * 0.33)
    for (let j = 0; j < h; j++) {
      const f = j / h
      const u = x + R(lean * S(f * Math.PI * 2))
      const w = R(r * (0.1 + 0.2 * f ** 4 + 0.12 * (1 - f) ** 5))
      d(ink, u - w - 1, y + j, w * 2 + 3)
      d(p[0], u - w, y + j, w * 2 + 1)
      d(p[1], u - w, y + j, w + 1)
      d(p[2], u - w, y + j, 1)
      if (w > 4 && j % 11 < 9) d(p[1], u + w / 2, y + j, 1)
      if (r > 18 && j === R(r * 0.55)) disk(p[1], u, y + j, r * 0.33, 2)
    }
  }
  disk(ink, x, y, r + 1, r * 0.32 + 1)
  disk(p[0], x, y, r, r * 0.32)
  for (let i = -r + 1; i < r; i += Math.max(2, R(r * 0.135)))
    line(p[1], x + i, y, x + i * 0.26, y + r * 0.29)
  const rise = R(r * (h ? 0.77 + 0.27 * S(x) : 0.43))
  for (let i = 0; i < rise; i++) {
    const k = 1 - (i + 1) / rise
    const w = R(r * (1 - k ** 1.35) ** 0.7)
    const u = x + R(k * r * S(x) * 0.21)
    d(ink, u - w - 1, y - rise + i - 1, 2 * w + 3, 2)
    d(p[0], u - w, y - rise + i, w * 2 + 1)
    d(p[1], u - w, y - rise + i, 1.43 * w)
    d(p[2], u - w, y - rise + i, Math.max(1, w * (k * 0.8 + 0.13)))
  }
  for (let i = 0; i < r * 0.5; i++) {
    const u = R((rnd() - 0.5) * r * 1.4)
    d(
      i % 4 ? p[2] : p[3],
      x + u,
      y - 1 - rnd() * rise * 0.63 * (1 - Math.abs(u) / r),
      1 + rnd() * r * 0.12,
      1 + rnd(),
    )
  }
  disk(p[2], x, y, r, Math.max(1, r * 0.061))
  d(p[3], x - r * 0.81, y - 1, r * 0.61)
  if (p !== dormant) halo(b, x, y, r * 1.43, p[2])
}

const vial = pattern(-6, -17, [
  '...KRRRRRK...',
  '...KYYYYYK...',
  '....KVBVK....',
  '....KMKPK....',
  '...KMTKPtK...',
  '..KMTKKKPtK..',
  '.KMTKKKKKPtK.',
  '.KMTTTTMMTtK.',
  '.KMTMwMTMTtK.',
  '.KMTTMMMtttK.',
  '.KMTMMTtMTtK.',
  '.KTTTMMTTttK.',
  '.KTTMMTttttK.',
  '.KtTTTttttPK.',
  '..KMMTttttK..',
  '...KKKKKKK...',
])

function fieldLab(b, ground) {
  const { d, line, disk } = b,
    y = R(ground(258)) - 3
  for (const x of [218, 254]) {
    d(ink, x - 2, y - 42, 6, 42)
    d(rose, x - 1, y - 42, 1, 42)
  }
  for (const v of [y - 42, y - 21]) {
    d(ink, 214, v, 45, 6)
    d(rose, 214, v, 45)
    d('#61405b', 215, v + 1, 43, 2)
  }
  for (const x of [222, 236, 251]) vial(b, x, y - 41)
  for (const x of [228, 244]) vial(b, x, y - 20)
  // The folding lens at the opposite end of the bench inspects a living sample.
  d(ink, 328, y - 20, 59, 6)
  d(rose, 328, y - 20, 59)
  for (const x of [333, 379]) {
    d(ink, x - 2, y - 17, 6, ground(x) - y + 18)
    d('#75536c', x - 1, y - 17, 2, ground(x) - y + 18)
  }
  line(ink, 339, y - 21, 345, y - 49, 4)
  line(rose, 340, y - 21, 346, y - 49, 2)
  line(ink, 345, y - 48, 361, y - 38, 5)
  line(rose, 346, y - 47, 362, y - 37, 2)
  disk(ink, 362, y - 38, 9)
  disk(peach, 362, y - 38, 7)
  disk('#264463', 362, y - 38, 6)
  disk('#448d95', 361, y - 39, 5)
  d('#baffee', 358, y - 42, 4, 2)
  fungus(b, 362, y - 25, 5, 6, lilac)
  vial(b, 382, y - 19)
  footing(b, ground, 214, 258, y)
}

function cord({ d }, left, top, right, bottom, sag, c) {
  for (let i = 0; i <= right - left; i++) {
    const k = i / (right - left)
    const y = R(top + (bottom - top) * k + 4 * k * (1 - k) * sag)
    d(ink, left + i, y, 1, 3)
    d(c, left + i, y)
  }
}

function dryingLine(b, left, top, right, bottom) {
  const sag = 23
  cord(b, left, top, right, bottom, sag, '#987481')
  for (const [x, y] of [
    [left, top],
    [right, bottom],
  ]) {
    b.disk(ink, x, y, 3)
    b.disk('#ba827b', x, y, 2)
    b.d(ink, x, y)
  }
  for (let x = left + 24; x < right - 9; x += 33) {
    const f = (x - left) / (right - left),
      y = R(top + (bottom - top) * f + 4 * f * (1 - f) * sag)
    b.d(ink, x - 1, y, 3, 10)
    b.d(rose, x, y, 1, 9)
    vial(b, x, y + 25)
    halo(b, x, y + 18, 14, '#94ffd7')
  }
}
function tendril({ d, rnd }, x, y, n) {
  for (let j = 0; j < n; j++) {
    const u = x + R(2 * S(j * 0.14 + x))
    d(ink, u - 1, y + j, 3)
    d('#42617a', u, y + j)
    if (rnd() < 0.16) d('#487987', u + (j % 2 ? -3 : 1), y + j, 3, 2)
  }
  d('#84d9d7', x + 2 * S(n * 0.14 + x), y + n, 1, 3)
}

const shelves = [
  [-28, 51, 14],
  [15, 72, 19],
  [44, 102, 13],
  [4, 122, 24],
  [-26, 144, 16],
  [-47, 170, 19],
  [-16, 196, 12],
  [27, 209, 20],
]

function roots(b) {
  // Anchors for collecting the condensate and for the spore jars.
  for (const knots of [
    [
      [39, 0, 45],
      [19, 46, 28],
      [57, 119, 18],
      [20, 209, 17],
      [54, 241, 6],
    ],
    [
      [207, 0, 14],
      [232, 49, 10],
      [269, 79, 12],
      [264, 116, 7],
      [223, 161, 2],
    ],
    [
      [352, 0, 48],
      [285, 64, 26],
      [314, 126, 15],
      [289, 200, 13],
      [231, 265, 5],
    ],
    [
      [299, 76, 9],
      [355, 102, 11],
      [404, 109, 4],
      [418, 152, 1],
    ],
    [
      [435, 0, 62],
      [479, 53, 31],
      [461, 97, 25],
      [423, 184, 17],
      [456, 241, 13],
      [487, 283, 10],
    ],
    [
      [480, 42, 7],
      [535, 78, 10],
      [514, 122, 7],
      [551, 151, 1],
    ],
    [
      [659, 0, 46],
      [614, 41, 26],
      [657, 79, 15],
      [653, 136, 7],
      [610, 166, 1],
    ],
    [
      [754, 0, 28],
      [779, 52, 20],
      [851, 88, 9],
      [892, 174, 4],
    ],
    [
      [942, 0, 61],
      [888, 50, 33],
      [915, 103, 24],
      [945, 162, 17],
      [954, 258, 27],
    ],
    [
      [1318, 0, 41],
      [1295, 57, 18],
      [1330, 101, 10],
      [1380, 153, 5],
      [1431, 157, 1],
    ],
    [
      [1436, 0, 35],
      [1380, 68, 20],
      [1366, 145, 17],
      [1417, 222, 24],
    ],
  ])
    bark(b, knots, wood)
  for (const [x, y, h] of [
    [48, 123, 45],
    [225, 160, 23],
    [397, 110, 39],
    [515, 120, 25],
    [537, 140, 24],
    [631, 151, 18],
    [854, 93, 44],
    [875, 139, 27],
    [1319, 93, 60],
    [1340, 110, 42],
  ])
    tendril(b, x, y, h)
  dryingLine(b, 44, 91, 279, 72)
  dryingLine(b, 312, 129, 458, 95)
}

function motherTree(b, y, restored) {
  bark(
    b,
    [
      [1048, 0, 31],
      [1042, 57, 23],
      [1108, 123, 22],
      [1124, 188, 30],
      [1196, y + 6, 23],
    ],
    wood,
  )
  bark(
    b,
    [
      [1178, 0, 54],
      [1120, 62, 38],
      [1104, 101, 39],
      [1132, 156, 35],
      [1118, 211, 44],
      [1091, y + 7, 69],
    ],
    wood,
  )
  bark(
    b,
    [
      [1138, 129, 3],
      [1150, 167, 12],
      [1119, 210, 21],
      [1053, 234, 12],
      [1004, 264, 1],
    ],
    wood,
  )

  // Spore threads spread beneath the bark, joining every shelf on the way up.
  const vein = restored ? turquoise : dormant
  for (let i = 0; i < shelves.length - 1; i++) {
    const [u, h] = shelves[i],
      [v, k] = shelves[i + 1]
    for (let j = 0; j < 3; j++) {
      const left = 1120 + Math.min(u, v),
        right = 1120 + Math.max(u, v)
      cord(b, left, y - (u < v ? h : k), right, y - (u < v ? k : h), 2 + j * 6, vein[j])
    }
  }
  // The oldest growth curls around a split in the trunk.
  const { disk, d } = b
  disk(wood[0], 1119, y - 43, 19, 25)
  disk(wood[2], 1119, y - 43, 16, 21)
  disk(wood[1], 1119, y - 43, 14, 18)
  disk(ink, 1119, y - 43, 11, 15)
  for (let j = 0; j < 67; j++) {
    const a = j * 0.18,
      r = 10 - j * 0.14
    const x = 1119 + r * Math.cos(a),
      v = y - 43 + r * S(a) * 1.38
    d(vein[1], x - 1, v - 1, 3, 3)
    d(vein[j % 4 ? 2 : 3], x, v)
  }
  if (restored) halo(b, 1119, y - 43, 25, vein[2])
  for (const [dx, h, r] of shelves) fungus(b, 1120 + dx, y - h, r, 0, vein)
  for (const [u, v] of [
    [1047, 1089],
    [1152, 1211],
  ]) {
    for (let i = 0; i < 3; i++) {
      const z = i * 4
      cord(b, u, y - (u < 1100 ? 7 : 55) - z, v, y - (u < 1100 ? 51 : 15) - z, -7 + i * 4, vein[2])
    }
  }
  for (const x of [1067, 1168, 1192]) {
    const top = y - (x > 1120 ? 49 : 36)
    for (let i = 0; i < 3; i++)
      fungus(b, x + (i - 1) * 8, top + R(i === 1 ? -6 : 4), 6, y - top + 8, vein)
  }
}

export function mycelium(b, { ground, restored }) {
  const { rnd, rock } = b
  roots(b)
  for (const [x, r, h] of [
    [18, 19, 78],
    [103, 28, 67],
    [149, 43, 105],
    [211, 17, 80],
    [250, 23, 103],
    [419, 34, 114],
    [466, 24, 60],
    [509, 17, 41],
    [636, 14, 45],
    [661, 23, 68],
    [783, 39, 107],
    [824, 15, 45],
    [916, 26, 71],
    [977, 44, 124],
    [1017, 19, 69],
    [1234, 32, 105],
    [1268, 22, 63],
    [1382, 41, 94],
    [1428, 16, 53],
  ]) {
    fungus(b, x, ground(x) - h, r, h + 5, x % 3 ? turquoise : lilac)
  }
  fieldLab(b, ground)
  motherTree(b, ground(1120), restored)
  dryingLine(b, 1151, 20, 1295, 59)
  for (const x of [
    6, 75, 218, 389, 441, 516, 614, 668, 766, 809, 940, 1014, 1056, 1174, 1234, 1349, 1403,
  ]) {
    const v = ground(x)
    rock(x, v + 4, 10 + rnd() * 18, 7 + rnd() * 17, [ink, '#242345', '#354463', '#427688'])
    for (let i = 0; i < 4; i++) {
      const u = x + R(rnd() * 30) - 15,
        h = R(6 + rnd() * 16)
      fungus(b, u, ground(u) - h, 3 + R(rnd() * 5), h + 3, i % 3 ? turquoise : lilac)
    }
  }
}
export function spores({ d, disk }, { t, ox, W, restored, ground }) {
  for (let j = 0; j < 103; j++) {
    const mote = (j * 83) % 1440
    if (mote < ox - 6 || mote > ox + W + 6) continue
    const u = R(mote + S(t * 0.72 + j) * 6)
    const x = u - ox
    if (x < 0 || x >= W || u < 0 || u >= 1440) continue
    const age = (j * 0.618 + t * 0.086) % 1
    const y = ground(u) - age * 163
    if (age > 0.08 && age < 0.96) d(j % 4 ? '#76bfc8' : '#eab3ff', x, y, 1, 1 + S(j + t * 2))
  }
  if (!restored || ox > 1190 || ox + W < 1040) return
  const heart = t % 5
  if (heart < 0.32 || (heart > 0.64 && heart < 0.96) || (heart > 1.28 && heart < 2.5)) {
    disk('#87fff128', 1119 - ox, ground(1120) - 43, 13, 16)
    disk('#baffee', 1119 - ox, ground(1120) - 43, 2)
  }
  for (const [i, [dx, h, r]] of shelves.entries()) {
    const pulse = (t * 2.1 - i + 10) % 10
    if (pulse > 2) continue
    const x = 1120 + dx - ox,
      y = ground(1120) - h
    disk('#d4fff0', x, y, r * 0.95, 1)
    d('#e9fff6', x - r * 0.5, y - pulse * 9, 1, 5)
    d('#e9fff6', x - r * 0.5 - 2, y - pulse * 9 + 2, 5)
  }
}
