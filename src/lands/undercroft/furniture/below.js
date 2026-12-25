import { speck } from '../../kit/paint/raster.js'
import { window } from '../../kit/parts/lamps/window.js'
import { at } from '../../kit/place.js'
import { brass, dim, ink, iron, piece, slab, today, wood } from './piece.js'

// The gate, the post office and all the rooms below it.

// ---- West Gate

// Two towers and an arch. The town ended here, and today the town begins here.
function arch({ d }, w, h) {
  const mid = w / 2
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const across = Math.abs(x + 0.5 - mid)
      const up = h - y
      // The opening: straight, then round.
      const open = up < 62 ? across < 27 : Math.hypot(across, up - 62) < 27
      if (open) continue
      const wide = up > h - 30 ? 46 : up > h - 34 ? 48 : 42
      if (across > wide) continue
      // Battlements, one of them gone.
      if (y < 9 && Math.floor((x + 3) / 11) % 2) continue
      if (y < 9 && x > 60 && x < 74) continue
      const ring = up < 62 ? across < 33 : Math.hypot(across, up - 62) < 33
      const row = Math.floor(y / 8)
      const joint = y % 8 === 0 || (x + (row % 2) * 7) % 14 === 0
      const stone = speck(Math.floor((x + (row % 2) * 7) / 14), row, 21)
      const tone = ring ? (y % 7 === 0 ? 0 : 3) : joint ? 0 : stone > 0.8 ? 3 : stone < 0.2 ? 1 : 2
      d(['#1d1935', '#2f2949', '#3a3357', '#4d4469'][tone], x, y)
    }
  // The gate itself was drawn up, and stayed there.
  for (let x = mid - 25; x < mid + 26; x += 8) {
    const top = h - 62 - Math.round(Math.sqrt(27 * 27 - (x - mid) ** 2))
    d(ink, x - 1, top, 4, 17)
    d(iron[2], x, top, 2, 14)
    d(iron[3], x, top + 14, 2, 2)
  }
  d(ink, mid - 25, h - 78, 50, 4)
  d(iron[1], mid - 25, h - 77, 50, 2)
}

// ---- Number 5

// Twenty-four holes, four across and six high. The case was built lying the other way round.
function rack({ d }, w, h) {
  d(ink, 0, 0, w, h)
  d(wood[2], 2, 1, w - 4, h - 1)
  d(wood[3], 2, 1, 2, h - 1)
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 4; c++) {
      const [x, y] = [6 + c * 32, r * 32]
      d(ink, x + 1, y + 3, 30, 29)
      d('#2b1c36', x + 2, y + 8, 28, 24)
      d('#231730', x + 2, y + 8, 28, 5)
      d('#3f2640', x + 27, y + 8, 3, 24)
      // A brass frame for a name stands on its side, as everything here does.
      d(brass[2], x + 4, y + 14, 3, 11)
      d('#4b2c3a', x + 5, y + 16, 1, 7)
    }
  for (let c = 0; c < 5; c++) {
    d(wood[1], 5 + c * 32, 0, 3, h)
    d(wood[3], 5 + c * 32, 0, 1, h)
  }
  // The boards between them bear her.
  for (let r = 1; r < 6; r++) {
    d('#c9906a', 6, r * 32, w - 12, 5)
    d('#ffe9cf', 6, r * 32, w - 12, 2)
    d(ink, 6, r * 32 + 5, w - 12, 1)
  }
}

// The window in the gable was round before, and is still.
function skylight({ d }, w, h) {
  const [mx, my] = [w / 2, h / 2]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const r = Math.hypot(x + 0.5 - mx, y + 0.5 - my)
      if (r > 31) continue
      const cross = Math.abs(x + 0.5 - mx) < 1.5 || Math.abs(y + 0.5 - my) < 1.5
      if (r > 30 || (r > 24 && r < 25)) d(ink, x, y)
      else if (r >= 25) d(r > 28 && x + y < w ? wood[3] : wood[1], x, y)
      else if (cross) d(wood[1], x, y)
      else d(x - y > 4 && x - y < 13 ? '#524677' : '#443a69', x, y)
    }
}

// ---- the theatre

