import { speck } from '../../kit/paint/raster.js'
import { window } from '../../kit/parts/lamps/window.js'
import { at } from '../../kit/place.js'
import { brass, dim, ink, iron, piece, slab, today, wood } from './piece.js'

// The bath, and what lies along the Lower Lane.

// ---- the bath

// Two cabins to change in. Somebody has left a hat.
function cabins({ d }, w, h) {
  for (const [n, u] of [2, 34].entries()) {
    d(ink, u - 1, 3, 31, h - 3)
    for (let x = 0; x < 29; x++)
      for (let y = 5; y < h; y++) d(Math.floor(x / 5) % 2 ? '#46587c' : '#8d9fb0', u + x, y)
    for (let i = 0; i < 5; i++) d(ink, u + 9 + i * 2, 13 + (i % 2), 2, 5)
    d(ink, u - 2, 1, 33, 4)
    d(n ? '#8a4a5b' : '#5f7478', u - 1, 1, 31, 3)
    d(ink, u + 24, 26, 2, 4)
    d('#232f5c', u, h - 6, 29, 6)
  }
  d(ink, 68, 14, 5, 3)
  d(brass[3], 68, 15, 4, 1)
  d(ink, 63, 18, 14, 4)
  d(wood[2], 64, 18, 12, 3)
  d(ink, 66, 14, 8, 5)
  d(wood[3], 67, 15, 6, 4)
}

// Under the water a pane in the floor, and somebody left the light on.
function pane({ d }, w, h) {
  d(ink, 0, 0, w, h)
  d('#ed965b', 2, 2, w - 4, h - 4)
  d('#ffe29c', 4, 3, w - 9, h - 8)
  d(ink, w >> 1, 0, 1, h)
  for (let i = 0; i < 5; i++) d('#fff3bb', 6 + i, h - 5 - i, 2)
  d('#6f9fb4', 0, 0, w, 1)
}

// ---- the lane

// The well of the old street comes out of the roof, and its bucket has nothing to go down for.
function well({ d, line }, w, h) {
  const mid = w / 2
  d('#a9a0bd', mid, 0, 1, h - 19)
  for (let y = 1; y < h - 20; y += 4) d('#6f6680', mid - 1, y, 3, 2)
  line(ink, mid - 8, h - 15, mid, h - 21, 2)
  line(ink, mid + 8, h - 15, mid, h - 21, 2)
  slab({ d }, mid - 9, h - 15, 18, 13, wood)
  d(iron[2], mid - 9, h - 12, 18, 2)
  d(iron[2], mid - 8, h - 5, 16, 2)
}

// ---- Number 9

/**
 * Under the window is where she jumps for the old balcony, and in the air E has to mean her screen. So whatever
 * answers here does it only while she stands.
 */
const fromTheGround = (thing) => ({
  ...thing,
  kind: { ...thing.kind, prompt: (it, w) => (w.hero.ground ? thing.kind.prompt(it, w) : null) },
})

function kitchen({ d, line }, w, h) {
  // A dresser with plates, a table, a stove with something on it.
  slab({ d }, 2, h - 30, 38, 28, wood)
  for (const u of [5, 22]) slab({ d }, u, h - 25, 15, 20, ['', wood[1], wood[1], wood[2]])
  d(ink, 2, h - 66, 38, 3)
  d(ink, 2, h - 50, 38, 3)
  for (const v of [66, 50]) {
    d(wood[2], 3, h - v, 36, 2)
    for (let u = 6; u < 36; u += 8) {
      d(ink, u - 1, h - v - 9, 8, 9)
      d(['#a9a0bd', '#8d9fb0', '#cfc5d2', '#a9626a'][(u >> 3) % 4], u, h - v - 8, 6, 8)
      d('#6c628a', u + 2, h - v - 6, 2, 4)
    }
  }
  slab({ d }, w - 44, h - 30, 34, 28, iron)
  slab({ d }, w - 39, h - 22, 18, 13, ['', '#c5553f', '#ed965b', '#ffcc87'])
  for (const u of [33, 28]) d(ink, w - u, h - 22, 1, 13)
  d(ink, w - 16, 0, 9, h - 30)
  d(iron[1], w - 15, 0, 7, h - 31)
  d(iron[2], w - 15, 0, 2, h - 31)
  d(ink, w - 41, h - 42, 20, 11)
  d('#8a4a5b', w - 40, h - 41, 18, 9)
  d('#b8645f', w - 40, h - 41, 18, 2)
  d(ink, w - 43, h - 38, 24, 2)
  line('#cfc5d2', w - 26, h - 43, w - 20, h - 50, 1)
}

// ---- Number 10

