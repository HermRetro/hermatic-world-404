import { still } from '../../kit/paint/decor.js'

// What the mountain has kept. In other lands there are bones in the ground. Here it is springs, coiled like the
// shells of something that lived in the sea, a watch on its chain, a fish with a key in its back. All of it is
// darker than any wall, and no wheel is laid across it.
const rock = { body: '#36282d', shade: '#231a21', rim: '#604838', hole: '#120d15' }
const wood = { body: '#4a2b38', shade: '#26151f', rim: '#7a473c', hole: '#180e16' }

/** A mainspring, wound tight in its middle. */
const coil = (r, tones, seed = 0) =>
  still(2 * r + 6, 2 * r + 6, ({ d, disk }) => {
    const m = r + 3
    disk(tones.shade, m, m, r + 1)
    for (let n = 0; n < r * 26; n++) {
      const u = n / (r * 26)
      const a = u * 5.5 * 2 * Math.PI + seed
      const far = r * u ** 0.8
      const [x, y] = [m + far * Math.cos(a), m + far * Math.sin(a)]
      const lit = Math.sin(a) < -0.2
      d(lit ? tones.rim : tones.body, x, y, 1 + (far > r * 0.5 ? 1 : 0), 2)
    }
    // Ribs across the outermost turn, as on a shell.
    for (let n = 0; n < 22; n++) {
      const a = seed + 0.4 + (n * 5) / 22
      for (let k = 0; k < r * 0.2; k++)
        d(tones.shade, m + (r - k) * Math.cos(a - k * 0.03), m + (r - k) * Math.sin(a - k * 0.03))
    }
    disk(tones.hole, m, m, 2)
  })

/** A watch as large as a room, face down, and its chain that goes on through the rock. */
const watch = (chain, tones) => {
  const xs = chain.map(([x]) => x)
  const ys = chain.map(([, y]) => y)
  const [left, top] = [Math.min(-56, ...xs) - 8, Math.min(-78, ...ys) - 8]
  const [w, h] = [Math.max(56, ...xs) + 8 - left, Math.max(56, ...ys) + 8 - top]
  const art = still(w, h, ({ d, disk }) => {
    const [cx, cy] = [-left, -top]
    for (let n = 1; n < chain.length; n++) {
      const [[a, b], [c, e]] = [chain[n - 1], chain[n]]
      const far = Math.hypot(c - a, e - b)
      for (let k = 0; k < far; k += 9) {
        const [x, y] = [cx + a + ((c - a) * k) / far, cy + b + ((e - b) * k) / far]
        disk(tones.shade, x, y, 5, 4)
        disk(tones.rim, x, y - 1, 4, 3)
        disk(tones.body, x, y, 4, 3)
        disk(tones.hole, x, y, 2, 1)
      }
    }
    d(tones.shade, cx - 9, cy - 68, 18, 18)
    d(tones.body, cx - 7, cy - 66, 14, 16)
    for (let u = -7; u < 7; u += 3) d(tones.rim, cx + u, cy - 66, 1, 9)
    for (let n = 0; n < 60; n++) d(tones.rim, cx + 10 * Math.cos(n / 9.5), cy - 72 + 7 * Math.sin(n / 9.5), 2, 2)
    disk(tones.shade, cx, cy, 54)
    disk(tones.rim, cx, cy - 1, 52)
    disk(tones.body, cx, cy + 1, 51)
    disk(tones.shade, cx, cy, 45)
    disk(tones.body, cx, cy + 1, 43)
    // Engraved, for somebody: a wreath, and nothing in it.
    for (let n = 0; n < 26; n++) {
      const a = (n / 26) * 2 * Math.PI
      if (Math.abs(a - 4.71) < 0.3) continue
      const [x, y] = [cx + 27 * Math.cos(a), cy + 27 * Math.sin(a)]
      d(tones.rim, x, y, 3, 1)
      d(tones.rim, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2, 2)
      d(tones.shade, x - Math.cos(a) * 4, y - Math.sin(a) * 4, 2, 2)
    }
  }) // prettier-ignore
  return { art, dx: left + w / 2, dy: top + h }
}

/** It swam here once, or it was wound up to. */
const fish = (tones) =>
  still(178, 84, ({ d, disk, line }) => {
    const spine = (x) => 44 + 5 * Math.sin(x * 0.02)
    // Its head is a case with one eye.
    disk(tones.shade, 26, 44, 25, 21)
    disk(tones.body, 26, 44, 23, 19)
    disk(tones.rim, 23, 40, 17, 12)
    disk(tones.body, 24, 42, 17, 13)
    disk(tones.hole, 20, 38, 6)
    disk(tones.rim, 19, 37, 2)
    line(tones.hole, 2, 50, 20, 53, 2)
    for (let x = 48; x < 140; x++) d(x % 7 < 5 ? tones.rim : tones.shade, x, spine(x), 1, 3)
    // Every rib is a spring.
    for (let n = 0; n < 11; n++) {
      const x = 54 + n * 8
      const far = 27 * Math.sin(0.5 + n * 0.23)
      for (const way of [-1, 1])
        for (let k = 3; k < far; k++) {
          const u = x + k * 0.45 + 2 * Math.sin(k * 1.1)
          d(way < 0 ? tones.rim : tones.body, u, spine(x) + way * k, 2, 1)
        }
    }
    for (let k = 0; k < 28; k++)
      for (const way of [-1, 1]) if (k % 4 < 3) d(tones.body, 140 + k * 0.9, spine(140) + way * k * 0.9, 9 - k * 0.2, 1)
    line(tones.rim, 140, spine(140), 164, spine(140) - 24, 1)
    line(tones.rim, 140, spine(140), 164, spine(140) + 24, 1)
    // The key, still in its back.
    d(tones.shade, 85, 6, 6, 18)
    d(tones.rim, 86, 6, 2, 18)
    for (const u of [-9, 8]) {
      disk(tones.shade, 88 + u, 6, 8, 6)
      disk(tones.rim, 88 + u, 5, 6, 4)
      disk(tones.hole, 88 + u, 6, 3, 2)
    }
  }) // prettier-ignore

