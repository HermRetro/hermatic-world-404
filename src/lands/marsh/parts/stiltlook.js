import { ink } from '../../../art/brush.js'
import { hull, poses } from '../../kit/behind/marks.js'
import { seen } from '../../kit/paint/flood.js'

// How the heron of the marsh is drawn. She is far too large for the picture: from the boards one sees two grey
// trunks, and sometimes a head. Her legs are long posts, her neck is laid row by row, the rest is made once.
const R = Math.round
const S = Math.sin
const plume = { ink, shade: '#33454f', body: '#566a6d', light: '#82948c', rim: '#b3bfa9' }
const bark = { shade: '#272a38', body: '#3b3d4a', light: '#6d7078' }

// ---- legs

/** One leg from the knee down to its toes. `skip` is a band of rows where boards run across in front of it. */
export function shank(b, x, top, foot, skip) {
  const view = seen(b)
  const from = Math.max(top, view.top - 4)
  const to = Math.min(foot, view.bottom + 4)
  const u = R(x)
  if (u < view.left - 20 || u > view.right + 20) return
  const parts =
    skip && skip[0] < to && skip[1] > from
      ? [
          [from, skip[0]],
          [skip[1], to],
        ]
      : [[from, to]]
  for (const [a, z] of parts) {
    if (z <= a) continue
    b.d(ink, u - 6, a, 12, z - a)
    b.d(bark.shade, u - 5, a, 10, z - a)
    b.d(bark.body, u - 5, a, 7, z - a)
    b.d(bark.light, u - 5, a, 1, z - a)
    // Scales, like the rings of a post that has stood in water for a long time.
    for (let v = Math.ceil((a - foot) / 23) * 23 + foot; v < z - 2; v += 23) {
      const n = R((foot - v) / 23)
      const [at, long] = [u - 5 + ((n * 5) % 3) * 2, 3 + ((n * 7) % 4)]
      b.d(ink, at, v, long, 1)
      b.d(bark.light, at, v + 1, long - 1, 1)
    }
  }
  if (foot > view.bottom + 20) return
  for (const [du, dv] of [
    [-22, 3],
    [24, 3],
    [11, 5],
  ]) {
    b.line(ink, u, foot - 7, u + du, foot + dv - 4, 6)
    b.line(bark.body, u, foot - 6, u + du, foot + dv - 3, 3)
  }
}

/** Her knee, and from there up into the feathers: thin and bare below, thick and shaggy above. */
export function thigh(b, knee, hip, side) {
  const view = seen(b)
  if (Math.max(knee.y, hip.y) < view.top - 12) return
  const long = Math.max(Math.abs(hip.y - knee.y), 1)
  const down = Math.sign(hip.y - knee.y) || -1
  const slant = (hip.x - knee.x) / long
  // Seen from the side a slanting leg is as thick as a standing one.
  const wider = Math.min(3, Math.hypot(1, slant))
  for (let v = 0; v <= long; v += 2) {
    const y = R(knee.y + down * v)
    if (y < view.top - 2 || y > view.bottom) continue
    const u = v / long
    const x = knee.x + (hip.x - knee.x) * u - side * 12 * S(u * Math.PI)
    const feathers = Math.max(0, u - 0.45) * 26 + (u > 0.5 ? ((v * 7) % 11) * 0.4 : 0)
    const half = (5 + feathers) * wider
    const left = R(x - half)
    const [shade, body, light] =
      u > 0.52 ? [plume.shade, plume.body, plume.light] : [bark.shade, bark.body, bark.light]
    b.d(ink, left - 1, y, 2 * half + 2, 2)
    b.d(shade, left, y, 2 * half, 2)
    b.d(body, left, y, 1.4 * half, 2)
    if (v % 10 < 7) b.d(light, left, y, Math.max(1, half * 0.25), 2)
  }
  b.disk(ink, knee.x, knee.y - 1, 10, 12)
  b.disk(bark.body, knee.x, knee.y - 1, 8, 10)
  b.disk(bark.light, knee.x - 3, knee.y - 4, 3, 5)
}

// ---- the trunk of her, hung with feathers like reeds

