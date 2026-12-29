import { cream } from '../../../art/brush.js'
import { gravel, ink, paper, plaster, spines, water, wood } from '../look/tones.js'
import { prints } from '../texts.js'
import { board, inSea, onDry, onWall, shelf } from './piece.js'

// Below the floor: what keeps the library warm, what it has too much of, and what has moved in.
const R = Math.round
const iron = ['#1f1a30', '#3a3048', '#5b4a58', '#8a6a62', '#b98a63']

/** The furnace. It stands where the sea has the wheel of its filter, and is as large and as round. */
const furnace = onWall(
  132,
  214,
  (b, w, h) => {
    const { d, disk } = b
    const [x, y] = [66, h - 76]
    // Its pipe goes up into the rock, and has been mended twice.
    d(ink, x - 13, 0, 27, h - 124)
    d(iron[1], x - 12, 0, 25, h - 124)
    d(iron[3], x - 12, 0, 3, h - 124)
    d(iron[2], x - 9, 0, 6, h - 124)
    for (const v of [20, 58, 92]) {
      d(ink, x - 16, v, 33, 8)
      d(iron[2], x - 15, v + 1, 31, 6)
      d(iron[3], x - 15, v + 1, 31, 1)
      for (let u = -12; u < 14; u += 8) d(iron[4], x + u, v + 3, 2, 2)
    }
    d('#73463f', x - 12, 36, 18, 12)
    d(ink, x - 10, 38, 1, 1)
    d(ink, x + 3, 45, 1, 1)
    for (const u of [-36, 24]) {
      d(ink, x + u, y + 44, 13, 32)
      d(iron[2], x + u + 1, y + 44, 11, 31)
      d(iron[3], x + u + 1, y + 44, 2, 31)
      d(ink, x + u - 3, h - 5, 19, 5)
      d(iron[2], x + u - 2, h - 4, 17, 3)
    }
    disk(ink, x, y, 60)
    disk(iron[2], x, y, 58)
    disk(iron[3], x - 2, y - 2, 55)
    disk(iron[1], x, y, 53)
    disk(iron[2], x - 4, y - 5, 46)
    disk(iron[1], x, y, 44)
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8
      disk(ink, R(x + 55 * Math.cos(a)), R(y + 55 * Math.sin(a)), 2)
      d(iron[4], x + 55 * Math.cos(a) - 1, y + 55 * Math.sin(a) - 1, 2, 2)
    }
    // A door with a face nobody has intended.
    disk(ink, x, y + 6, 35, 33)
    disk(iron[2], x, y + 6, 33, 31)
    d(iron[3], x - 24, y - 14, 48, 2)
    for (const u of [-15, 15]) {
      disk(ink, x + u, y - 6, 8, 7)
      d(iron[2], x + u - 1, y - 13, 2, 14)
    }
    d(ink, x - 26, y + 10, 52, 20)
    for (const v of [-8, 6]) {
      d(ink, x + 29, y + v, 12, 6)
      d(iron[4], x + 30, y + v + 1, 10, 3)
    }
    d(ink, x - 41, y + 2, 13, 5)
    d(iron[4], x - 40, y + 3, 11, 2)
    disk(ink, x, y - 36, 9)
    disk(paper.face, x, y - 36, 7)
    d('#9f514b', x, y - 41, 4, 2)
    d(ink, x - 1, y - 40, 2, 5)
  },
  {
    layer: -6,
    light: { x: 0, y: -60, radius: 130, color: 0xff994c, power: 0.75, hot: true },
    live(it, { d, disk }, w, t) {
      const [x, y] = [R(it.x), R(it.y) - 76]
      const beat = (n) =>
        w.reduced ? 0.6 : 0.5 + 0.28 * Math.sin(t * 1.3 + n) + 0.2 * Math.sin(t * 2.1 + n * 3)
      for (const u of [-15, 15]) {
        disk('#c57351', x + u, y - 6, 6, 5)
        disk(beat(u) > 0.6 ? '#ffdf85' : '#ff994c', x + u, y - 5, 4, 3)
        d(iron[2], x + u - 1, y - 12, 2, 13)
      }
      d('#73303a', x - 25, y + 11, 50, 18)
      for (let n = 0; n < 12; n++) {
        const high = R(5 + 10 * beat(n * 1.7))
        const u = x - 25 + n * 4
        d('#ff8a4d', u, y + 29 - high, 4, high)
        d('#ffcc87', u + 1, y + 29 - high * 0.6, 2, high * 0.6)
      }
      for (let u = -25; u < 26; u += 7) d(iron[1], x + u, y + 10, 3, 20)
      d(iron[2], x - 26, y + 19, 52, 2)
    },
  },
)