/** Drawers in the wood, seen from the side. In every one lies what somebody was looking for. */
const drawers = (cols, rows, tones) =>
  still(cols * 48, rows * 32, ({ d, disk, line }) => {
    const things = [
      (x, y) => {
        // Spectacles.
        for (const u of [0, 11]) {
          disk(tones.rim, x + 10 + u, y - 5, 4)
          disk(tones.hole, x + 10 + u, y - 5, 3)
        }
        d(tones.rim, x + 14, y - 6, 3, 1)
      },
      (x, y) => {
        // A mouse who sleeps in a glove.
        disk(tones.body, x + 14, y - 4, 9, 4)
        disk(tones.rim, x + 11, y - 5, 5, 2)
        disk(tones.body, x + 25, y - 5, 4, 4)
        d(tones.rim, x + 25, y - 10, 2, 3)
        d(tones.hole, x + 26, y - 5, 2, 1)
        line(tones.rim, x + 5, y - 2, x, y - 5, 1)
      },
      (x, y) => {
        // Letters in a bundle.
        for (let n = 0; n < 4; n++) d(n % 2 ? tones.body : tones.rim, x + 4 + n, y - 3 - n * 3, 26, 2)
        d(tones.hole, x + 16, y - 13, 2, 13)
      },
      (x, y) => {
        // Keys.
        for (const u of [6, 14, 21]) {
          disk(tones.rim, x + u, y - 9, 3)
          disk(tones.hole, x + u, y - 9, 1)
          d(tones.rim, x + u, y - 6, 1, 6)
          d(tones.rim, x + u, y - 2, 3, 1)
        }
      },
      (x, y) => {
        // A cup, upside down.
        for (let v = 0; v < 9; v++) d(v ? tones.body : tones.rim, x + 13 - v / 3, y - 10 + v, 9 + v * 0.7, 1)
        d(tones.rim, x + 25, y - 7, 3, 1)
        d(tones.rim, x + 27, y - 7, 1, 4)
      },
      (x, y) => {
        // One sock.
        d(tones.body, x + 12, y - 13, 7, 9)
        d(tones.body, x + 12, y - 5, 14, 5)
        d(tones.rim, x + 12, y - 13, 7, 2)
        d(tones.rim, x + 23, y - 5, 3, 4)
      },
    ]
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const [x, y] = [c * 48, r * 32]
        d(tones.shade, x + 2, y + 2, 44, 28)
        d(tones.hole, x + 5, y + 6, 36, 21)
        d(tones.body, x + 4, y + 26, 38, 3)
        d(tones.rim, x + 4, y + 26, 38, 1)
        d(tones.body, x + 41, y + 5, 4, 24)
        d(tones.rim, x + 41, y + 5, 1, 24)
        if ((r * 5 + c * 3 + cols) % 7) things[(r * 2 + c * 5 + rows) % things.length](x + 5, y + 26)
      }
  }) // prettier-ignore

const big = coil(38, rock)
const middle = coil(26, rock, 2)
const little = coil(16, rock, 4)
const swimmer = fish({ ...rock, rim: '#6b5040' })
const lying = watch([[0, -74], [-26, -92], [-72, -88], [-108, -104], [-150, -98], [-186, -74]], rock) // prettier-ignore

/**
 * Each at the middle of its foot, in columns and rows of the land, and the squares it takes for itself:
 * `[column, row, drawing, dx, dy, [column, row, column, row]]`.
 */
/** @type {any[]} */
const spots = [
  [10.5, 80.6, swimmer, 0, 0, [4, 75, 16, 81]],
  [73.6, 60.4, lying.art, lying.dx, lying.dy - 56, [66, 53, 77, 61]],
  [47, 58.8, big, 0, 0, [44, 53, 50, 59]],
  [73.4, 45.2, middle, 0, 0, [70, 41, 76, 46]],
  [19, 98.6, middle, 0, 0, [16, 95, 22, 99]],
  [55, 79.2, little, 0, 0, [53, 77, 57, 79]],
  [36.8, 80.6, little, 0, 0, [35, 78, 38, 80]],
  [105.5, 101, big, 0, 0, [102, 96, 108, 100]],
  [86.4, 40.5, drawers(2, 2, wood), 0, 0, [83, 36, 90, 41]],
  [152.2, 61.5, drawers(3, 2, wood), 0, 0, [147, 57, 157, 62]],
  [167.6, 58.7, drawers(2, 1, wood), 0, 0, [164, 56, 171, 59]],
  [190.8, 40.4, drawers(2, 1, wood), 0, 0, [187, 38, 194, 41]],
  [203.6, 52.6, big, 0, 0, [200, 47, 208, 53]],
  [204, 33.5, middle, 0, 0, [201, 30, 207, 34]],
]
const lies = spots.map(([col, row, art, dx, dy, area]) => ({
  x: 6320 + 16 * col + dx,
  y: -316 + 16 * row + dy,
  art,
  area,
}))

/** Squares of the ground in which no wheel is to be laid. */
export const taken = lies.map(({ area }) => area)

/** Goes into `look.life`, before the wheels. */
export function buried(ctx, { ox, oy, W, H }) {
  for (const { x, y, art } of lies)
    if (x > ox - 200 && x < ox + W + 200 && y > oy && y < oy + H + 220) art(ctx, x, y)
}
