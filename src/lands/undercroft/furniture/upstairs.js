import { brass, dim, ink, iron, lying, piece, slab, today, wood } from './piece.js'

// The houses of the top row. What was screwed on hangs, stands out or lies the way its house does.

// Number 11 stands on its head: table, stove and bed are still where they were screwed down.

function table({ d }, w) {
  const mid = w >> 1
  // Its feet are up at what was the floor.
  for (const u of [mid - 27, mid + 22]) {
    d(ink, u - 1, 0, 7, 30)
    d(wood[1], u, 0, 5, 29)
    d(wood[2], u, 0, 2, 29)
  }
  d(ink, mid - 38, 26, 76, 7)
  d(wood[2], mid - 37, 27, 74, 5)
  d(wood[1], mid - 37, 30, 74, 2)
  // The cloth has been hanging the wrong way for so long that it has got used to it.
  for (let x = -36; x < 36; x++) {
    const fold = Math.round(3 * Math.sin(x * 0.42))
    const long = 13 + fold + Math.round(((x * x) / 1296) * 11)
    d(ink, mid + x, 32, 1, long + 2)
    d(fold > 1 ? '#a9a0bd' : fold < -1 ? '#6c628a' : '#857a9f', mid + x, 32, 1, long)
    d((x + 40) % 8 < 4 ? '#8a4a5b' : '#cfc5d2', mid + x, 28 + long, 1, 3)
  }
  // Two chairs beside it, legs up.
  for (const [x, way] of [
    [4, 1],
    [w - 18, -1],
  ]) {
    d(ink, x - 1, 0, 4, 18)
    d(ink, x + 11, 0, 4, 18)
    d(dim[3], x, 0, 2, 17)
    d(dim[2], x + 12, 0, 2, 17)
    slab({ d }, x, 15, 14, 3, dim)
    const back = way > 0 ? x : x + 11
    d(ink, back - 1, 18, 5, 17)
    d(dim[3], back, 18, 3, 16)
  }
}

function stove({ d }, w, h) {
  const mid = w >> 1
  // The pipe goes down through the floor, for the chimney is there now.
  d(ink, mid - 5, 36, 11, h - 36)
  d(iron[1], mid - 4, 36, 9, h - 36)
  d(iron[2], mid - 4, 36, 2, h - 36)
  for (let y = 48; y < h; y += 22) d(iron[3], mid - 5, y, 11, 2)
  for (const u of [mid - 15, mid + 11]) d(ink, u, 0, 4, 7)
  slab({ d }, mid - 18, 5, 36, 30, iron)
  slab({ d }, mid - 11, 11, 22, 13, ['', '#17152b', '#1d1a34', '#3f3a5e'])
  d(iron[4], mid - 3, 26, 6, 2)
  slab({ d }, mid - 21, 34, 42, 4, iron)
  d(ink, mid - 9, 38, 19, 3)
}

function bed({ d }, w) {
  for (const u of [2, w - 6]) {
    d(ink, u - 1, 0, 6, 25)
    d(wood[2], u, 0, 4, 24)
    d(wood[3], u, 0, 1, 24)
    d(ink, u - 1, 24, 6, 5)
    d(brass[3], u, 24, 4, 4)
  }
  slab({ d }, 6, 6, w - 12, 5, dim)
  // Straps, and a blanket that sags between them.
  for (let x = 8; x < w - 8; x++) {
    const sag = Math.round(7 * Math.sin(((x - 8) / (w - 16)) * Math.PI * 3) ** 2)
    d(ink, x, 11, 1, 6 + sag)
    d(x % 11 < 5 ? '#694459' : '#54405f', x, 11, 1, 4 + sag)
  }
  for (const u of [w / 3, (w * 2) / 3]) d('#a9a0bd', Math.round(u), 4, 3, 15)
}