/** Two buckets of coal, which are two buckets of burnt novels. */
const scuttle = onDry(38, 26, ({ d, disk, line }, w, h) => {
  for (let v = 0; v < 15; v++) {
    d(ink, 3 + v * 0.35, h - 15 + v, 30 - v * 0.7, 1)
    d(iron[2], 4 + v * 0.35, h - 15 + v, 28 - v * 0.7, 1)
    d(iron[4], 4 + v * 0.35, h - 15 + v, 2, 1)
  }
  for (const [x, y] of [
    [9, h - 17],
    [17, h - 19],
    [25, h - 16],
  ]) {
    disk(ink, x, y, 6, 4)
    disk('#2c223e', x - 1, y - 1, 4, 2)
  }
  d(paper.shade, 13, h - 22, 9, 4)
  d(paper.face, 13, h - 22, 9, 1)
  line(brass(), 4, h - 15, 9, h - 25, 1)
  line(brass(), 9, h - 25, 27, h - 25, 1)
  line(brass(), 27, h - 25, 32, h - 15, 1)
})
function brass() {
  return wood.gold
}

/** Tools for the grate over in the ash room, on a rail. One hook holds a toast fork, in use. */
const tools = onWall(92, 60, ({ d, disk, line }) => {
  d(ink, 0, 2, 92, 5)
  d(iron[3], 1, 3, 90, 2)
  for (const x of [8, 82]) d(ink, x, 0, 4, 9)
  const hook = (x) => d(iron[4], x, 6, 2, 4)
  hook(16)
  d(ink, 14, 9, 6, 36)
  d(iron[3], 15, 9, 3, 34)
  d(ink, 9, 42, 16, 13)
  d(iron[2], 10, 43, 14, 11)
  d(iron[4], 10, 43, 2, 11)
  hook(34)
  d(ink, 33, 9, 4, 32)
  d(wood.light, 34, 9, 2, 26)
  for (let n = 0; n < 6; n++) d(n % 2 ? wood.shade : wood.face, 29 + n * 2, 36, 2, 14 + (n % 3))
  hook(50)
  line(ink, 51, 9, 51, 46, 3)
  line(iron[4], 52, 9, 52, 46, 1)
  line(iron[4], 52, 46, 57, 42, 1)
  hook(68)
  // The bellows, let down.
  for (let v = 0; v < 26; v++) {
    const half = R(10 * Math.sin(((v + 4) / 30) * Math.PI))
    d(ink, 69 - half - 1, 10 + v, half * 2 + 2, 1)
    d(v % 5 ? '#8a4a45' : '#5d3a40', 69 - half, 10 + v, half * 2, 1)
  }
  d(ink, 67, 36, 5, 12)
  d(iron[4], 68, 36, 2, 11)
  disk(wood.gold, 69, 22, 2)
})

/** Jars on a board, for as long as it will keep. In one of them somebody has put the dark by. */
const jars = onWall(104, 34, (b) => {
  const { d, disk } = b
  board(b, 52, 21, 100)
  for (const [n, [x, tone, light]] of /** @type {[number, string, string][]} */ ([
    [10, '#8a4a45', '#c57351'],
    [26, '#8a7a52', '#d6c48a'],
    [42, '#4d6a5c', '#7fa38a'],
    [58, '#120f24', '#1a1530'],
    [74, '#a4566a', '#d98a86'],
  ]).entries()) {
    d(ink, x - 1, 4, 14, 17)
    d('#8fb0a8', x, 5, 12, 16)
    d(tone, x + 1, n === 2 ? 11 : 8, 10, n === 2 ? 9 : 12)
    d(light, x + 1, n === 2 ? 11 : 8, 3, 6)
    d('#d5f2dc', x + 1, 6, 1, 8)
    d(ink, x, 1, 12, 4)
    d(n % 2 ? '#9f514b' : wood.gold, x + 1, 2, 10, 2)
    if (n === 3) for (const u of [3, 7]) d(cream, x + u, 12, 1, 1)
  }
  disk(ink, 95, 15, 4, 5)
  disk('#a8a07a', 95, 15, 3, 4)
})

