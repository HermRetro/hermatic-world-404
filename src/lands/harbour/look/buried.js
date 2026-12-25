import { ink } from '../../../art/brush.js'
import { painter } from './stands.js'

// What lies in the rock. High up the puffins live in it: rooms as high as a loaf of bread, with a passage to the
// grass. In the middle it holds what the harbour has lost, and far down, where the sea once stood, what the sea has
// lost. All of it is as dark as the rock around it, only the little rooms have a light.
const R = Math.round
const [deep, dim, soft, pale] = ['#0e1429', '#232d54', '#33406b', '#4d5b88']

// A stroke of things that have long been stone: a dark seam, and light on its upper side.
const bone = (b, x, y, X, Y, thick = 3) => {
  b.line(deep, x - 1, y - 1, X - 1, Y - 1, thick + 2)
  b.line(soft, x, y, X, Y, thick)
  b.line(pale, x, y, X, Y, 1)
}
const arc = (b, x, y, r, from, to, thick, tall = r) => {
  const steps = Math.max(4, R((Math.abs(to - from) * Math.max(r, tall)) / 9))
  const spot = (n) => {
    const a = from + ((to - from) * n) / steps
    return [x + Math.cos(a) * r, y + Math.sin(a) * tall]
  }
  for (let n = 0; n < steps; n++)
    bone(
      b,
      .../** @type {[number, number]} */ (spot(n)),
      .../** @type {[number, number]} */ (spot(n + 1)),
      thick,
    )
}

// ---- the puffins' rooms
const warm = ['#1d1a30', '#46303f', '#7a4a4c', '#ffcc87']

/** One room; `way` is where its passage goes, `rise` how many pixels up to the grass. */
const room =
  (what, { way = 1, rise = 40, wide = 30 } = {}) =>
  (b, x, y) => {
    const foot = y + 12
    // The passage first: the room is dug over its end.
    for (let v = 0; v < rise; v++) {
      const X = R(x + way * (wide / 2 - 3 + 14 * Math.sin((v / rise) * 1.7)))
      b.d(deep, X - 4, foot - 8 - v, 9, 1)
      b.d(warm[0], X - 3, foot - 8 - v, 7, 1)
      if (v % 6 === 3) b.d('#33284a', X - 3, foot - 8 - v, 7, 1)
    }
    for (let v = 0; v < 17; v++) {
      const half = R((wide / 2) * Math.min(1, 0.55 + Math.sqrt(v / 17) * 0.6))
      b.d(deep, x - half - 1, foot - 17 + v, 2 * half + 2, 1)
      b.d(v < 5 ? warm[0] : warm[1], x - half, foot - 17 + v, 2 * half, 1)
    }
    b.d(warm[2], x - wide / 2, foot, wide, 1)
    // Its light hangs in the middle.
    b.disk('#6a4242', x, foot - 10, 6, 5)
    b.d(warm[3], x - 1, foot - 12, 3, 3)
    furnish[what](b, x, foot, wide / 2)
  }
const furnish = {
  bed(b, x, y, half) {
    b.d('#9f514b', x - half + 3, y - 4, 13, 4)
    b.d('#ead9b4', x - half + 3, y - 6, 4, 3)
    b.d('#e17c50', x - half + 7, y - 5, 9, 2)
    b.d('#6d3945', x - half + 2, y - 8, 1, 8)
  },
  table(b, x, y) {
    b.d('#9f514b', x - 11, y - 6, 12, 1)
    for (const u of [-10, -1]) b.d('#6d3945', x + u, y - 5, 1, 5)
    b.d('#ead9b4', x - 7, y - 9, 4, 3)
    b.d('#ead9b4', x - 3, y - 8, 1, 1)
  },
  socks(b, x, y, half) {
    b.d('#8a5a4c', x - half + 4, y - 13, 2 * half - 8, 1)
    for (const [u, tone] of [
      [-9, '#e17c50'],
      [-4, '#ead9b4'],
      [5, '#2f7f97'],
    ]) {
      b.d(tone, x + Number(u), y - 12, 2, 4)
      b.d(tone, x + Number(u), y - 8, 3, 1)
    }
  },
  books(b, x, y, half) {
    for (const [n, tone] of ['#2f7f97', '#9f514b', '#ead9b4', '#7a3344', '#2f7f97', '#c57351'].entries())
      b.d(tone, x - half + 4 + n * 2, y - 5 - (n % 3), 2, 5 + (n % 3))
  },
  flag(b, x, y) {
    b.d('#6d3945', x - 9, y - 13, 1, 13)
    b.d('#ead9b4', x - 8, y - 13, 7, 5)
    b.d(ink, x - 5, y - 11, 1, 1)
  },
}

