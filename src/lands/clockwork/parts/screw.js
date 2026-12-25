import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { still } from '../../kit/paint/decor.js'

// The way in: a disc of brass on a thread. It turns once every two squares as it goes, and she turns with it.
const R = Math.round
const [deep, dark, face, light, rim] = ['#4a2836', '#8a4d45', '#a8624a', '#d98a52', '#fff0c0']

const disc = still(68, 14, ({ d }) => {
  d(ink, 0, 0, 68, 9)
  d(face, 1, 1, 66, 6)
  d(light, 1, 1, 66, 3)
  d(rim, 1, 1, 66, 1)
  for (let u = 4; u < 66; u += 6) d(dark, u, 5, 3, 3)
  d(ink, 26, 8, 16, 6)
  d(dark, 27, 8, 14, 5)
})

// The door of the snowshed: round and toothed like a wheel, rolled aside for good. She stands in its frame.
const door = still(120, 76, ({ d, disk }) => {
  const teeth = (cx, cy, r) => {
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8
      d(ink, cx + (r + 3) * Math.cos(a) - 4, cy + (r + 3) * Math.sin(a) - 4, 9, 9)
      d(face, cx + (r + 3) * Math.cos(a) - 3, cy + (r + 3) * Math.sin(a) - 3, 7, 7)
    }
  }
  teeth(94, 50, 19)
  disk(ink, 94, 50, 20)
  disk(light, 94, 49, 18)
  disk(face, 95, 50, 17)
  disk(dark, 95, 51, 10)
  disk(face, 95, 51, 8)
  disk(ink, 95, 51, 3)
  for (const x of [20, 78]) {
    d(ink, x, 14, 10, 62)
    d('#4e2d3c', x + 1, 15, 8, 61)
    d('#8a4a43', x + 1, 15, 3, 61)
  }
  d(ink, 14, 8, 80, 10)
  d('#6d3945', 15, 9, 78, 8)
  d('#b0684c', 15, 9, 78, 2)
  // Snow on the lintel, and a lamp under it.
  for (const [x, y, w] of [
    [12, 5, 84],
    [17, 3, 70],
    [30, 1, 40],
  ])
    d('#e4f1ea', x, y, w, 4)
  d(ink, 50, 18, 8, 9)
  d('#ffcc87', 51, 19, 6, 6)
})

export const screw = ride({
  w: 64,
  h: 14,
  word: 'Step on',
  call: 'Ring',
  seat: { y: 0 },
  bore: { w: 66, h: 60 },
  run: 'ratchet',
  stride: 32,
  aboard(it, w, h) {
    // Left, right, left: half a turn for every square.
    h.dir = Math.floor(it.travel / 16) % 2 ? 1 : -1
  },
  live(it, b) {
    // The thread under the disc: slanting light on a brass rod, down to where it came from.
    const foot = Math.max(it.ends[0].y, it.ends[1].y) + 6
    const x = R(it.x)
    b.d(ink, x - 7, it.y + 12, 14, foot - it.y - 12)
    b.d(dark, x - 6, it.y + 12, 12, foot - it.y - 12)
    b.d(face, x - 6, it.y + 12, 8, foot - it.y - 12)
    const shift = ((R(it.y / 2) % 8) + 8) % 8
    for (let y = R(it.y) + 12 + shift; y < foot - 5; y += 8) {
      b.d(rim, x - 6, y + 3, 4, 1)
      b.d(light, x - 2, y + 2, 4, 1)
      b.d(deep, x + 2, y + 1, 4, 2)
    }
  },
  paint: (it, b) => disc(b.ctx, it.x, it.y + 14),
  post(b, end) {
    if (!end.which) door(b.ctx, end.x, end.y)
  },
})
