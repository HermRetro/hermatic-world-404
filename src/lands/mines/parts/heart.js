import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'

// The heart: a cluster of prisms, 22 squares high, under a black skin with a dim light in the cracks. The
// rock of it is `+` in the map; this lies over it and gives it its faces. Its root goes down behind the way
// through the lower hall. Once `mines/heart` is on, its front has parted and one walks in.
const R = Math.round
// The drawing begins at column 96, row 24 and ends with the root at floor 56.
const [wide, tall] = [16 * size, 32 * size]
const [left, top] = [96, 24]
const u = (col) => (col - left) * size
const v = (row) => (row - top) * size

export const skin = { deep: '#0f0f26', face: '#1d1a3c', lit: '#322759', edge: '#694aa0', rim: '#b58bdc' }

// One prism from its foot to a slanted tip: three faces, the left one lit.
function prism({ d }, x, foot, w, tip, lean, tones = skin) {
  const rise = w * 0.55
  for (let y = tip; y < foot; y++) {
    const shift = R((foot - y) * lean)
    const near = y - tip
    // The tip is cut on the slant: high on the left of its middle.
    const from = near < rise ? R(w * 0.36 * (1 - near / rise)) : 0
    const to = near < rise ? R(w * (0.36 + (0.64 * near) / rise)) : w
    const [a, z] = [x + shift + from, x + shift + to]
    if (z <= a) continue
    d(ink, a - 1, y, z - a + 2)
    d(tones.face, a, y, z - a)
    d(tones.lit, a, y, Math.max(0, Math.min(R(w * 0.3) - from, z - a)))
    d(tones.deep, x + shift + R(w * 0.7), y, Math.max(0, z - (x + shift + R(w * 0.7))))
    d(near < rise ? tones.rim : tones.edge, a, y, near < rise ? 2 : 1)
  }
}

// One that hangs: it narrows from its root to a tip left of its middle.
export function point({ d }, x, top, w, long, tones) {
  for (let n = 0; n < long; n++) {
    const thin = Math.min(1, ((long - n) / long) * 1.7)
    const [a, z] = [x + R(w * 0.4 * (1 - thin)), x + w - R(w * 0.6 * (1 - thin))]
    d(ink, a - 1, top + n, z - a + 2, 1)
    d(tones.face, a, top + n, z - a, 1)
    d(tones.lit, a, top + n, R((z - a) * 0.3), 1)
    d(tones.deep, a + R((z - a) * 0.7), top + n, z - a - R((z - a) * 0.7), 1)
    d(tones.edge, a, top + n, 1, 1)
  }
}

function crack({ d }, x, y, long, seed) {
  let at = x
  for (let n = 0; n < long; n++) {
    if (n % 7 === seed % 7) at += (seed + n) % 3 ? 2 : -3
    d('#41306e', at - 1, y + n, 4, 1)
    d(n % 11 < 3 ? '#d9b8f2' : '#8f62b8', at, y + n, n % 5 ? 1 : 2, 1)
  }
}

