import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { pulse } from '../parts/pulse.js'
import { brass, iron } from '../pieces/metal.js'

// Down where the work is done, and where Ren lives.
const R = Math.round
const wood = { dark: '#472a3c', body: '#6d3945', light: '#9f514b', rim: '#ed965b' }

// Every spanner has its outline on the board. One is out, and one outline belongs to nothing that is made.
const spanners = decor({
  w: 66,
  h: 48,
  layer: -4,
  paint({ d, disk }, w, h) {
    d(ink, 0, 0, w, h)
    d('#4a2c44', 1, 1, w - 2, h - 2)
    d(brass.rim, 1, 1, w - 2, 1)
    d(brass.dark, 1, h - 3, w - 2, 2)
    const spanner = (x, y, long, c, edge) => {
      if (edge) disk(edge, x, y, 5)
      disk(c, x, y, 4)
      d('#4a2c44', x - 1, y - 5, 3, 5)
      if (edge) d(edge, x - 2, y + 3, 5, long + 1)
      d(c, x - 1, y + 3, 3, long)
      if (c === iron.rim) d('#b3c6c3', x - 1, y + 3, 1, long)
    }
    for (let n = 0; n < 5; n++) spanner(9 + n * 10, 10, 26 - n * 4, n === 3 ? '#2b1d33' : iron.rim, ink)
    // The odd one: three handles.
    disk('#2b1d33', 56, 12, 4)
    for (const [u, v] of [[-4, 12], [0, 18], [4, 12]]) for (let k = 0; k < v; k++) d('#2b1d33', 56 + (u * k) / v, 14 + k, 2, 1) // prettier-ignore
    // Rags on a nail.
    d(ink, 44, 32, 13, 12)
    d('#c4848c', 45, 33, 11, 10)
    d('#8b5a7d', 49, 34, 1, 9)
  },
})

const buoy = decor({
  w: 34,
  h: 40,
  layer: -4,
  paint({ d, disk }) {
    d(ink, 15, 0, 4, 6)
    d(brass.rim, 16, 0, 2, 4)
    disk(ink, 17, 22, 16)
    disk('#e6eee6', 17, 22, 15)
    for (const [x, y] of [[12, 7], [12, 32], [2, 17], [27, 17]]) d('#a45658', x, y, x === 12 ? 10 : 5, x === 12 ? 5 : 10) // prettier-ignore
    disk(ink, 17, 22, 9)
    disk('#142a40', 17, 22, 8)
    d('#fff3e6', 8, 11, 8, 1)
  },
})
const coil = decor({
  w: 28,
  h: 38,
  layer: -4,
  paint({ d, disk }) {
    d(ink, 12, 0, 5, 7)
    d(iron.rim, 13, 1, 3, 5)
    for (const [r, tone] of /** @type {any[]} */ ([[13, ink], [12, '#a8794a'], [10, '#6d4a3a'], [9, '#c98446'], [7, '#6d4a3a'], [6, ink], [5, '#142a40']])) disk(tone, 14, 20, r, r * 1.15) // prettier-ignore
    d(ink, 20, 27, 4, 11)
    d('#c98446', 21, 27, 2, 10)
  },
})