/** A shelf that runs on rails, with its wheel. It is left open by a hand, and something in there is reading. */
const runner = onWall(
  62,
  116,
  (b, w, h) => {
    const { d, disk } = b
    d(ink, 0, h - 5, w, 5)
    d(iron[3], 0, h - 4, w, 1)
    for (const [x, wide] of [
      [1, 24],
      [34, 27],
    ]) {
      d(ink, x, 0, wide, h - 4)
      d('#4a3f58', x + 1, 1, wide - 2, h - 6)
      d('#6f5f70', x + 1, 1, 2, h - 6)
      d('#6f5f70', x + 1, 1, wide - 2, 1)
      d('#352c46', x + 5, 8, wide - 10, 26)
      d(paper.shade, x + wide / 2 - 5, 13, 10, 7)
      d(ink, x + wide / 2 - 3, 15, 6, 1)
      d(ink, x + wide / 2 - 3, 17, 4, 1)
      const [cx, cy] = [R(x + wide / 2), 62]
      disk(ink, cx, cy, 10)
      disk(iron[4], cx, cy, 9)
      disk('#352c46', cx, cy, 7)
      d(iron[4], cx - 8, cy, 17, 1)
      d(iron[4], cx, cy - 8, 1, 17)
      disk(iron[4], cx, cy, 2)
      disk(ink, x + 5, h - 6, 3)
      disk(ink, x + wide - 6, h - 6, 3)
    }
    d('#0f0c20', 25, 0, 9, h - 5)
  },
  {
    light: { x: -1, y: -62, radius: 46, color: 0xffcc87, power: 0.6 },
    live(it, { d }, w, t) {
      const [x, y] = [R(it.x) - 31, R(it.y) - 116]
      d('#73463f', x + 25, y + 26, 9, 70)
      d('#c57351', x + 26, y + 38, 7, 42)
      d('#ffcc87', x + 28, y + 46, 3, 24)
      // Whoever it is turns a leaf and settles again.
      const turn = w.reduced ? 0 : Math.max(0, Math.sin(t * 0.37 + it.x) - 0.86) * 7
      d(ink, x + 25, y + 74 - R(turn * 6), 9, 26 + R(turn * 6))
      for (const u of [27, 31]) d(turn > 0.2 ? cream : '#8a5a4c', x + u, y + 78 - R(turn * 6), 1, 1)
    },
  },
)

/** What cannot be thrown away: old forms in three bundles, tied, and a fourth that has burst. */
const bundles = onDry(70, 46, ({ d }, w, h) => {
  for (const [n, [x, y]] of [
    [2, h - 15],
    [24, h - 15],
    [12, h - 30],
  ].entries()) {
    d(ink, x - 1, y - 1, 22, 16)
    d(n === 1 ? '#a08263' : '#8a6f5c', x, y, 20, 14)
    for (let v = 2; v < 14; v += 3) d('#c9ad7e', x, y + v, 20, 1)
    d(spines[n], x + 9, y, 2, 14)
    d(spines[n], x, y + 6, 20, 2)
  }
  for (let n = 0; n < 8; n++) d(n % 2 ? paper.face : paper.shade, 46 + ((n * 7) % 18), h - 2 - n, 12, 2)
})