function balcony({ d }, w, h) {
  // Two thin pillars, and the front with its garlands.
  for (const u of [6, w - 12]) {
    d(ink, u - 1, 24, 8, h - 24)
    d('#6d3f56', u, 24, 6, h - 24)
    d('#b9743f', u + 1, 24, 1, h - 24)
    d(ink, u - 3, h - 5, 12, 5)
    d('#b9743f', u - 2, h - 4, 10, 2)
    d('#b9743f', u - 2, 25, 10, 2)
  }
  d(ink, 0, 6, w, 20)
  d('#5a2f4a', 0, 7, w, 18)
  d('#8a4a5b', 0, 8, w, 1)
  d('#b9743f', 0, 22, w, 2)
  for (let u = 0; u < w; u++) {
    const v = 10 + Math.round(8 * Math.sin((((u % 32) + 0.5) / 32) * Math.PI))
    d('#e0a052', u, v, 1, 2)
    if (u % 32 === 0) d('#ffe29c', u, 9, 2, 3)
  }
}

// The arch of the stage and its curtain, drawn aside.
function proscenium({ d }, w, h) {
  const red = ['#3a1c33', '#5f2c40', '#8a4a5b', '#a9626a']
  for (let x = 0; x < w; x++) {
    const u = x % 40
    const deep = 26 + Math.round(9 * Math.sin((u / 40) * Math.PI)) - (x < 20 || x > w - 20 ? -6 : 0)
    const fold = Math.floor(x / 5) % 3
    d(ink, x, 0, 1, deep + 2)
    d(red[fold], x, 0, 1, deep)
    d('#e0a052', x, deep - 3, 1, 2)
    if (x % 3 === 0) d('#b9743f', x, deep - 1, 1, 3)
  }
  for (const side of [0, 1])
    for (let y = 20; y < h; y++) {
      // Tied together at a third of its height.
      const near = 1 - Math.abs(y - h * 0.66) / (h * 0.7)
      const half = Math.round(34 - 22 * Math.max(0, near) ** 2)
      for (let u = 0; u < half; u++) {
        const fold = Math.floor((u / half) * 9)
        d(red[u > half - 2 ? 0 : [1, 2, 3, 1, 0, 2, 1, 2, 1][fold]], side ? w - 1 - u : u, y)
      }
      if (Math.abs(y - h * 0.66) < 3) d('#e0a052', side ? w - half : 0, y, half)
    }
}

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

// ---- the tower

// A staircase one walks along the side of: its steps stand upright, its rail runs overhead.
const flight = (up) => (b, w, h) => {
  const { d, line } = b
  const slope = (h - 22) / w
  for (let x = 0; x < w; x += 9) {
    const y = Math.round(6 + (up ? w - x : x) * slope)
    d('#1c1934', x, y - 1, 9, 17)
    d('#3d355d', x, y, 8, 14)
    d('#544c74', x, y, 1, 14)
    d('#322b55', x + 5, y + 2, 3, 12)
  }
  for (let x = 5; x < w; x += 9) {
    const y = Math.round(6 + (up ? w - x : x) * slope)
    if (y > 24) d('#574a72', x, y - 20, 1, 20)
  }
  const [from, to] = up ? [w * slope - 14, -14] : [-14, w * slope - 14]
  line('#1c1934', 0, from, w, to, 4)
  line('#4f3452', 0, from + 1, w, to + 1, 2)
}

// ---- Number 8

// Where the cupboards were made to measure. The next one has not been measured yet.
function workbench({ d, line }, w, h) {
  for (const u of [5, w - 12]) {
    d(ink, u - 1, h - 20, 9, 20)
    d(wood[1], u, h - 20, 7, 20)
    d(wood[2], u, h - 20, 2, 20)
  }
  d(ink, 5, h - 9, w - 12, 4)
  d(wood[1], 5, h - 8, w - 12, 2)
  slab({ d }, 1, h - 24, w - 2, 5, dim)
  // A plane and what it took off, and a saw on its nail.
  d(ink, 12, h - 32, 18, 8)
  d(wood[2], 13, h - 31, 16, 6)
  d(ink, 19, h - 35, 4, 4)
  for (let n = 0; n < 9; n++) d('#e69a63', 32 + n * 3, h - 26 - (n % 3), 3, 1)
  line(iron[3], w - 28, h - 17, w - 12, h - 11, 3)
  for (let n = 0; n < 14; n++) d('#c57351', 14 + n * 3, h - 1 - (n % 4 === 1 ? 1 : 0), 3, 2)
}

// ---- the inn