// Plugs on hooks, from a bath for a bird to a bath for a newt. They swing when water goes by under them.
const plugs = {
  layer: -4,
  paint(it, { d, disk }, w) {
    const [x, y] = [R(it.x - it.w / 2), R(it.y - it.h)]
    d(ink, x, y, it.w, 5)
    d(brass.light, x + 1, y + 1, it.w - 2, 3)
    d(brass.rim, x + 1, y + 1, it.w - 2, 1)
    // Slung from the capitals behind the lift chain.
    for (const u of [x+5,x+it.w-6]){
      d(ink,u-2,y-38,5,39)
      d(iron.body,u-1,y-37,3,38)
      d(iron.rim,u-1,y-37,1,37)
      d(ink,u-4,y-40,9,6)
      d(iron.body,u-3,y-39,7,4)
      disk(brass.rim,u,y-37,1)
      disk(brass.rim,u,y+2,1)
    }
    const swing = w.reduced ? 0 : 3 * pulse(it.land, w, 0.8)
    for (let n = 0; n < 6; n++) {
      const [u, r] = [x + 7 + n * 14 + n * n * 0.9, 2 + n * 1.5]
      const long = 7 + (n % 3) * 3
      const off = swing * Math.sin(w.time * 3.4 + n * 0.9)
      for (let v = 0; v < long; v += 2) d(iron.rim, u + (off * v) / long, y + 5 + v)
      const [a, b] = [R(u + off), R(y + 5 + long)]
      d(ink, a - r - 1, b - 1, 2 * r + 3, r + 4)
      d(n === 3 ? '#a45658' : '#3a4a58', a - r, b, 2 * r + 1, r + 2)
      d(n === 3 ? '#d98a7c' : '#6d8799', a - r, b, 2 * r + 1, 1)
      disk(brass.rim, a, b - 1, 1)
    }
  },
}

const baskets = decor({
  w: 66,
  h: 34,
  paint({ d, disk }, w, h) {
    const basket = (x, wide, high) => {
      d(ink, x - 1, h - high - 1, wide + 2, high + 1)
      for (let v = 0; v < high; v += 3)
        for (let u = 0; u < wide; u += 4) d((u / 4 + v / 3) % 2 ? '#8a5a3a' : '#c98446', x + u, h - high + v, Math.min(4, wide - u), 3) // prettier-ignore
      d('#ffcc87', x, h - high, wide, 1)
    }
    for (const [x, y, r, tone, light] of /** @type {any[]} */ ([
      [14, 20, 9, '#e6eee6', '#ffffff'],
      [24, 19, 7, '#c4848c', '#e3b0a8'],
      [8, 18, 6, '#8fb8a8', '#cfeadb'],
    ])) {
      // prettier-ignore
      disk(ink, x, h - y, r + 1, r)
      disk(tone, x, h - y, r, r - 1)
      d(light, x - r / 2, h - y - r + 2, r, 1)
    }
    basket(3, 30, 18)
    // A pile of folded ones, sorted by colour, but for one.
    for (let n = 0; n < 6; n++) {
      const y = h - 5 - n * 4
      d(ink, 40, y - 1, 24, 6)
      d(n === 4 ? '#c57351' : n % 2 ? '#e6eee6' : '#c9d9cc', 41, y, 22, 4)
      d('#ffffff', 41, y, 22, 1)
    }
  },
})

// An anchor that has been given an easier life.
const anchor = decor({
  w: 44,
  h: 58,
  paint({ d, disk }, w, h) {
    const x = w / 2
    d(ink, x - 3, 8, 7, h - 12)
    d(iron.light, x - 2, 9, 5, h - 14)
    d(iron.rim, x - 2, 9, 1, h - 14)
    disk(ink, x, 7, 6)
    disk(iron.light, x, 7, 5)
    disk('#0d1f38', x, 7, 2)
    d(ink, x - 14, 14, 29, 6)
    d(wood.light, x - 13, 15, 27, 4)
    d(wood.rim, x - 13, 15, 27, 1)
    for (let n = -20; n <= 20; n++) {
      const y = h - 5 - (n * n) / 24
      d(ink, x + n, y - 2, 1, 7)
      d(iron.light, x + n, y - 1, 1, 4)
      d(iron.rim, x + n, y - 1, 1, 1)
    }
    // A sou'wester on one arm, a scarf on the other.
    d(ink, x - 21, 9, 18, 5)
    d(ink, x - 17, 4, 10, 6)
    d('#c98446', x - 16, 5, 8, 6)
    d('#ffcc87', x - 20, 10, 16, 2)
    d(ink, x + 8, 13, 7, 25)
    for (let v = 0; v < 23; v++) d(v % 8 < 4 ? '#a45658' : '#e8c59a', x + 9, 14 + v, 5, 1)
  },
})