function hollow(b, open) {
  const { d } = b
  if (!open) {
    // The ear: as large as she is, and as smooth as the inside of a shell.
    for (let n = 0; n < 5; n++) {
      const tone = ['#0a0b1a', '#1b1838', '#2a1f48', '#41306e', '#694aa0'][n]
      const [deep, high] = [62 - n * 9, 25 - n * 4]
      for (let k = -high; k < high; k++)
        d(tone, u(98), v(43) - 8 + k + n, R(deep * Math.sqrt(1 - (k / high) ** 2)), 1)
    }
    // The floor of the hollow, which carries her as far as it goes in.
    d('#41306e', u(98), v(44), 4 * size, 4)
    d('#b58bdc', u(98), v(44), 4 * size, 1)
    return
  }
  // Inside, every face throws the light on to the next one: warm where she sits, violet down in the root.
  const rows = [
    [38, 102, 105],
    [39, 101, 106],
    [40, 101, 106],
    [41, 98, 107],
    [42, 98, 107],
    [43, 98, 107],
    ...Array.from({ length: 6 }, (_, n) => [44 + n, 104, 105]),
  ]
  for (const [row, first, last] of rows)
    for (let y = v(row); y < v(row + 1); y++)
      for (let x = u(first); x < u(last + 1); x++) d(glow(x - u(104), y - v(42)), x, y, 1, 1)
  // Its floor, and a thin plate of the same crystal over the way down.
  d('#8f62b8', u(98), v(44), 10 * size, 4)
  d('#f7dff0', u(98), v(44), 10 * size, 1)
  // Points grow into it from above and from both sides.
  for (const [x, y, w, long] of [
    [u(102), v(38), 13, 17],
    [u(103) + 2, v(38), 9, 9],
    [u(105) - 6, v(38), 12, 13],
    [u(101), v(39), 14, 21],
    [u(106) + 1, v(39), 14, 24],
    [u(99), v(41), 12, 8],
    [u(100) + 2, v(41), 13, 14],
    [u(98) + 1, v(41), 10, 5],
    [u(107) + 3, v(41), 12, 12],
  ])
    point(b, x, y - 1, w, long, { deep: '#41306e', face: '#694aa0', lit: '#8f62b8', edge: '#d9b8f2' })
  for (let n = 0; n < 6; n++) {
    const side = n % 2
    const x = u(side ? 106 : 104)
    for (let k = 0; k < 7; k++)
      d(k ? '#694aa0' : '#d9b8f2', side ? x - 7 + k : x, v(44) + 4 + n * 15 + k, 7 - k, 1)
  }
}

// How bright a face is at this place: the faces are cut slantwise, and each has one tone.
const warmth = ['#ffe9c9', '#f3bcd0', '#d88fbb', '#a868a6', '#7a4f96', '#54397c', '#3a2a61']
function glow(x, y) {
  const face = Math.floor((x + y * 0.45) / 19) * 7.3 + Math.floor((y - x * 0.6) / 23) * 3.1
  const near = Math.hypot(x * 0.8, y) / 21 + 0.9 * Math.abs(Math.sin(face))
  return warmth[Math.min(6, Math.floor(near))]
}

const drawn = (open) =>
  sprite(wide, tall, (b) => {
    // The root, behind the way: long points, of which the middle one is grown into the floor.
    const root = { ...skin, deep: '#0c0c20', face: '#14122e', lit: '#211a45', edge: '#41306e' }
    for (const [x, w, long] of [
      [u(98) + 4, 26, 30],
      [u(108) + 8, 30, 38],
      [u(100), 34, 62],
      [u(107) - 4, 34, 74],
      [u(102) + 4, 58, 130],
      [u(101) + 4, 22, 44],
      [u(106) - 8, 26, 52],
    ])
      point(b, x, v(50) - 4, w, long, root)
    // Those behind are taller and thinner, those in front stand on the shoulders she can walk on.
    prism(b, u(105) + 6, v(50), 34, v(29) + 6, 0.02)
    prism(b, u(100) + 4, v(50), 36, v(30), -0.01)
    prism(b, u(102), v(50), 64, v(26) + 6, 0, { ...skin, lit: '#2a2150' })
    prism(b, u(107), v(50), 48, v(33), 0.03)
    prism(b, u(98), v(50), 40, v(34) + 4, 0)
    prism(b, u(105), v(50), 46, v(36), 0)
    prism(b, u(100) - 6, v(50), 54, v(35) + 8, 0.01)
    // Where one of them has broken off flat she can stand, and the break is still bright.
    for (const [row, from, to] of [
      [28, 102, 106],
      [32, 100, 102],
      [32, 106, 108],
      [36, 98, 100],
      [36, 108, 110],
    ]) {
      const long = (to - from) * size
      b.d('#322759', u(from), v(row), long, 9)
      b.d('#694aa0', u(from), v(row), long, 3)
      b.d('#d9b8f2', u(from), v(row), long, 1)
    }
    // Each of them ends in a point of its own under the rock.
    for (const [x, w, long] of [
      [u(98), 40, 16],
      [u(100) - 4, 36, 24],
      [u(102), 28, 12],
      [u(103) + 12, 36, 20],
      [u(106), 40, 14],
      [u(108), 32, 22],
    ])
      point(b, x, v(50) - 1, w, long, skin)
    crack(b, u(103) + 10, v(29), 84, 3)
    crack(b, u(101) + 2, v(36), 60, 5)
    crack(b, u(106) + 12, v(37), 92, 2)
    crack(b, u(108) + 8, v(38), 70, 4)
    crack(b, u(99) + 9, v(45), 60, 1)
    // The four facets, one above the other over the ear. They wait.
    for (let n = 0; n < 4; n++) {
      const y = v(33) + n * 28
      b.d(ink, u(103) - 1, y - 1, 16, 22)
      b.d('#0a0b1a', u(103), y, 14, 20)
      b.d('#41306e', u(103), y, 14, 1)
      b.d('#41306e', u(103), y, 1, 20)
      const notches = [1, 2, 3, 1][n]
      for (let k = 0; k < notches; k++) b.d('#8f62b8', u(103) + 4 + k * 3, y + 15, 1, 3)
    }
    hollow(b, open)
  })