function hearth({ d }, w, h) {
  const mid = w / 2
  for (let y = 0; y < h; y++) {
    const up = h - y
    const half = up < 62 ? mid - 2 : Math.max(24, mid - 2 - Math.round((up - 62) * 0.55))
    d(ink, mid - half - 1, y, 2 * half + 2)
    const row = Math.floor(y / 9)
    for (let x = mid - half; x < mid + half; x++) {
      const k = Math.floor((x + (row % 2) * 8) / 17)
      const joint = y % 9 === 0 || (x + (row % 2) * 8) % 17 === 0
      const s = speck(k, row, 31)
      d(
        joint
          ? '#241d3d'
          : y % 9 === 1
            ? '#675d85'
            : ['#423b5f', '#4a4368', '#544c74'][Math.floor(s * 3)],
        x,
        y,
      )
    }
  }
  // The fireplace, black with years of suppers.
  for (let y = h - 46; y < h; y++) {
    const half = y < h - 36 ? 17 + Math.round(Math.sqrt(100 - (h - 36 - y) ** 2)) : 27
    d(ink, mid - half - 1, y, 2 * half + 2)
    d(y > h - 14 ? '#3a1f2e' : '#1a1226', mid - half, y, 2 * half)
  }
  d(ink, 0, h - 63, w, 8)
  d(wood[1], 1, h - 62, w - 2, 6)
  d(wood[2], 1, h - 62, w - 2, 3)
  for (const [n, u] of [8, 19, 27, 58, 68].entries()) {
    const tall = 7 + ((n * 5) % 6)
    d(ink, u - 1, h - 63 - tall, 7, tall)
    d(['#857a9f', '#b9743f', '#8a4a5b'][n % 3], u, h - 62 - tall, 5, tall - 1)
  }
}

// Laid for twelve. The chairs on the far side look over the table.
function table({ d }, w, h) {
  const board = h - 32
  for (let n = 0; n < 6; n++) {
    const x = 10 + n * 29
    for (const u of [0, 12]) {
      d(ink, x + u - 1, board - 17, 4, 48)
      d(dim[3], x + u, board - 16, 2, 46)
    }
    for (const v of [16, 11]) {
      d(ink, x, board - v - 1, 14, 5)
      d(dim[n % 2 ? 3 : 4], x, board - v, 14, 3)
    }
    d(ink, x - 1, board + 13, 16, 4)
    d(dim[4], x, board + 14, 14, 2)
  }
  for (const x of [22, w / 2, w - 24]) {
    d(ink, x - 3, board + 5, 7, 27)
    d(wood[1], x - 2, board + 5, 5, 26)
    d(wood[2], x - 2, board + 5, 1, 26)
    d(ink, x - 9, h - 5, 19, 5)
    d(wood[2], x - 8, h - 4, 17, 4)
  }
  // A cloth that was ironed for today.
  for (let u = 0; u < w; u++) {
    const v = 9 + Math.round(3 * Math.abs(Math.sin(u * 0.13)))
    d(ink, u, board + 5, 1, v + 1)
    d(u % 23 < 2 ? '#a9a0bd' : '#cfc5d2', u, board + 5, 1, v)
    if (u % 6 < 3) d('#8a4a5b', u, board + 3 + v, 1, 1)
  }
}

// Everybody's mug on a beam that hangs from the roof.
const mugs = ({ d }, w, h) => {
  for (const [u, from] of [
    [14, 0],
    [w - 14, 16],
  ]) {
    for (let v = from; v < h - 24; v += 4) {
      d(ink, u - 1, v, 3, 4)
      d(iron[3], u, v, 1, 3)
    }
    d(iron[2], u - 2, h - 26, 5, 10)
  }
  const top = h - 24
  d(ink, 0, top, w, 8)
  d(wood[1], 1, top + 1, w - 2, 5)
  d(wood[2], 1, top + 1, w - 2, 1)
  for (let n = 0; n < w / 15 - 1; n++) {
    const u = 8 + n * 15
    // One is missing. It is at the end of the table.
    d(brass[2], u + 2, top + 7, 1, 4)
    if (n === 4) continue
    d(ink, u - 2, top + 10, 10, 11)
    d(['#5d5680', '#5f7478', '#8a5236'][n % 3], u - 1, top + 11, 6, 9)
    d('#a9a0bd', u - 1, top + 11, 1, 8)
    d('#857a9f', u + 6, top + 13, 1, 4)
  }
}

// ---- the small room