const shells = decor({
  w: 76,
  h: 12,
  paint({ d, disk }, w, h) {
    for (const [x, r, tone, light] of /** @type {any[]} */ ([
      [8, 5, '#c4848c', '#f0d0c4'],
      [27, 4, '#93b3ab', '#e6eee6'],
      [44, 6, '#c98446', '#ffdc9a'],
      [66, 4, '#8f97c4', '#dfe3f2'],
    ])) {
      // prettier-ignore
      for (let v = 0; v < r + 2; v++) {
        const half = Math.sqrt(1 - (v / (r + 2.4)) ** 2) * r
        d(ink, x - half - 1, h - 1 - v, 2 * half + 3, 1)
        d(tone, x - half, h - 1 - v, 2 * half + 1, 1)
      }
      for (let u = -r + 1; u < r; u += 2)
        d(light, x + u, h - r + (Math.abs(u) >> 1), 1, r - (Math.abs(u) >> 1) - 1)
      d(ink, x - r, h - 1, 2 * r + 1, 1)
    }
    disk('#e6eee6', 55, h - 2, 1)
  },
})

// On dry days it hangs between two oars: a striped suit, a sock, and one glove with four fingers.
const washing = {
  layer: -4,
  paint(it, { d }, w) {
    if (it.land.kept.w > 0 || w.levelAt(it.x, it.y - 6) !== null) return
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-50, 50]) {
      d(ink, x + u - 2, y - 58, 5, 58)
      d(wood.light, x + u - 1, y - 57, 3, 57)
      d(ink, x + u - 5, y - 70, 11, 18)
      d(wood.light, x + u - 4, y - 69, 9, 16)
      d(wood.rim, x + u - 4, y - 69, 2, 16)
    }
    const line = (u) => R(y - 50 + 7 * (1 - (u / 50) ** 2))
    for (let u = -48; u < 49; u++) d('#b3c6c3', x + u, line(u))
    const t = w.reduced ? 0 : w.time
    const hangs = (u, wide, high, tones, n) => {
      for (let v = 0; v < high; v++) {
        const off = R((v / high) * 2 * Math.sin(t * 1.1 + n * 2))
        d(ink, x + u + off - 1, line(u) + v, wide + 2, 1)
        d(tones[(v >> 2) % tones.length], x + u + off, line(u) + v, wide, 1)
      }
      d(ink, x + u - 1, line(u) + high, wide + 2, 1)
      for (const k of [1, wide - 3]) d('#ed965b', x + u + k, line(u) - 2, 2, 5)
    }
    hangs(-34, 16, 26, ['#e6eee6', '#5a86b8'], 0)
    hangs(-8, 7, 17, ['#a45658', '#a45658', '#e8c59a'], 1)
    hangs(12, 16, 10, ['#4f9c92'], 2)
    for (let n = 0; n < 4; n++) {
      const off = R(2 * Math.sin(t * 1.1 + 4))
      d(ink, x + 11 + n * 5 + off, line(12) + 10, 4, 10 - (n % 3))
      d('#4f9c92', x + 12 + n * 5 + off, line(12) + 9, 2, 9 - (n % 3))
    }
  },
}

const wall = { free: true }
export const below = [
  at(193, 50, { kind: spanners, w: 66, h: 48, ...wall }),
  at(167, 65, { kind: buoy, w: 34, h: 40, ...wall }),
  at(191, 65, { kind: coil, w: 28, h: 38, ...wall }),
  at(100, 71, { kind: plugs, w: 108, h: 34, ...wall, dx: 8 }),
  at(28, 71, { kind: baskets, w: 66, h: 34 }),
  at(157, 73, { kind: anchor, w: 44, h: 58 }),
  at(126, 73, { kind: shells, w: 76, h: 12 }),
  at(130, 73, { kind: washing, w: 110, h: 72, free: true }),
]