const [shut, open] = [drawn(false), drawn(true)]

// The skin over its front comes off in plates, first round the ear, then farther out. Only then is it a room.
const falls = 1.5
const [plateW, plateH] = [21, 23]
const plates = []
for (let y = v(37); y < v(45); y += plateH)
  for (let x = u(98); x < u(108); x += plateW)
    plates.push({ x, y, late: Math.hypot(x - u(99), y - v(42)) / 260 + 0.12 * speck(x, y, 4) })

const kind = {
  layer: -3,
  start: (it) => (it.partedAt = null),
  step(it, w) {
    const { state } = it.land
    if (!state.parting || !w.meets(it)) return
    it.partedAt ??= w.time
    if (w.time - it.partedAt > falls) state.parting = false
  },
  paint(it, b, w) {
    const sung = w.meets(it)
    const x = it.land.left + (left * size + wide / 2)
    const y = it.land.top + 56 * size
    ;(sung ? open : shut)(b.ctx, x, y)
    if (sung && it.partedAt !== null) skinned(it, b, w, x, y)
    // It beats once in five seconds.
    const beat = w.reduced ? 0.5 : 0.5 + 0.5 * Math.sin((w.time * Math.PI * 2) / 5)
    const at = (col, row) => [it.land.left + col * size, it.land.top + row * size]
    const [power, tone] = sung ? [0.9, 0xe8a2c8] : [0.35 + 0.35 * beat, 0x8f62b8]
    emit(b.ctx, ...at(104, 34), 120, tone, power)
    emit(b.ctx, ...at(103, 43), 110, tone, power)
    emit(b.ctx, ...at(104, 53), 70, tone, power * 0.8)
  },
  light(it, w) {
    const radius = w.meets(it) ? 160 : 90
    return { x: it.land.left + 104 * size, y: it.land.top + 40 * size, radius }
  },
}

function skinned(it, { ctx }, w, x, y) {
  const past = w.time - it.partedAt
  if (past > falls + 0.6) return
  for (const plate of plates) {
    const age = past - plate.late
    // Where nothing should move they are gone one after the other instead.
    if (w.reduced && age > 0) continue
    const down = age > 0 ? R(420 * age * age) : 0
    const [px, py] = [x - wide / 2 + plate.x, y - tall + plate.y + down]
    // What reaches the deck goes behind it.
    const seen = Math.min(plateH, y - tall + v(44) - py)
    if (seen <= 0) continue
    ctx.save()
    ctx.beginPath()
    ctx.rect(px, py, plateW, seen)
    ctx.clip()
    shut(ctx, x, y + down)
    ctx.restore()
  }
}

/** Stands anywhere in the land and draws itself where its rock is. */
export const heart = (options) => ({ kind, w: wide, h: tall, free: true, when: 'heart', ...options })

/** What is open in it once it has sung: the front, a room to sit in, and a way down through its root. */
export const inside = {
  at: [98, 38],
  map: [
    '++++....++++',
    '+++......+++',
    '+++......+++',
    '..........++',
    '..........++',
    '..........++',
    '++++++--++++',
    '++++++..++++',
    '++++++..++++',
    '++++++..++++',
    '++++++..++++',
    '++++++..++++',
  ].join('\n'),
}
