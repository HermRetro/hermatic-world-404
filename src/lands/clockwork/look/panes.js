import { decor } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { backs } from './walls.js'

// The windows. Each lies over a piece of open squares and has a frame of its own.
const ink = '#17101c'
const [deep, dark, face, light, rim] = ['#3a2030', '#5c344a', '#a8624a', '#ed965b', '#ffe3a0']

/** The open squares under them, `[column, row, column, row]`: they get no other frame. */
export const windows = [
  [19, 28, 27, 33],
  [21, 43, 32, 50],
  [187, 9, 198, 15],
]

// The colour of the wall of the cold room, for a place in the picture of the round window.
const wallAt = (x, y) => {
  const tone = backs.frost.tone(6664 + x, 380 + y, 60)
  return '#' + [0, 8, 16].map((by) => ((tone >>> by) & 255).toString(16).padStart(2, '0')).join('')
}

// A round window as large as a house: what the squares have too much at the corners is wall again.
const round = decor({
  w: 176,
  h: 112,
  layer: -6,
  paint({ d }, w, h) {
    const [cx, cy, a, b] = [w / 2, h / 2, 79, 47]
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [u, v] = [x + 0.5 - cx, y + 0.5 - cy]
        const far = Math.hypot(u / a, v / b)
        const edge = (far - 1) * (Math.abs(v) > Math.abs(u) * 0.6 ? b : a * 0.8)
        if (edge < 0) continue
        if (edge > 8) {
          // Only over the squares themselves: beside them the wall is there already.
          if (Math.abs(u) <= 80 && Math.abs(v) <= 48) d(wallAt(x, y), x, y)
          continue
        }
        const lit = u + 2 * v < 0
        d(edge < 1 || edge > 7 ? ink : edge < 2.5 ? (lit ? rim : light) : edge < 5 ? face : dark, x, y)
      }
    for (let n = 0; n < 16; n++) {
      const t = (n * Math.PI) / 8 + 0.2
      const [x, y] = [cx + (a + 4) * Math.cos(t), cy + (b + 4) * Math.sin(t)]
      d(ink, x - 2, y - 2, 4, 4)
      d(rim, x - 1, y - 1, 2, 1)
    }
    // The bars: a wheel laid into the glass.
    for (const n of [0, 1, 2, 3, 4, 5]) {
      const t = (n * Math.PI) / 3 + Math.PI / 6
      const [c, s] = [Math.cos(t), Math.sin(t)]
      for (let k = 0; k < 90; k++) {
        const [x, y] = [cx + a * c * (k / 90), cy + b * s * (k / 90)]
        d(ink, x - 2, y - 2, 4, 4)
      }
      for (let k = 0; k < 90; k++) {
        const [x, y] = [cx + a * c * (k / 90), cy + b * s * (k / 90)]
        d(face, x - 1, y - 1, 2, 2)
      }
    }
    for (let y = -13; y <= 13; y++)
      for (let x = -13; x <= 13; x++) {
        const far = Math.hypot(x, y)
        if (far < 13) d(far > 11.5 ? ink : far > 9.5 ? (y < 0 ? rim : light) : face, cx + x, cy + y)
      }
    d(ink, cx - 2, cy - 2, 5, 5)
  },
})

/** A frame with bars, `cols` by `rows` panes. */
const barred = (w, h, cols, rows) =>
  decor({
    w: w + 16,
    h: h + 20,
    layer: -6,
    paint({ d }) {
      const [x, y] = [8, 8]
      d(ink, x - 8, y - 8, w + 16, 9)
      d(ink, x - 8, y - 8, 9, h + 18)
      d(ink, x + w - 1, y - 8, 9, h + 18)
      d(ink, x - 8, y + h - 1, w + 16, 12)
      for (const u of [x - 7, x + w]) {
        d(dark, u, y - 7, 7, h + 14)
        d(face, u, y - 7, 5, h + 14)
        d(light, u, y - 7, 2, h + 14)
      }
      d(dark, x - 7, y - 7, w + 14, 7)
      d(face, x - 7, y - 7, w + 14, 5)
      d(rim, x - 7, y - 7, w + 14, 1)
      d(face, x - 8, y + h, w + 16, 7)
      d(light, x - 8, y + h, w + 16, 3)
      d(rim, x - 8, y + h, w + 16, 1)
      d(deep, x - 8, y + h + 7, w + 16, 3)
      for (let n = 1; n < cols; n++) {
        const u = x + Math.round((n * w) / cols)
        d(ink, u - 2, y, 4, h)
        d(face, u - 1, y, 2, h)
      }
      for (let n = 1; n < rows; n++) {
        const v = y + Math.round((n * h) / rows)
        d(ink, x, v - 2, w, 4)
        d(face, x, v - 1, w, 2)
        d(light, x, v - 1, w, 1)
      }
    },
  })

const pane = (kind, w, h, more) => ({ kind, w, h, free: true, ...more })

export const panes = [
  // The Turntable: seven squares by four of thick glass.
  at(23, 32, pane(barred(112, 64, 4, 2), 128, 84, { dy: 12 })),
  at(26, 49, pane(round, 176, 112, { dx: 8, dy: 8 })),
  at(189, 14, pane(barred(64, 80, 2, 3), 80, 100, { dx: 8, dy: 12 })),
  at(196, 14, pane(barred(48, 80, 2, 3), 64, 100, { dy: 12 })),
]
