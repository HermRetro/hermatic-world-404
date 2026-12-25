import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { markOf } from '../parts/house.js'
import { brass, iron } from '../pieces/metal.js'

// What guests and their attendants have left standing upstairs. Nothing in here answers: it only tells who was
// here, and that they meant to come back.
const wood = { dark: '#472a3c', body: '#6d3945', light: '#9f514b', rim: '#ed965b' }
const wall = { free: true }

// Four hooks. A robe, a towel, a cap with flowers on it, and one for her.
const hooks = decor({
  w: 58,
  h: 40,
  layer: -4,
  paint({ d, disk }, w) {
    d(ink, 0, 2, w, 7)
    d(wood.body, 1, 3, w - 2, 5)
    d(wood.rim, 1, 3, w - 2, 1)
    for (const x of [8, 22, 37, 50]) {
      d(ink, x - 1, 5, 4, 6)
      d(brass.rim, x, 5, 2, 4)
    }
    d(ink, 2, 10, 14, 29)
    d('#c4848c', 3, 11, 12, 27)
    d('#e3b0a8', 4, 12, 3, 25)
    d('#8b5a7d', 9, 12, 1, 26)
    d('#fff3bb', 3, 26, 12, 2)
    d('#fff3bb', 11, 28, 2, 7)
    d(ink, 18, 10, 11, 20)
    d('#cfeadb', 19, 11, 9, 18)
    for (const v of [22, 25]) d('#4f9c92', 19, v, 9, 1)
    disk(ink, 38, 15, 7, 5)
    disk('#5a86b8', 38, 15, 6, 4)
    for (const [x, y] of [[34, 14], [39, 12], [42, 16]]) d('#fff3bb', x, y, 2, 2) // prettier-ignore
  },
})

// Clogs in a row, sizes for everybody. The last pair is for somebody with four toes.
const clogs = decor({
  w: 84,
  h: 11,
  paint({ d, disk }, w, h) {
    for (let n = 0; n < 4; n++)
      for (const u of [0, 7]) {
        const x = 2 + n * 15 + u
        d(ink, x - 1, h - 7 + (n === 1 ? 2 : 0), 7, 7)
        d('#a85c50', x, h - 5, 6, 2)
        d('#ed965b', x, h - 5, 5, 1)
        d('#472a3c', x, h - 2, 2, 2)
        d('#472a3c', x + 4, h - 2, 2, 2)
      }
    for (const x of [66, 77]) {
      d(ink, x - 5, h - 9, 11, 9)
      d('#2f6f70', x - 4, h - 8, 9, 6)
      d('#5fb7a2', x - 4, h - 8, 9, 1)
      for (const u of [-4, -1, 2]) disk('#5fb7a2', x + u + 1, h - 3, 1)
    }
  },
})

// A clock with one hand. It has never shown the hour: it shows how many marks stand in the pool.
const face = decor({
  w: 36,
  h: 36,
  layer: -4,
  paint({ d, disk }) {
    disk(ink, 18, 18, 17)
    disk(brass.light, 18, 18, 16)
    d(brass.rim, 12, 3, 12, 1)
    disk('#0d2833', 18, 18, 13)
    disk('#c9d9cc', 18, 18, 12)
    for (let n = 0; n < 5; n++) {
      const a = -2.2 + n * 1.1
      disk(n ? '#1f5c5f' : '#a45658', 18 + Math.sin(a) * 9, 18 - Math.cos(a) * 9, 1)
    }
  },
  live(it, b) {
    const a = -2.2 + markOf(it.land, 'b') * 1.1
    const [x, y] = [Math.round(it.x) - 1, Math.round(it.y) - 19]
    b.line(ink, x, y, x + Math.sin(a) * 8, y - Math.cos(a) * 8, 2)
    b.d('#a45658', x, y, 2, 2)
  },
})