// Sixty lamps, and hardly one like the other. None of them burns.
const metal = ['#5d5680', '#8a5236', '#5f7478', '#694459']
function unlit({ d, disk }, x, y, n) {
  const body = metal[n % 4]
  const kind = Math.floor(speck(n, 4, 8) * 5)
  if (kind === 0) {
    d(ink, x - 5, y - 19, 11, 19)
    d(body, x - 4, y - 4, 9, 4)
    d('#34345c', x - 3, y - 14, 7, 10)
    d('#6c7096', x - 2, y - 13, 1, 6)
    d(body, x - 4, y - 17, 9, 3)
  } else if (kind === 1) {
    d(ink, x - 2, y - 12, 4, 12)
    d(body, x - 1, y - 12, 2, 11)
    d(ink, x - 6, y - 2, 12, 2)
    for (let v = 0; v < 9; v++) d(v ? '#7a5f74' : ink, x - 3 - (v >> 1), y - 21 + v, 7 + 2 * (v >> 1))
  } else if (kind === 2) {
    disk(ink, x, y - 13, 6)
    disk('#4b4d78', x, y - 13, 5)
    d('#8d9fb0', x - 3, y - 16, 2, 2)
    d(ink, x - 5, y - 7, 10, 7)
    d(body, x - 4, y - 6, 8, 5)
  } else if (kind === 3) {
    d(ink, x - 4, y - 15, 9, 15)
    d('#cfc5d2', x - 2, y - 11, 4, 8)
    d(body, x - 4, y - 3, 9, 3)
    d(ink, x - 1, y - 13, 1, 3)
  } else {
    d(ink, x - 6, y - 11, 13, 11)
    d(body, x - 5, y - 10, 11, 9)
    disk('#34345c', x + 2, y - 6, 3)
    d(ink, x - 3, y - 14, 6, 2)
  }
}

/** `boards` are the heights of all its shelves, `strong` of those she stands on. */
function shelves(h, boards, strong) {
  return (b, w) => {
    const { d } = b
    d('#241d3d', 3, 4, w - 6, h - 4)
    for (let u = 12; u < w - 4; u += 13) d('#2c2447', u, 4, 1, h - 4)
    for (const [i, v] of boards.entries()) {
      const bears = strong.includes(v)
      d(ink, 3, v - 1, w - 6, 7)
      d(bears ? '#a55d50' : dim[2], 3, v, w - 6, bears ? 5 : 3)
      d(bears ? '#ffdcae' : dim[3], 3, v, w - 6, bears ? 2 : 1)
      for (let u = 13; u < w - 8; u += 15) {
        const n = i * 11 + Math.round(u / 15) + w
        if (speck(n, 2, 4) > 0.13) unlit(b, u + Math.round(speck(n, 1, 4) * 3), v - 1, n)
      }
    }
    for (const u of [0, w - 5]) {
      d(ink, u, 0, 5, h)
      d(dim[2], u + 1, 1, 3, h)
      d(dim[4], u + 1, 1, 1, h)
    }
  }
}

function hooks(b) {
  const { d } = b
  for (let n = 0; n < 7; n++) {
    const x = 9 + n * 17
    const long = 12 + Math.round(speck(n, 7, 2) * 26)
    d('#6f6680', x, 0, 1, long)
    d(ink, x - 2, 0, 5, 2)
    for (let v = 0; v < 12; v++) {
      const half = Math.round(n % 3 ? 6 * Math.sin(((v + 1) / 13) * Math.PI) : 1 + v / 2)
      d(ink, x - half - 1, long + v, 2 * half + 3)
      d(v % 4 === 3 ? '#4b2f47' : metal[(n + 1) % 4], x - half, long + v, 2 * half + 1)
      d('#8d82a6', x - half + 1, long + v, 1)
    }
  }
}

function counter({ d }, w, h) {
  slab({ d }, 1, 4, w - 2, h - 4, wood)
  d(ink, 0, 0, w, 5)
  d(wood[3], 0, 1, w, 3)
  for (let u = 5; u + 13 < w; u += 15) {
    d(ink, u - 1, 8, 14, h - 13)
    d('#34345c', u, 9, 12, h - 15)
    d('#6c7096', u + 2, 11, 1, 6)
  }
}

export const lane = [
  // The bath
  piece(36, 40, 46, 44, cabins, today),
  piece(24, 25, 59, 16, pane, {
    ...today,
    light: { y: -14, radius: 58, color: 0xffb070, hot: false },
  }),
  // The lane
  piece(83, 84, 49, 96, well, today),
  at(97, 53, fromTheGround(window({ who: null, w: 26, h: 30, dx: 8, free: true, era: 'now' }))),
  piece(106, 116, 50, 80, kitchen, today),
  // The lamp shop
  piece(126, 132, 56, 164, shelves(164, [20, 68, 116, 164], [20, 116]), { out: 2 }),
  piece(134, 141, 56, 116, shelves(116, [20, 68, 116], [20]), { out: 2 }),
  piece(134, 141, 46, 64, hooks),
  piece(127, 130, 56, 26, counter),
]
