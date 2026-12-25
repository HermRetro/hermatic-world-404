import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// The boiler: a bear of brass, asleep. Its valves are the ears and its round door is the belly, and behind the
// glass of it something as large as she is sleeps as well. The squares under it carry her.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = ['#4a2836', '#85494a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const R = Math.round
const [w0, h0] = [272, 168]

// How far the body reaches to each side, by squares from the floor: as in the map.
const half = [96, 96, 96, 96, 80, 64, 48]

const bear = still(w0, h0, ({ d, disk, line }, w, h) => {
  const x = w / 2
  // Feet.
  for (const side of [-1, 1]) {
    const u = side < 0 ? x - 128 : x + 96
    d(ink, u - 1, h - 49, 34, 49)
    d(dark, u, h - 48, 32, 48)
    d(face, u, h - 48, 24, 40)
    d(light, u, h - 48, 32, 3)
    d(cream, u, h - 48, 32, 1)
    for (let n = 0; n < 3; n++) d(ink, u + 6 + n * 9, h - 10, 2, 10)
  }
  for (const [n, wide] of half.entries()) {
    const y = h - 16 * (n + 1)
    d(ink, x - wide - 1, y - 1, 2 * wide + 2, 18)
    // Round, so it is darker to the right.
    d(dark, x - wide, y, 2 * wide, 16)
    d(face, x - wide, y, R(1.62 * wide), 16)
    d(light, x - wide + 6, y, R(0.3 * wide), 16)
    d(rim, x - wide + R(0.16 * wide), y, 3, 16)
  }
  // Every step has an edge with rivets.
  for (const [n, wide] of half.entries()) {
    const y = h - 16 * (n + 1)
    const step = wide - (half[n + 1] ?? 0)
    if (n < 6 && !step) continue
    for (const [u, long] of n === 6 ? [[x - wide, 2 * wide]] : [[x - wide, step], [x + wide - step, step]]) {
      d(ink, u, y + 5, long, 1)
      d(light, u, y, long, 5)
      d(cream, u, y, long, 1)
      for (let k = 4; k < long; k += 8) d(ink, u + k, y + 2, 2, 2)
    }
  } // prettier-ignore
  for (const y of [h - 62, h - 14]) {
    d(ink, x - 96, y, 192, 7)
    d(face, x - 96, y + 1, 192, 5)
    d(light, x - 96, y + 1, 140, 1)
    for (let u = -90; u < 94; u += 12) d(deep, x + u, y + 3, 2, 2)
  }
  // The ears let off steam when there is any.
  for (const side of [-1, 1]) {
    const u = x + side * 38
    d(ink, u - 5, h - 126, 10, 16)
    d(light, u - 4, h - 126, 6, 16)
    disk(ink, u, h - 133, 13)
    disk(face, u, h - 133, 11)
    disk(light, u - 1, h - 135, 8)
    disk(dark, u, h - 132, 5)
  }
  // Closed eyes, and a muzzle with a grille.
  for (const side of [-1, 1]) {
    const u = x + side * 26
    for (let n = -9; n <= 9; n++) d(ink, u + n, h - 88 + R(4 - (n * n) / 20), 1, 3)
  }
  disk(ink, x, h - 76, 17, 11)
  disk(light, x, h - 77, 15, 9)
  disk(rim, x - 2, h - 80, 9, 4)
  disk(ink, x, h - 81, 6, 4)
  d(ink, x - 1, h - 78, 2, 8)
  for (const side of [-1, 1]) line(ink, x, h - 71, x + side * 7, h - 69, 2)
  // The door in the belly.
  disk(ink, x + 8, h - 32, 29)
  disk(rim, x + 8, h - 32, 27)
  disk(face, x + 9, h - 31, 25)
  disk(ink, x + 8, h - 32, 22)
  disk('#3a1f2c', x + 8, h - 32, 20)
  for (let n = 0; n < 10; n++) {
    const a = (n * Math.PI) / 5
    d(ink, x + 7 + 25 * Math.cos(a), h - 33 + 25 * Math.sin(a), 2, 2)
  }
  d(ink, x - 24, h - 36, 8, 9)
  d(light, x - 23, h - 35, 6, 7)
})

const kind = {
  layer: -1,
  light: (it) => ({ x: it.x + 8, y: it.y - 30, radius: 70 }),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    bear(b.ctx, x, y)
    // Curled up behind the glass, and it breathes: once in four seconds.
    const up = w.reduced ? 0 : R(Math.sin((t * Math.PI) / 2))
    const [u, v] = [x + 8, y - 30]
    b.disk('#c4552f', u, v + 2, 15, 10 + up)
    b.disk('#ed8a42', u - 1, v - up, 13, 8)
    b.disk('#3a1f2c', u + 2, v + 3, 5, 3)
    b.disk('#ffb35c', u - 7, v + 5, 6, 4)
    b.d(ink, u - 10, v + 4, 4, 1)
    b.line('#ed8a42', u + 4, v + 9, u - 12, v + 10, 3)
    for (const k of [-3, 2, 7]) b.d('#fff3bb', u + k, v - 6 - up, 2, 2)
    b.d('#d5f2ea', u - 14, v - 11, 7, 2)
    b.d('#d5f2ea', u - 16, v - 8, 3, 2)
    emit(b.ctx, u, v, 64, 0xff8a3c, 0.55 + 0.1 * up)
  },
}

export const boiler = (more) => ({ kind, w: w0, h: h0, free: true, ...more })