// Suitcases on a brass trolley. The labels have run.
const trolley = decor({
  w: 66,
  h: 52,
  paint({ d, disk }, w, h) {
    for (const x of [3, w - 6]) {
      d(ink, x - 1, 1, 5, h - 7)
      d(brass.light, x, 2, 3, h - 9)
      d(brass.rim, x, 2, 1, h - 9)
    }
    d(ink, 3, 0, w - 6, 5)
    d(brass.rim, 4, 1, w - 8, 2)
    const bag = (x, y, wide, high, tone, light) => {
      d(ink, x - 1, y - 1, wide + 2, high + 2)
      d(tone, x, y, wide, high)
      d(light, x, y, wide, 2)
      d(ink, x + wide / 2 - 4, y - 4, 8, 4)
      d(tone, x + wide / 2 - 3, y - 3, 6, 1)
      for (const u of [6, wide - 9]) d(light, x + u, y, 2, high)
      d('#dfe3d0', x + wide / 2 - 2, y + high / 2, 7, 4)
      d('#7d97a0', x + wide / 2, y + high / 2 + 2, 4, 2)
    }
    bag(9, 27, 46, 15, '#5d3560', '#8b5a7d')
    bag(14, 13, 30, 11, '#2f6167', '#79b8a8')
    // An umbrella that was too long for all of them.
    d(ink, 46, 12, 4, 15)
    d('#c57351', 47, 13, 2, 13)
    d(ink, 0, h - 10, w, 5)
    d(brass.body, 1, h - 9, w - 2, 3)
    d(brass.rim, 1, h - 9, w - 2, 1)
    for (const x of [10, w - 11]) {
      disk(ink, x, h - 4, 4)
      disk(iron.rim, x, h - 4, 2)
    }
  },
})

// A palm that has got nothing but steam for forty years, and likes it.
const palm = decor({
  w: 62,
  h: 74,
  paint({ d, line }, w, h) {
    const x = w / 2
    for (const [u, v, bend] of [
      [-27, 22, 16],
      [-20, 4, 12],
      [25, 18, 15],
      [19, 2, 11],
      [-5, -4, 5],
    ]) {
      for (let n = 0; n <= 20; n++) {
        const k = n / 20
        const [a, y] = [x + u * k, h - 30 - 26 * k + (v - 6) * k * k + bend * k * k * 0.4]
        const leaf = 7 * Math.sin(k * Math.PI)
        d('#0f3a41', a - 1, y, 3, leaf + 2)
        d(n % 3 ? '#2f7f7a' : '#1f5c5f', a, y, 2, leaf)
        d('#5fb7a2', a, y - 1, 2, 1)
      }
    }
    line('#472a3c', x, h - 18, x, h - 32, 3)
    d(ink, x - 12, h - 20, 25, 6)
    d(brass.light, x - 11, h - 19, 23, 4)
    d(brass.rim, x - 11, h - 19, 23, 1)
    for (let v = 0; v < 14; v++) {
      const half = 10 - v * 0.25
      d(ink, x - half - 1, h - 14 + v, 2 * half + 3, 1)
      d(v === 5 || v === 6 ? '#cfeadb' : '#1f5c5f', x - half, h - 14 + v, 2 * half + 1, 1)
    }
    d('#2f7f7a', x - 8, h - 13, 3, 11)
  },
})

// The chair of whoever looked after the model. The cushion still has a hollow in it.
const seat = decor({
  w: 30,
  h: 44,
  paint({ d }, w, h) {
    d(ink, 3, 0, 7, h)
    d(wood.body, 4, 1, 5, h - 1)
    d(wood.rim, 4, 1, 1, h - 1)
    d(ink, 3, 0, 9, 3)
    d(brass.rim, 4, 1, 6, 1)
    d(ink, 3, h - 21, 24, 6)
    d(wood.light, 4, h - 20, 22, 3)
    for (const x of [22]) {
      d(ink, x - 1, h - 16, 5, 16)
      d(wood.body, x, h - 16, 3, 15)
    }
    d(ink, 5, h - 27, 22, 7)
    d('#a45658', 6, h - 26, 20, 5)
    d('#c4848c', 6, h - 26, 6, 1)
    d('#c4848c', 20, h - 26, 6, 1)
    d('#7a3f4c', 12, h - 26, 8, 1)
  },
})