// A brass tree with its root in the floor.
function chandelier({ d, disk, line }, w, h) {
  const mid = w >> 1
  d(ink, mid - 13, h - 5, 26, 5)
  d(brass[2], mid - 12, h - 4, 24, 4)
  d(brass[4], mid - 9, h - 4, 14, 1)
  d(ink, mid - 3, 6, 6, h - 10)
  d(brass[1], mid - 2, 6, 4, h - 10)
  d(brass[3], mid - 2, 6, 1, h - 10)
  disk(ink, mid, 25, 6)
  disk(brass[2], mid, 25, 5)
  disk(brass[4], mid - 2, 23, 1)
  for (const side of [-1, 1])
    for (const far of [15, 29]) {
      const x = mid + side * far
      line(ink, mid, 27, x - 1, 10, 3)
      line(brass[3], mid, 27, x, 10, 1)
      d(ink, x - 3, 7, 7, 5)
      d(brass[3], x - 2, 7, 5, 3)
      // Drops of glass that point at the floor.
      d('#a9d3d8', x, 13, 1, 4)
      d('#cfc5d2', x, 17, 1, 1)
    }
}

const eleven = [
  piece(9, 14, 8, 66, table, today),
  piece(25, 28, 11, 112, stove, today),
  piece(17, 20, 15, 32, bed, today),
  piece(12, 15, 17, 46, chandelier, today),
]

// Steep Street: its paving is the left wall, and everything on it grows out of that wall.

function lampPost(b, w, h) {
  const d = lying(b, w, 'left')
  const mid = h >> 1
  d(ink, mid - 12, 0, 22, 6)
  d(iron[2], mid - 11, 0, 20, 5)
  d(iron[3], mid - 11, 4, 20, 1)
  d(ink, mid + 2, 60, 9, 4)
  // The lantern at its end; the glass is whole.
  d(ink, mid - 9, 62, 19, 4)
  d(iron[3], mid - 8, 63, 17, 2)
  d(ink, mid - 7, 66, 15, 15)
  d('#ed965b', mid - 6, 66, 13, 14)
  d('#ffe29c', mid - 4, 67, 9, 11)
  d(ink, mid, 66, 1, 14)
  d(ink, mid - 9, 80, 19, 3)
  d(iron[2], mid - 6, 83, 13, 3)
  d(ink, mid - 2, 86, 5, 3)
}

function bench(b, w) {
  const d = lying(b, w, 'left')
  for (const u of [6, 40]) {
    d(ink, u - 1, 0, 5, 24)
    d(iron[2], u, 0, 3, 24)
    d(iron[3], u, 0, 1, 24)
  }
  for (const v of [10, 16, 21]) {
    d(ink, 0, v - 1, 50, 5)
    d(wood[1], 1, v, 48, 3)
    d(wood[2], 1, v + 2, 48, 1)
  }
}

function hydrant(b, w) {
  const d = lying(b, w, 'left')
  d(ink, 3, 0, 14, 20)
  d('#8a4a5b', 4, 0, 12, 18)
  d('#b8645f', 5, 3, 3, 13)
  d(ink, 1, 9, 18, 5)
  d('#8a4a5b', 2, 10, 16, 3)
  d(ink, 6, 19, 8, 3)
  d('#b8645f', 7, 18, 6, 3)
}

function bicycle(b, w) {
  const d = lying(b, w, 'left')
  for (const c of [10, 38])
    for (let a = 0; a < 44; a++) {
      const [u, v] = [c + 9 * Math.cos(a / 7), 10 + 9 * Math.sin(a / 7)]
      d(ink, Math.round(u), Math.round(v), 2, 2)
      if (a % 3) d('#a9a0bd', Math.round(u), Math.round(v))
    }
  const tube = (u, v, U, V) => {
    for (let i = 0; i <= 24; i++)
      d('#c57351', Math.round(u + ((U - u) * i) / 24), Math.round(v + ((V - v) * i) / 24), 2, 2)
  }
  tube(10, 10, 18, 21)
  tube(10, 10, 23, 10)
  tube(23, 10, 34, 21)
  tube(18, 21, 34, 21)
  tube(38, 10, 33, 25)
  d(ink, 14, 22, 9, 3)
  d(ink, 29, 25, 8, 2)
}