/** A jug with somebody in it. Of him one only knows two eyes and how he waves. */
const jug = inSea(
  48,
  56,
  ({ d, disk }, w, h) => {
    for (let v = 0; v < 44; v++) {
      const half = R(v < 6 ? 9 : v < 12 ? 6 : 6 + 14 * Math.sin(((v - 12) / 34) * Math.PI * 0.86 + 0.2))
      d(ink, 24 - half - 1, h - 45 + v, half * 2 + 3, 1)
      d('#8a5a5c', 24 - half, h - 45 + v, half * 2 + 1, 1)
      d('#c08070', 24 - half, h - 45 + v, Math.max(2, half * 0.5), 1)
      if (v === 20 || v === 27) d('#e6b89a', 24 - half, h - 45 + v, half * 2 + 1, 1)
      if (v > 20 && v < 27 && v % 2)
        for (let u = -half + 2; u < half; u += 6) d('#5a3048', 24 + u + v - 20, h - 45 + v, 2, 1)
    }
    for (const u of [8, 38]) d(ink, u, h - 38, 3, 12)
    disk('#120f24', 24, h - 43, 8, 3)
    d(gravel[2], 8, h - 3, 34, 3)
  },
  {
    live(it, { d, disk }, w, t) {
      const [x, y] = [R(it.x), R(it.y) - 44]
      const up = w.reduced ? 3 : R(3 + 3 * Math.sin(t * 0.4))
      const shut = !w.reduced && t % 5 < 0.15
      for (const u of [-3, 3]) {
        disk('#c57a86', x + u, y - up, 3)
        d(shut ? '#c57a86' : ink, x + u - 1, y - up, 3, 1)
      }
      for (let v = 0; v < 22; v += 2)
        d(
          v % 4 ? '#c57a86' : '#e6a8a0',
          x + 9 + v * 0.4 + (w.reduced ? 0 : 3 * Math.sin(t * 1.2 + v * 0.25)),
          y + 2 - v * 0.8,
          3,
          3,
        )
    },
  },
)

/** A boat for below the water, a hand long. It came with a key, and has long run down. */
const boat = inSea(96, 50, ({ d, disk, line }, w, h) => {
  disk(ink, 46, h - 17, 41, 16)
  disk('#c9964c', 46, h - 17, 39, 14)
  disk('#e6b86c', 40, h - 23, 28, 6)
  disk('#8a5a3c', 48, h - 8, 28, 4)
  d(ink, 36, h - 42, 22, 13)
  d('#c9964c', 37, h - 41, 20, 13)
  d('#ffdf9a', 37, h - 41, 20, 2)
  line(ink, 47, h - 42, 47, h - 50, 3)
  d(ink, 47, h - 50, 9, 3)
  for (const x of [24, 44, 64]) {
    disk(ink, x, h - 17, 6)
    disk('#2f7f97', x, h - 17, 4)
    d('#b7e3d0', x - 2, h - 19, 2, 2)
  }
  for (const v of [-7, 7]) disk('#73463f', 88, h - 17 + v, 2, 6)
  d(ink, 84, h - 19, 6, 4)
  disk(ink, 78, h - 34, 5)
  disk(plaster[2], 78, h - 34, 4)
  disk(water[0], 78, h - 34, 2)
  d(ink, 77, h - 30, 3, 6)
  d(gravel[3], 18, h - 3, 60, 3)
})

/** A shoe, single. */
const shoe = inSea(60, 32, ({ d, disk }, w, h) => {
  disk(ink, 40, h - 9, 19, 9)
  disk('#5a3a4c', 40, h - 9, 17, 7)
  d(ink, 6, h - 27, 22, 27)
  d('#5a3a4c', 7, h - 26, 20, 24)
  d('#8a5a5c', 7, h - 26, 4, 22)
  d(ink, 4, h - 4, 55, 4)
  d('#a08263', 5, h - 3, 53, 2)
  d('#120f24', 9, h - 26, 16, 4)
  for (const x of [27, 32, 37]) d(paper.face, x, h - 18 + (x - 27) * 0.4, 5, 1)
})

export const low = [
  tools(43, 47),
  scuttle(46, 48),
  runner(68, 57, { dx: -3 }),
  shelf(prints.lowStacks.slice(0, 4))(67, 49),
  shelf(prints.lowStacks.slice(4))(92, 54),
  bundles(53, 57),
  bundles(118, 57),
  furnace(102, 57),
  jars(110, 50),
  shelf(prints.cellar.slice(0, 4))(110, 54),
  jug(77, 57),
  shoe(143, 57),
  boat(191, 57),
]