// A coat nobody has fetched. It has kept the shape of its owner, and its left sleeve points to the table.
const coat = decor({
  w: 34,
  h: 66,
  paint({ d, disk }, w, h) {
    const x = w / 2
    d(ink, x - 2, 2, 5, h - 3)
    d(wood.light, x - 1, 3, 3, h - 5)
    d(ink, x - 9, h - 4, 19, 4)
    d(wood.body, x - 8, h - 3, 17, 2)
    // Its hat, on top.
    d(ink, x - 9, 7, 19, 4)
    d(ink, x - 5, 1, 11, 7)
    d('#3b3558', x - 4, 2, 9, 7)
    d('#a45658', x - 4, 6, 9, 2)
    d('#555073', x - 8, 8, 17, 1)
    for (let v = 0; v < 38; v++) {
      const half = 7 + v * 0.11
      d(ink, x - half - 1, 14 + v, 2 * half + 3, 1)
      d('#3b3558', x - half, 14 + v, 2 * half + 1, 1)
      d('#555073', x - half + 1, 14 + v, 2, 1)
      if (v > 5) d('#25213f', x, 14 + v, 1, 1)
    }
    d('#555073', x - 5, 14, 4, 8)
    d('#555073', x + 2, 14, 4, 8)
    for (const v of [26, 33, 40]) d(brass.rim, x + 3, v, 1, 2)
    for (let v = 0; v < 20; v++) {
      d(ink, x - 9 - v * 0.45, 17 + v, 6, 1)
      d('#3b3558', x - 8 - v * 0.45, 17 + v, 4, 1)
    }
    disk('#25213f', x + 6, 35, 2, 1)
  },
})

const carpet = (wide) =>
  decor({
    w: wide,
    h: 4,
    layer: -5,
    paint({ d }) {
      d('#472444', 0, 1, wide, 3)
      d('#8a3f5a', 3, 1, wide - 6, 2)
      for (let x = 8; x < wide - 10; x += 14) d('#ed965b', x, 1, 6, 1)
      for (let x = 0; x < 3; x++) for (const u of [x, wide - 1 - x]) d('#ffcc87', u, x % 2 ? 2 : 1, 1, 2)
    },
  })

// Four small pictures in brass: a house beside a lake, the same with a chimney under it, the same without the
// house, the lake.
const views = decor({
  w: 58,
  h: 40,
  layer: -4,
  paint({ d }) {
    for (let n = 0; n < 4; n++) {
      const [x, y] = [(n % 2) * 30 + 1, n > 1 ? 21 : 1]
      d(ink, x, y, 27, 18)
      d(brass.light, x + 1, y + 1, 25, 16)
      d(brass.rim, x + 1, y + 1, 25, 1)
      d('#8f97c4', x + 3, y + 3, 21, 12)
      d('#cfd3e8', x + 3, y + 3, 21, 3)
      d('#2f7f97', x + 3, y + 10, 21, 5)
      d('#7fd0cf', x + 3, y + 10, 21, 1)
      if (n < 2) {
        d('#3b3558', x + 11, y + 7, 7, 3)
        d('#a45658', x + 10, y + 6, 9, 1)
      }
      if (n === 1 || n === 2) d('#0e2437', x + 13, y + 11, 2, 4)
      if (n === 1 || n === 2) d('#0e2437', x + 9, y + 13, 10, 2)
      if (n === 2) d('#ffcc87', x + 11, y + 13, 2, 1)
    }
  },
})

// Umbrellas that have come in because of the rain in here. All of them have holes.
const stand = decor({
  w: 34,
  h: 54,
  paint({ d, line }, w, h) {
    const lean = /** @type {any[]} */ ([[8, 4, '#a45658', '#d98a7c'], [15, 0, '#2f6f70', '#79b8a8'], [22, 6, '#5d3560', '#9a6b90'], [27, 3, '#c98446', '#ffcc87']]) // prettier-ignore
    for (const [n, [x, y, tone, light]] of lean.entries()) {
      const to = 12 + n * 4
      line(ink, x, y, to, h - 12, 2)
      for (let v = 10; v < 34; v++) {
        const k = v / (h - 12 - y)
        const u = x + (to - x) * k
        const half = 1 + (v - 10) / 7
        d(ink, u - half, y + v, 2 * half + 2, 1)
        d(tone, u - half + 1, y + v, 2 * half, 1)
        d(light, u - half + 1, y + v, 1, 1)
      }
      d(brass.rim, x - 2, y, 5, 2)
      d('#0a1a26', x + (to - x) * 0.5, y + 22, 2, 3)
    }
    d(ink, 7, h - 22, 21, 22)
    for (let x = 8; x < 27; x += 4) d(brass.light, x, h - 21, 2, 20)
    for (const v of [22, 13, 3]) d(brass.rim, 8, h - v, 19, 2)
  },
})