const shape = [
  [-92, 6],
  [-66, -22],
  [-20, -42],
  [32, -44],
  [70, -28],
  [82, -4],
  [66, 20],
  [24, 32],
  [-30, 28],
  [-70, 18],
]
const trunk = poses(
  230,
  130,
  (b) => {
    hull(
      b,
      ink,
      shape.map(([x, y]) => [x * 1.03, y * 1.06]),
    )
    hull(b, plume.shade, shape)
    hull(
      b,
      plume.body,
      shape.map(([x, y]) => [x * 0.96 + 2, y * 0.8 - 6]),
    )
    hull(
      b,
      plume.light,
      shape.map(([x, y]) => [x * 0.72 + 12, y * 0.42 - 20]),
    )
    // Row upon row of long feathers. The lowest hang down past her knees like something in a ditch.
    for (let row = 0; row < 5; row++)
      for (let n = 0; n < 15; n++) {
        const u = -78 + n * 10.4 + (row % 2) * 5
        const v = -26 + row * 11 + (u / 34) ** 2 * (row < 2 ? 2 : -1.4)
        const long = 13 + ((n * 7 + row * 5) % 8)
        b.line(plume.shade, u + 2, v + 2, u - long * 0.45 + 2, v + long, 2)
        b.line(row < 2 ? plume.rim : plume.light, u, v, u - long * 0.45, v + long - 1)
      }
    for (let n = 0; n < 26; n++) {
      const u = -88 + n * 6.2
      const long = 16 + ((n * 11) % 19) + (u < -40 ? 12 : 0)
      const v = 26 - (u / 40) ** 2 * 3
      b.line(ink, u - 1, v, u - 7, v + long, 3)
      b.line(n % 3 ? plume.shade : plume.body, u, v, u - 6, v + long - 2)
    }
    for (let u = -52; u < 58; u++) b.d(plume.rim, u, -36 - 8 * S(((u + 52) / 110) * Math.PI), 1, 1)
  },
  65,
)
export const body = (b, x, y, side) => trunk(b.ctx, x, y + 0, 0, side < 0)

// ---- her neck

/** From her breast to her head, in whole rows, with the bend every neck of a heron has. */
export function neck(b, from, to, side) {
  const view = seen(b)
  const long = Math.max(1, Math.abs(to.y - from.y))
  const down = Math.sign(to.y - from.y) || 1
  const bend = Math.min(26, long * 0.16)
  const at = (u) => {
    const eased = u * u * (3 - 2 * u)
    return from.x + (to.x - from.x) * eased + side * bend * S(u * Math.PI * 2)
  }
  let last = at(0)
  for (let v = 0; v <= long; v += 2) {
    const y = R(from.y + down * v)
    const u = v / long
    const x = at(u)
    const slant = Math.min(5, Math.abs(x - last) / 2)
    last = x
    if (y < view.top - 2 || y > view.bottom) continue
    const half = R((10 - 3.5 * u) * Math.sqrt(1 + slant * slant))
    const left = R(x) - half
    b.d(ink, left - 1, y, 2 * half + 2, 2)
    b.d(plume.shade, left, y, 2 * half, 2)
    b.d(plume.body, left, y, R(1.5 * half), 2)
    b.d(plume.light, left, y, Math.max(1, R(half * 0.35)), 2)
    // Down its front goes a pale stripe that somebody has dotted.
    const front = R(x + side * half * 0.35)
    b.d(plume.rim, front - 1, y, 3, 2)
    if (v % 14 < 5) b.d(ink, front, y, 1, 2)
    // Its feathers do not lie quite flat.
    if (v % 18 === 6) b.d(plume.shade, side > 0 ? left - 4 : left + 2 * half + 1, y, 4, 2)
  }
}

// ---- her head

// Two ways of holding it: level, to look at somebody, and down, to pick something up. Each with her pale lid
// over the eye, wide open, shut, and with her beak a little open.
const lids = { calm: 0, wide: 1, shut: 2, open: 3 }
/** Where the tip of her beak is, counted from the middle of her head. */
export const tips = { level: [50, 13], down: [13, 45] }

function beak(b, down, open) {
  const [tx, ty] = tips[down ? 'down' : 'level']
  const long = 38
  for (let n = 0; n <= long; n++) {
    const u = n / long
    const x = 9 + (tx - 9) * u
    const y = 6 + (ty - 6) * u
    const half = 5.5 * (1 - u) ** 0.8 + 1
    if (down) {
      b.d(ink, x - half - 1, y, 2 * half + 2 + (open ? 3 : 0), 2)
      b.d('#c57351', x - half, y, half, 1)
      b.d('#9f514b', x, y, half, 1)
      if (n < 26) b.d('#ffcc87', x - half, y, 1, 1)
      if (open) b.d(ink, x + 1, y, 1 + 3 * u, 2)
    } else {
      b.d(ink, x, y - half - 1, 2, 2 * half + 2 + (open ? 3 : 0))
      b.d('#c57351', x, y - half, 1, half)
      b.d('#9f514b', x, y, 1, half)
      if (n < 26) b.d('#ffcc87', x, y - half, 1, 1)
      if (open) b.d(ink, x, y, 2, 1 + 3 * u)
    }
  }
}