function armchair({ d }, w, h) {
  const cover = ['#3b3a62', '#4a4a78', '#5d6090', '#7f86b0']
  d(ink, 3, 1, 13, h - 5)
  d(cover[1], 4, 2, 11, h - 8)
  d(cover[3], 5, 2, 8, 1)
  d(cover[2], 4, 3, 3, h - 10)
  d(ink, 8, h - 15, w - 11, 11)
  d(cover[2], 9, h - 14, w - 13, 4)
  d(cover[3], 9, h - 14, w - 13, 1)
  d(cover[1], 9, h - 10, w - 13, 5)
  d(ink, 8, h - 20, w - 12, 5)
  d(cover[2], 9, h - 19, w - 14, 3)
  for (const u of [5, w - 7]) d(ink, u, h - 4, 3, 4)
}

function readingLamp({ d }, w, h) {
  const x = w >> 1
  d(ink, x - 1, 12, 3, h - 12)
  d(brass[2], x, 12, 1, h - 13)
  d(ink, x - 6, h - 3, 13, 3)
  d(brass[1], x - 5, h - 2, 11, 1)
  for (let v = 0; v < 13; v++) {
    const half = 4 + (v >> 1)
    d(ink, x - half - 1, v, 2 * half + 3)
    if (v) d(v > 10 ? '#fff3bb' : '#ed965b', x - half, v, 2 * half + 1)
    if (v) d('#ffcc87', x - half + 2, v, half)
  }
}

// ---- the store of doors

// Doors that lie on each other: one sees their edges, and the handle of each.
const stack = (rows) => (b, w, h) => {
  const { d } = b
  const each = h / rows
  const tones = [wood[2], '#4d5a78', '#8a4a5b', '#5d5680', '#5f7478']
  for (let n = 0; n < rows; n++) {
    const y = Math.round(n * each)
    const [a, z] = n ? [Math.round(speck(n, w, 3) * 3), Math.round(speck(n, w, 4) * 3)] : [0, 0]
    d('#17142c', 0, y, w, each)
    d(tones[(n + rows + (w >> 4)) % 5], a, y + (n ? 1 : 0), w - a - z, each - (n ? 1 : 0))
    d(n ? '#8d82a6' : '#ffe9cf', a, y + (n ? 1 : 0), w - a - z, 1)
    d('#2a2140', a + 12, y + 2, 1, each - 2)
    d('#2a2140', w - z - 14, y + 2, 1, each - 2)
    const u = n % 2 ? a + 7 : w - z - 9
    d(brass[4], u, y + 3, 3, 2)
  }
}

export const below = [
  piece(21, 26, 36, 126, arch),
  // The post office
  piece(92, 99, 36, 192, rack, { ...today, out: 6 }),
  piece(110, 113, 30, 64, skylight, { ...today, out: 0, layer: -3 }),
  // The theatre
  piece(122, 129, 36, 112, balcony),
  piece(138, 157, 33, 176, proscenium, { layer: -3 }),
  // The bath
  piece(36, 40, 46, 44, cabins, today),
  piece(24, 25, 59, 16, pane, {
    ...today,
    light: { y: -14, radius: 58, color: 0xffb070, hot: false },
  }),
  // The lane
  piece(83, 84, 49, 96, well, today),
  at(97, 53, window({ who: null, w: 26, h: 30, dx: 8, free: true, era: 'now' })),
  piece(106, 116, 50, 80, kitchen, today),
  // The lamp shop
  piece(126, 132, 56, 164, shelves(164, [20, 68, 116, 164], [20, 116]), { out: 2 }),
  piece(134, 141, 56, 116, shelves(116, [20, 68, 116], [20]), { out: 2 }),
  piece(134, 141, 46, 64, hooks),
  piece(127, 130, 56, 26, counter),
  // The tower
  piece(21, 33, 73, 128, flight(true), { ...today, layer: -4 }),
  piece(35, 47, 73, 128, flight(false), { ...today, layer: -4 }),
  piece(49, 58, 73, 128, flight(true), { ...today, layer: -4 }),
  // Number 8
  piece(97, 100, 78, 40, workbench, today),
  // The inn
  piece(150, 154, 76, 192, hearth),
  piece(126, 136, 76, 52, table),
  piece(137, 145, 70, 96, mugs, { layer: -3 }),
  // The small room
  piece(17, 18, 94, 32, armchair),
  piece(19, 20, 94, 52, readingLamp, { light: { y: -40, radius: 92, color: 0xffb070, hot: false } }),
  // The store of doors
  piece(128, 130, 94, 16, stack(2)),
  piece(126, 130, 96, 32, stack(4)),
  piece(151, 154, 96, 32, stack(4)),
]