// ---- what the harbour has lost
function anchor(b, x, y) {
  bone(b, x, y - 44, x, y + 40, 6)
  bone(b, x - 24, y - 30, x + 24, y - 30, 4)
  arc(b, x, y - 53, 8, 0, 6.28, 3)
  arc(b, x, y + 8, 40, 0.25, 2.9, 6, 34)
  for (const side of [-1, 1]) {
    bone(b, x + side * 39, y + 15, x + side * 46, y + 27, 4)
    bone(b, x + side * 39, y + 15, x + side * 27, y + 22, 4)
  }
}

/** The ribs of a ship, keel down, as they were laid out. */
const hull = (ribs) => (b, x, y) => {
  bone(b, x - ribs * 14, y + 22, x + ribs * 14, y + 26, 6)
  for (let n = 0; n <= ribs * 2; n++) {
    const t = n / (ribs * 2)
    const X = x - ribs * 14 + n * 14
    const tall = 20 + 34 * Math.sin(Math.PI * (0.12 + 0.76 * t))
    // One is missing, and one has slipped.
    if (n === 3) continue
    const lean = (t - 0.5) * 34 + (n === 6 ? 9 : 0)
    bone(b, X, y + 23, X + lean * 0.3, y + 23 - tall * 0.5, 3)
    bone(b, X + lean * 0.3, y + 23 - tall * 0.5, X + lean, y + 23 - tall, 3)
  }
}

const links = (cols, drop) => (b, x, y) => {
  const wide = cols * 16
  for (let u = 0, n = 0; u < wide; u += 11, n++) {
    const t = u / wide
    const Y = R(y + drop * t + 26 * Math.sin(t * 5))
    if (n % 2) {
      b.d(deep, x + u - 7, Y - 3, 15, 7)
      b.d(soft, x + u - 6, Y - 1, 13, 3)
      b.d(pale, x + u - 6, Y - 1, 13, 1)
    } else {
      b.disk(deep, x + u, Y, 8, 7)
      b.disk(soft, x + u, Y, 7, 6)
      b.disk(deep, x + u, Y, 4, 3)
      b.d(pale, x + u - 4, Y - 6, 7, 1)
    }
  }
}

function bell(b, x, y) {
  for (let v = 0; v < 36; v++) {
    const half = R(8 + 9 * Math.sin((v / 36) * 1.5) + (v > 30 ? (v - 30) * 1.4 : 0))
    b.d(deep, x - half - 1 + v * 0.3, y - 18 + v, 2 * half + 2, 1)
    b.d(v % 12 === 6 ? pale : soft, x - half + v * 0.3, y - 18 + v, 2 * half, 1)
    b.d(pale, x - half + v * 0.3, y - 18 + v, 2, 1)
  }
  b.disk(soft, x + 12, y + 22, 4)
}

// ---- what the sea has lost
const snail =
  (r, turns = 3) =>
  (b, x, y) => {
    b.disk(deep, x, y, r + 2)
    b.disk(dim, x, y, r)
    for (let n = 0; n < turns * 40; n++) {
      const a = n / 6.4
      const far = r * (1 - n / (turns * 40)) ** 0.8
      b.d(n % 8 < 2 ? pale : soft, x + Math.cos(a) * far, y + Math.sin(a) * far, 2, 2)
    }
  }