const skull = poses(
  150,
  120,
  (b, n) => {
    const down = n >= 4
    const lid = n % 4
    // Long black feathers from behind her eye.
    for (const [du, dv, thick] of down
      ? [
          [-20, -26, 4],
          [-28, -18, 3],
        ]
      : [
          [-40, -6, 4],
          [-46, 4, 3],
        ])
      b.line(ink, -6, -8, du, dv, thick)
    beak(b, down, lid === lids.open)
    b.disk(ink, 0, 0, 16, 14)
    b.disk(plume.body, 0, 0, 14, 12)
    b.disk(plume.light, -1, -4, 12, 7)
    b.d(plume.rim, -8, -11, 14, 1)
    b.disk(plume.rim, 3, 7, 7, 3)
    // An eye as large as a plate, and a lid that lies on it quite flat.
    const [x, y] = [5, -2]
    if (lid === lids.shut) {
      b.disk(ink, x, y, 8, 7)
      b.disk(plume.rim, x, y, 7, 6)
      b.d(ink, x - 7, y + 3, 15, 1)
      return
    }
    b.disk(ink, x, y, 8, 8)
    b.disk('#e2d79a', x, y, 7, 7)
    b.disk('#fff3bb', x - 1, y - 1, 5, 5)
    if (lid !== lids.calm) return void b.d(plume.rim, x - 6, y - 8, 12, 2)
    for (let v = -7; v < -1; v++) {
      const half = R(Math.sqrt(49 - v * v))
      b.d(plume.rim, x - half, y + v, 2 * half + 1, 1)
    }
    b.d(ink, x - 7, y - 1, 15, 1)
  },
  60,
)

/** `look` is where her pupil goes, -1 to 1 along her beak and up or down. */
export function head(b, x, y, side, { down = false, lid = 'calm', look = [0, 0] } = {}) {
  const [u, v] = [R(x), R(y)]
  skull(b.ctx, u, v, lids[lid] + (down ? 4 : 0), side < 0)
  if (lid === 'shut') return
  const px = u + side * R(5 + 3 * look[0])
  // A half-closed eye leaves less space to look up. Keep the pupil below
  // the eyelid even if the visitor jumps above the bird's head.
  const py = v + (lid === 'calm' ? Math.max(0, R(2 * look[1])) : -1 + R(2 * look[1]))
  b.d(ink, px - 2, py - 2, 4, lid === 'calm' ? 4 : 5)
  b.d('#fff3bb', px - 1, py - 1, 1, 1)
}

// ---- in the water

/** What the lake shows of her is the whole bird, however far up the rest of her is. */
export function below(b, legs, middle, surface, side, dip) {
  const hip = surface - 22
  for (const x of legs) {
    const way = Math.sign(x - middle)
    b.line(ink, x, hip, middle + way * 26, hip - 16, 9)
    b.line(bark.body, x + 1, hip + 1, middle + way * 26, hip - 15, 6)
    b.d(ink, R(x) - 5, hip, 11, surface - hip)
    b.d(bark.light, R(x) - 4, hip, 7, surface - hip)
  }
  const flat = (wide, high, up) =>
    shape.map(([x, y]) => [middle + side * x * wide, hip - 20 - up + y * high])
  hull(b, ink, flat(0.94, 0.5, 0))
  hull(b, plume.body, flat(0.9, 0.44, 0))
  hull(b, plume.light, flat(0.66, 0.26, 7))
  // It is her feathers one knows her by.
  for (let n = 0; n < 17; n++) {
    const u = middle + side * (-74 + n * 8)
    const long = 7 + ((n * 11) % 9)
    const v = hip - 13 - (n < 3 ? 6 - n * 2 : 0)
    b.line(ink, u - 1, v, u - side * 5, v + long, 3)
    b.line(n % 3 ? plume.light : plume.rim, u, v, u - side * 4, v + long - 2)
  }
  // Her neck goes up over the back and comes down in front, to the water and to her own picture.
  const front = middle + side * (92 + dip * 8)
  const eye = hip - 40 + dip * 40
  neck(b, { x: middle + side * 54, y: hip - 26 }, { x: front, y: eye }, side)
  skull(b.ctx, front, eye, lids.wide, side < 0)
  b.d(ink, front + side * 6 - 2, eye - 3, 4, 5)
}
