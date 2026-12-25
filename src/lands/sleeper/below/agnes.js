import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { drift } from '../../kit/paint/raster.js'
import { sheet } from '../country/sheet.js'

// What pulls. Bigger than two carriages would be, grey, creased, and in no hurry: something between an
// elephant and a tortoise, with a blanket somebody has stitched for her. She walks on the spot, and the
// country goes round.
const [wide, high] = [620, 226]
const skin = ['#242644', '#3a3656', '#555073', '#77708c', '#a9a2c0']

// The line of her back from the head (left) to the tail.
const spine = (x) => {
  const k = (x - 96) / 500
  if (k < 0 || k > 1) return null
  return 96 - 88 * Math.sin(Math.PI * Math.min(1, 0.08 + k * 0.92)) ** 0.62
}

const body = sheet(wide, high, (b) => {
  const { d } = b
  for (let x = 96; x <= 596; x++) {
    const top = Math.round(spine(x))
    const k = (x - 96) / 500
    const belly = Math.round(118 + 20 * Math.sin(Math.PI * k) + (k > 0.9 ? -60 * (k - 0.9) * 4 : 0))
    for (let y = top; y < belly; y++) {
      const deep = y - top
      // Creases run round her like the lines of a map.
      const fold = (y + 16 * drift(x * 0.013, y * 0.02, 7) + 7 * drift(x * 0.06, 2, 8)) % 17
      const light = deep < 3 ? 4 : deep < 16 ? 3 : y > belly - 16 ? 1 : 2
      d(skin[fold < 1.6 ? Math.max(0, light - 1) : light], x, y, 1, 1)
    }
    d(ink, x, top - 1, 1, 1)
    d(ink, x, belly, 1, 2)
  }
  blanket(b)
  head(b)
  // A tail like a bell rope.
  b.line(ink, 594, 84, 612, 150, 6)
  b.line(skin[2], 594, 84, 612, 150, 4)
  b.disk(ink, 612, 154, 7, 9)
  b.disk('#7a4260', 612, 154, 5, 7)
})

function blanket({ d }) {
  for (let x = 232; x < 446; x++) {
    const top = Math.round(spine(x)) - 3
    const long = 84 + Math.round(5 * Math.sin(x / 7))
    d(ink, x, top - 1, 1, long + 3)
    d('#7a4260', x, top, 1, long)
    d('#9f514b', x, top, 1, 3)
    d(x % 8 < 4 ? '#ffc08a' : '#7a4260', x, top + 6, 1, 2)
    d(x % 8 < 4 ? '#ffc08a' : '#7a4260', x, top + long - 8, 1, 2)
    // Rails and sleepers, stitched all the way across.
    const u = (x - 232) % 18
    if (u < 5) d('#5a3158', x, top + 28, 1, 26)
    for (const v of [32, 48]) d('#ffc08a', x, top + v, 1, 2)
    if (x % 6 < 2) d('#ed965b', x, top + long, 1, 7)
  }
}

function head(b) {
  const { d } = b
  // The neck comes out low, the head hangs a little.
  for (let n = 0; n < 78; n++) {
    const [x, y] = [150 - n, 88 + n * 0.42]
    b.disk(ink, x, y, 33 - n * 0.08)
  }
  for (let n = 0; n < 78; n++) {
    const [x, y] = [150 - n, 88 + n * 0.42]
    b.disk(skin[2], x, y, 31 - n * 0.08)
  }
  for (let n = 0; n < 78; n += 11)
    for (let v = -22; v < 24; v++) d(skin[1], 150 - n + (v * v) / 90, 88 + n * 0.42 + v, 1, 1)
  b.disk(ink, 62, 124, 45, 35)
  b.disk(skin[2], 62, 124, 43, 33)
  b.disk(skin[3], 58, 112, 33, 19)
  b.disk(skin[4], 56, 102, 19, 6)
  // Snout, short and round, and a mouth that is content.
  b.disk(ink, 24, 139, 23, 20)
  b.disk(skin[2], 24, 139, 21, 18)
  b.disk(skin[3], 22, 134, 15, 10)
  d(ink, 11, 133, 3, 4)
  d(ink, 20, 131, 3, 4)
  for (let u = 0; u < 30; u++) d(ink, 14 + u, 150 + Math.round(4 * Math.sin((u / 30) * Math.PI)), 1, 2)
  // A small ear, laid back.
  b.disk(ink, 94, 104, 19, 14)
  b.disk(skin[1], 95, 105, 16, 11)
  b.disk('#7a4260', 97, 106, 9, 6)
  // Creases under the eye.
  for (const [u, v, w] of [
    [44, 136, 14],
    [48, 141, 11],
    [70, 150, 20],
  ])
    d(skin[1], u, v, w, 1)
}