const steep = [
  piece(82, 87, 20, 26, lampPost, { light: { x: 28, y: -14, radius: 62, color: 0xffb070, hot: false } }),
  piece(82, 83, 12, 52, bench),
  piece(82, 83, 7, 20, hydrant),
  piece(82, 83, 18, 50, bicycle),
]

// Number 3 stands as it always stood.

function sideboard({ d }, w, h) {
  for (const u of [3, w - 8]) d(ink, u, h - 5, 6, 5)
  slab({ d }, 1, 6, w - 2, h - 11, wood)
  for (const u of [4, 34]) {
    slab({ d }, u, 10, 26, 7, wood)
    d(wood[4], u + 11, 13, 4, 1)
    slab({ d }, u, 21, 26, h - 31, ['', wood[1], wood[1], wood[2]])
    d(wood[4], u === 4 ? u + 22 : u + 3, 30, 1, 4)
  }
}

function upper({ d, line }, w, h) {
  // One post and one beam carry the floor.
  d(ink, 6, 6, 9, h - 6)
  d(wood[1], 7, 6, 7, h - 6)
  d(wood[2], 7, 6, 2, h - 6)
  d(ink, 0, 7, w, 5)
  d(wood[1], 0, 7, w, 4)
  line(ink, 13, 27, 30, 10, 4)
  line(wood[2], 13, 27, 30, 10, 2)
  d(ink, 4, h - 5, 13, 5)
  d(wood[2], 5, h - 4, 11, 4)
}

function made({ d }, w, h) {
  for (const [u, tall] of [
    [0, 24],
    [w - 5, 32],
  ]) {
    d(ink, u, h - tall, 5, tall)
    d(wood[2], u + 1, h - tall + 1, 3, tall - 1)
    d(wood[3], u + 1, h - tall + 1, 1, tall - 1)
  }
  slab({ d }, 5, h - 10, w - 10, 6, dim)
  d(ink, 5, h - 18, w - 10, 8)
  d('#8a4a5b', 5, h - 17, w - 10, 7)
  for (let u = 9; u < w - 24; u += 9) d('#a9626a', u, h - 17, 4, 7)
  d('#cfc5d2', w - 26, h - 18, 12, 8)
  d(ink, w - 20, h - 22, 14, 5)
  d('#cfc5d2', w - 19, h - 21, 12, 4)
  d('#857a9f', w - 19, h - 18, 12, 1)
}

function pegs({ d }, w) {
  d(ink, 0, 3, w, 6)
  d(wood[2], 1, 4, w - 2, 4)
  d(wood[3], 1, 4, w - 2, 1)
  for (const u of [7, 20, 33, 44]) d(brass[3], u, 7, 2, 3)
  // A coat, a scarf, and one peg that is free.
  for (let v = 0; v < 30; v++) {
    const half = v < 4 ? 2 + v : 6 + (v >> 3)
    d(ink, 8 - half - 1, 9 + v, 2 * half + 2)
    d(v % 9 ? '#4d5a78' : '#3b4662', 8 - half + 1, 9 + v, 2 * half - 2)
  }
  d(ink, 8, 14, 1, 24)
  d('#8a4a5b', 32, 9, 4, 22)
  d('#a9626a', 32, 9, 1, 22)
  d('#8a4a5b', 36, 9, 2, 15)
}

const three = [
  piece(91, 94, 16, 48, sideboard),
  piece(96, 102, 16, 96, upper),
  piece(98, 101, 10, 34, made),
  piece(99, 101, 15, 40, pegs),
]

export const upstairs = [eleven, steep, three]