/** Something with a back as long as a street and two small hands. */
function whale(b, x, y) {
  const spine = (t) => [x + t * 380, y + 14 * Math.sin(t * 2.6) + 30 * Math.max(0, t - 0.7)]
  for (let n = 0; n < 44; n++) {
    const t = n / 44
    const [X, Y] = spine(t)
    const r = 6 - 4 * t
    b.disk(deep, X, Y, r + 1)
    b.disk(soft, X, Y, r)
    b.d(pale, X - r * 0.5, Y - r, r, 1)
    if (n > 7 && n < 27) {
      const long = 34 * Math.sin(((n - 5) / 24) * Math.PI)
      bone(b, X, Y + 4, X - 5, Y + 4 + long * 0.6, 2)
      bone(b, X - 5, Y + 4 + long * 0.6, X - 1, Y + 4 + long, 2)
    }
  }
  // Its head, and the smile all of them have.
  for (let u = 0; u < 74; u++) {
    const t = u / 74
    const up = 16 * Math.sin(t * 2.4) ** 0.7
    b.d(deep, x - 74 + u, y - up - 1, 1, up + 5)
    b.d(soft, x - 74 + u, y - up, 1, up * 0.6 + 2)
    b.d(pale, x - 74 + u, y - up, 1, 1)
    b.d(soft, x - 74 + u, y + 8 + 9 * Math.sin(t * 2.6), 1, 3)
  }
  b.disk(deep, x - 20, y - 5, 4)
}

const things = [
  // West End, the Row and the cliff under it.
  { at: [22, 35], draw: room('bed', { rise: 34 }) },
  { at: [17, 37], draw: room('flag', { way: -1, rise: 26 }) },
  { at: [47, 39], draw: room('socks', { rise: 30 }) },
  { at: [53, 40], draw: room('table', { way: -1, rise: 44, wide: 34 }) },
  { at: [32, 41], draw: snail(13) },
  { at: [26, 43], draw: links(14, -30) },
  // Under the walk and the Arrivals.
  { at: [28, 61], draw: hull(9) },
  { at: [54, 62], draw: anchor },
  { at: [9, 62], draw: snail(17) },
  { at: [77, 59], draw: bell },
  { at: [84, 61], draw: snail(12) },
  // Under Ada, between the loft and the Lee.
  { at: [94, 20], draw: room('books', { way: -1, rise: 20 }) },
  { at: [101, 20], draw: room('bed', { rise: 26, wide: 26 }) },
  { at: [88, 43], draw: anchor },
  { at: [79, 23], draw: room('table', { way: -1, rise: 28 }) },
  // Under the Scales, and in their roof.
  { at: [195, 24], draw: room('socks', { rise: 32 }) },
  { at: [171, 45], draw: snail(20, 4) },
  { at: [190, 48], draw: hull(5) },
  { at: [184, 42], draw: links(13, -10) },
  // The needle, the field, the Lamp Rock.
  { at: [214, 15], draw: room('flag', { rise: 30 }) },
  { at: [212, 24], draw: snail(15) },
  { at: [226, 37], draw: room('bed', { rise: 24 }) },
  { at: [234, 37], draw: room('books', { way: -1, rise: 34 }) },
  { at: [222, 41], draw: links(11, 20) },
  { at: [264, 25], draw: room('table', { rise: 42, wide: 34 }) },
  // The oldest one lies under the Quay.
  { at: [217, 56], draw: whale },
  { at: [180, 60], draw: snail(22, 4) },
  { at: [192, 62], draw: snail(11) },
  // Down where the sea was.
  { at: [51, 68], draw: snail(26, 4) },
  { at: [80, 77], draw: snail(20, 4) },
  { at: [132, 76], draw: snail(13) },
  { at: [130, 68], draw: snail(9) },
  { at: [170, 66], draw: links(20, 60) },
  { at: [240, 66], draw: anchor },
  { at: [173, 73], draw: snail(14) },
]

export const buried = Object.assign(painter(things), { along: 7, across: 29 })