// Pails under the leaks, one full, one that is the wrong place by a hand.
const pails = decor({
  w: 54,
  h: 20,
  paint({ d }, w, h) {
    const pail = (x, wide, high, c, level) => {
      for (let v = 0; v < high; v++) {
        const in_ = (v / high) * 2
        d(ink, x + in_ - 1, h - high + v, wide - 2 * in_ + 2, 1)
        d(c.body, x + in_, h - high + v, wide - 2 * in_, 1)
        d(c.rim, x + in_, h - high + v, 2, 1)
      }
      d(c.rim, x - 1, h - high, wide + 2, 1)
      if (level) d('#5fb7c6', x + 1, h - high + 1, wide - 2, 1)
    }
    pail(3, 15, 15, iron, true)
    pail(23, 12, 11, brass, true)
    d(ink, 42, h - 9, 9, 9)
    d('#cfeadb', 43, h - 8, 7, 7)
    d('#4f9c92', 43, h - 4, 7, 1)
  },
})

// Coal in a scuttle, a shovel, and a cushion with grey hairs on it where it is warmest.
const scuttle = decor({
  w: 40,
  h: 46,
  paint({ d, disk, line }, w, h) {
    line(ink, 33, 2, 26, h - 8, 4)
    line(wood.light, 34, 3, 27, h - 10, 2)
    d(ink, 29, 0, 10, 4)
    d(wood.rim, 30, 1, 8, 1)
    d(ink, 21, h - 13, 10, 13)
    d(iron.light, 22, h - 12, 8, 11)
    d(iron.rim, 22, h - 12, 2, 11)
    for (const [x, y, r] of [
      [7, 16, 4],
      [13, 19, 5],
      [18, 15, 4],
    ]) {
      disk(ink, x, h - y, r + 1)
      disk('#2b2438', x, h - y, r)
      d('#6b6480', x - 2, h - y - r + 1, 3, 1)
    }
    for (let v = 0; v < 14; v++) {
      d(ink, 1 + v * 0.3, h - 14 + v, 22 - v * 0.6, 1)
      d(brass.body, 2 + v * 0.3, h - 14 + v, 20 - v * 0.6, 1)
      d(brass.rim, 3 + v * 0.3, h - 14 + v, 2, 1)
    }
  },
})
const cushion = decor({
  w: 34,
  h: 10,
  paint({ d }, w, h) {
    d(ink, 1, h - 7, w - 2, 7)
    d(ink, 3, h - 9, w - 6, 3)
    d('#a45658', 2, h - 6, w - 4, 5)
    d('#c4848c', 4, h - 8, 7, 2)
    d('#c4848c', w - 11, h - 8, 7, 2)
    d('#7a3f4c', 11, h - 7, w - 22, 2)
    for (const x of [6, 15, 19, 27]) d('#b3c6c3', x, h - 5 + (x % 3), 2, 1)
    d('#ffcc87', 0, h - 4, 2, 3)
    d('#ffcc87', w - 2, h - 4, 2, 3)
  },
})

const thing = (kind, w, h, more = {}) => ({ kind, w, h, ...more })
export const upstairs = [
  at(13, 12, thing(hooks, 58, 40, { ...wall, dx: 16 })),
  at(6, 15, thing(clogs, 84, 11)),
  at(58, 4, thing(face, 36, 36, wall)),
  at(114, 15, thing(trolley, 66, 52)),
  at(118, 15, thing(palm, 62, 74)),
  at(139, 13, thing(carpet(496), 496, 4, { free: true })),
  at(156, 13, thing(seat, 30, 44)),
  at(158, 13, thing(coat, 34, 66, { dx: 8 })),
  at(157, 11, thing(views, 58, 40, { ...wall, dx: 8, dy: -8 })),
  at(164, 13, thing(stand, 34, 54)),
  at(24, 35, thing(scuttle, 40, 46)),
  at(21, 35, thing(cushion, 34, 10)),
  at(65, 35, thing(palm, 62, 74)),
  at(183, 13, thing(pails, 54, 20)),
]