const leg = sheet(76, 124, (b, w, h) => {
  const { d } = b
  for (let y = 0; y < h; y++) {
    const half = Math.round(
      28 - 5 * Math.sin((y / h) * Math.PI) + (y > h - 22 ? (y - h + 22) * 0.35 : 0),
    )
    d(ink, 38 - half - 1, y, 2 * half + 2, 1)
    for (let u = -half; u < half; u += 2) {
      const n = u / half
      const fold = (y + 6 * drift(u * 0.08, y * 0.03, 9)) % 14 < 2
      d(skin[Math.max(0, (n < -0.55 ? 3 : n < 0.3 ? 2 : 1) - (fold ? 1 : 0))], 38 + u, y, 2, 1)
    }
  }
  for (const u of [16, 30, 45]) {
    b.disk(ink, u, h - 5, 8, 7)
    b.disk('#c9b8b0', u, h - 5, 6, 5)
  }
  d(ink, 6, h - 2, 64, 2)
})

const feet = [
  [150, 0],
  [250, 0.5],
  [430, 0.25],
  [530, 0.75],
]

/** Her feet stand at `y`; `x` is the middle of her. */
export function agnes(b, x, y, w, line, t) {
  const { ctx } = b
  const middle = Math.round(-ctx.getTransform().e + ctx.canvas.width / 2)
  if (Math.abs(middle - x) > 760) return
  const left = Math.round(x - wide / 2)
  const beat = w.reduced ? 0.1 : line.phi / 190
  // While the country stands she sits down a little lower, and breathes.
  const rest = line.speed === 0
  const bob = w.reduced
    ? 0
    : Math.round(rest ? 1.5 * Math.sin(t * 1.4) : 3 * Math.sin(beat * Math.PI * 4))
  const top = y - high + bob + (rest ? 10 : 0)
  const one = (foot, far) => {
    const [u, part] = foot
    const k = (((beat + part) % 1) + 1) % 1
    // Three parts of the time a foot is on the ground and goes back with it, one part it is lifted forward.
    const down = k < 0.72
    const go = down ? k / 0.72 : 1 - (k - 0.72) / 0.28
    const lift = down || rest ? 0 : Math.round(20 * Math.sin(((k - 0.72) / 0.28) * Math.PI))
    leg.flat(
      ctx,
      left + u - 38 + (rest ? 0 : Math.round(34 * (go - 0.5))) + (far ? 26 : 0),
      y - 124 - lift - (far ? 5 : 0),
    )
  }
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * 0.72
  for (const foot of [feet[1], feet[3]]) one(foot, true)
  ctx.globalAlpha = before
  for (const foot of [feet[0], feet[2]]) one(foot, false)
  body.flat(ctx, left, top)
  eye(b, left + 45, top + 118, t, w)
  ropes(b, left, top)
  // The lamp at her brow.
  const [u, v] = [left + 34, top + 90]
  b.d(ink, u - 5, v - 7, 11, 13)
  b.d('#ed965b', u - 4, v - 5, 9, 10)
  b.d('#fff3bb', u - 2, v - 3, 5, 6)
  emit(ctx, u, v, 190, 0xffb060, 1.1 * before)
}

function eye(b, x, y, t, w) {
  const shut = !w.reduced && t % 5.3 < 0.22
  b.disk(ink, x, y, 7, shut ? 2 : 6)
  if (shut) return
  b.disk('#1a1428', x, y, 5)
  b.d('#ffcc87', x - 3, y - 3, 3, 3)
  b.d('#fff3bb', x + 1, y + 1, 1, 1)
  b.d(skin[1], x - 8, y - 7, 16, 3)
}

// Two ropes over her shoulders, up to the line.
function ropes(b, left, top) {
  for (const [from, to] of [
    [168, 330],
    [196, 470],
  ]) {
    for (let v = 0; v < 126; v++) {
      const x = left + from + Math.round(12 * Math.sin(v / 40))
      const y = top + Math.max(0, Math.round(spine(from))) + v - 4
      if (y > top + 134) break
      b.d(ink, x - 1, y, 7, 1)
      b.d(v % 6 < 3 ? '#d4a27c' : '#a5743c', x, y, 5, 1)
    }
    b.line(ink, left + from + 2, top + spine(from) - 2, left + to, top - 40, 6)
    b.line('#d4a27c', left + from + 2, top + spine(from) - 2, left + to, top - 40, 4)
  }
}
