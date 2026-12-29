import { ink, cream, peach, rose } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { star } from '../../../interiors/details.js'
import { fish, pier, tiles, flywheel, paddles, pipe, rim } from './craft.js'

const S = Math.sin
function pool({ d, rnd }, base, gleam) {
  d(base, -180, 21, 1040, 430)
  d(gleam, -180, 21, 1040, 2)
  for (let i = 0; i < 350; i++) {
    const x = rnd() * 1040 - 180,
      y = 24 + rnd() * 118
    d(i % 3 ? '#142946' : gleam, x, y, 3 + rnd() * 23)
  }
}
function ripples({ d }, t, color) {
  for (let i = 0; i < 43; i++)
    d(color, ((i * 89) % 697) - 62 + 7 * S(t + i), 22 + ((i * 43) % 72), 6 + S(i + t * 2) * 5)
}

function eaves({ d }, x, y, span) {
  for (let i = -span; i <= span; i++) {
    const k = Math.abs(i / span)
    const h = 9 * k * k + 6 * k ** 12
    d(ink, x + i, y - h, 1, 13)
    d(i % 6 ? '#384567' : '#557a94', x + i, y - h, 1, 6)
    d('#95cbd6', x + i, y - h)
    d(rose, x + i, y - h + 8, 1, 2)
    if (i % 7 === 0) d(peach, x + i, y - h + 10, 2, 2)
  }
}

export function tide(b, { floors: [low, high] }) {
  const { d, disk, rnd, line } = b
  d('#121b40', -180, -400, 1040, 424)
  for (let i = 0; i < 340; i++) d(i % 9 ? '#5171a3' : '#b0dedf', rnd() * 1040 - 180, -rnd() * 400)
  for (const r of [86, 70, 56]) disk('#486ca12c', 310, -299, r)
  disk('#d2f5f0', 310, -299, 44)
  disk('#263961', 324, -313, 41)
  for (let j = 0; j < 3; j++) {
    for (let x = -180; x < 860; x++) {
      const h = 139 - 53 * j + 28 * S(x * 0.017 + j) + 23 * S(x * 0.041 + j) + 3 * rnd()
      d(['#354f7b', '#233864', '#192747'][j], x, -h, 1, h + 22)
    }
    for (let i = 0; i < 32; i++)
      d('#628ab64a', rnd() * 950 - 164, -198 - j * 45 + rnd() * 24, 14 + rnd() * 88, 1 + rnd() * 3)
  }
  for (const x of [-37, 63, 529, 653]) {
    const levels = x === 63 ? 3 : 5
    for (let j = levels - 1; j >= 0; j--) {
      const y = -81 - 35 * j
      d('#141f3e', x - 23, y, 47, 102)
      for (let a = -2; a <= 2; a++) {
        d('#76435c', x + a * 8, y + 14, 5, 13)
        if ((j + a) % 3) d('#d58975', x + a * 8, y + 14, 3, 9)
      }
      eaves(b, x, y, 43 - j * 4)
    }
    d(ink, x - 1, -82 - 35 * levels, 3, 36)
    disk(peach, x, -82 - 35 * levels, 2)
  }
  // The gate pagoda opens onto the moonlit water that led here from the bridge.
  d(ink, 45, -47, 35, 47)
  d('#a84d52', 47, -45, 31, 45)
  d('#eb9568', 47, -45, 3, 45)
  d(rose, 46, -46, 33, 3)
  d('#0f1a36', 51, -41, 23, 41)
  disk('#d2f5f0', 62, -33, 5)
  for (let i = 0; i < 8; i++) {
    const w = 3 + i
    d(i % 3 ? '#74a9bf' : '#93e6fb', 62 - w, -24 + i * 3, w * 2, (i % 2) + 1)
  }
  pool(b, '#193558', '#355a82')
  for (const x of [169, 375]) {
    pier(b, x, high.y, 23, '#522e4a', '#a24e52', peach)
    d(ink, x - 9, -244, 19, 100)
    d('#a84d52', x - 7, -244, 14, 100)
    d('#eb9568', x - 6, -244, 3, 100)
    d(ink, x - 13, -161, 27, 17)
    d('#73435a', x - 11, -157, 23, 12)
    d('#a84d52', x - 11, -157, 8, 12)
    d(rose, x - 12, -160, 25, 3)
  }
  eaves(b, 272, -243, 157)
  d('#753548', 126, -220, 292, 7)
  d(peach, 126, -220, 292, 2)
  // The lower shrine frames the crest of a tiled wave.
  for (let x = 206; x <= 342; x += 34) {
    for (let i = 0; i < 4; i++) rim(b, x, -37, 28 - i * 6, '#426388', 2)
    d('#192747', x - 28, -36, 57, 36)
  }
  for (const x of [115, 273, 430]) {
    for (const dir of [-1, 1]) line('#443450', x, 51, x + 35 * dir, 7, 5)
    d(ink, x - 5, 12, 11, 42)
    d('#73435a', x - 4, 12, 4, 42)
    d('#487095', x - 10, 53, 23, 2)
  }
  for (let i = 0; i < 5; i++) {
    const x = 191 + i * 42,
      y = -87 - 13 * S(i * 0.8)
    d(ink, x, -134, 2, y + 134)
    disk(ink, x, y, 12, 14)
    disk('#ae5761', x, y, 10, 12)
    d('#ef926c', x - 6, y - 9, 13, 18)
    for (const a of [-12, 10]) d(ink, x - 8, y + a, 17, 3)
    d(rose, x - 1, y + 12, 3, 9)
  }
  // Cattails root in the pool. The two behind the deck grow tall enough to see over it.
  for (const [x, rise] of [
    [-10, 0],
    [96, 22],
    [380, 22],
    [520, 0],
  ])
    for (let j = -4; j <= 4; j++) {
      const h = rise + 23 + 12 * S(x + j)
      line('#20414a', x, 19, x + j * 4, 22 - h, 3)
      line('#4a8376', x, 19, x + j * 4, 22 - h)
      if (j % 2) d('#cf7863', x + j * 4 - 1, 22 - h, 3, 7)
    }
  for (const floor of [low, high]) tiles(b, floor, ['#492c48', '#9d515c', '#ffc283'], 29)
}

export function tideLife(b, t, lit) {
  const { disk, d, ctx } = b
  ripples(b, t, '#759ccb')
  for (let i = 0; i < 4; i++) {
    const a = t * 0.39 + i * 1.58
    fish(
      b,
      267 + 155 * S(a),
      66 + 14 * S(a * 2 + i),
      Math.cos(a) > 0 ? 1 : -1,
      t + i,
      i % 2 ? '#ff9761' : '#5db7c8',
      cream,
    )
  }
  if (lit) {
    disk('#e7fff5', 310, -299, 43)
    emit(ctx, 310, -299, 130, 0x90e8ff)
    for (let i = 0; i < 5; i++) {
      const x = 191 + i * 42,
        y = -87 - 13 * S(i * 0.8)
      d(peach, x - 6, y - 9, 13, 18)
      star(b, x, y, 5)
      emit(ctx, x, y, 47, 0xff9355)
    }
    for (let j = 0; j < 19; j++) d('#97dcdf', 295 + S(j + t) * 18, 25 + j * 4, 6 + S(t + j) * 6)
  }
}

// Gratings sit flush with the walkable surface. The upper one feeds the
// wheel, and two more take the overflow straight into the cistern.
function drain({ d }, x, y) {
  d(ink, x - 15, y, 31, 16)
  d(rose, x - 14, y + 1, 29, 12)
  d(peach, x - 14, y, 29, 2)
  for (let i = -2; i <= 2; i++) {
    d(ink, x + i * 5 - 2, y + 3, 4, 9)
    d('#287279', x + i * 5 - 1, y + 3, 2, 6)
  }
  d('#853f48', x - 11, y + 13, 23, 3)
  d(peach, x - 10, y + 13, 19)
}

export function spring(b, { floors: [low, high] }) {
  const { d, disk, rnd, hanging } = b
  d('#101c32', -180, -400, 1040, 430)
  for (let x = -164; x < 840; x += 95) {
    disk('#25475c', x, -235, 45, 68)
    d('#25475c', x - 45, -235, 91, 257)
    disk('#132b42', x, -231, 37, 62)
    d('#132b42', x - 37, -231, 75, 245)
    for (let j = 0; j < 13; j++) {
      d('#184359', x - 26 + rnd() * 42, -260 + rnd() * 259, 1 + rnd() * 6, 42)
      d('#416076', x + 38, -240 + j * 20, 13, 2)
    }
    hanging(x + 14, -303, 37 + rnd() * 54)
  }
  pool(b, '#133846', '#276375')
  for (const x of [179, 405]) pier(b, x, high.y, 22, '#2b3651', '#527185', '#83c4b2')
  // Footings carry the lower deck out of the pool, beneath the rock and both piers.
  for (const x of [-14, 179, 405]) {
    d(ink, x - 14, low.y + 12, 29, 42)
    d('#2b3651', x - 12, low.y + 12, 25, 40)
    d('#527185', x - 11, low.y + 12, 6, 40)
    d('#83c4b2', x - 16, 53, 33, 2)
  }
  for (const x of [18, 307, 547]) {
    pipe(b, x, -400, 136, true)
    d(ink, x - 25, -280, 51, 43)
    d('#506279', x - 23, -277, 47, 37)
    d('#76928e', x - 23, -277, 47, 5)
    d('#25455d', x - 19, -266, 39, 24)
    for (const s of [-1, 1]) {
      disk(ink, x + s * 14, -265, 6)
      disk(peach, x + s * 14, -265, 3)
    }
    d(ink, x - 15, -253, 31, 18)
    // The middle fall divides at the two tilting gutters.
    if (x === 307) continue
    d('#156177', x - 12, -248, 25, 269)
    d('#4eafad', x - 10, -248, 4, 269)
    d('#247e8a', x - 3, -248, 11, 269)
  }
  pipe(b, 10, -325, 538)
  pipe(b, 113, -106, 281)
  pipe(b, 133, -107, 105, true)
  pipe(b, 375, -107, 105, true)
  for (const x of [405]) {
    const y = high.y
    d(ink, x - 14, y - 31, 29, 31)
    d('#714151', x - 12, y - 29, 25, 27)
    for (let j = -1; j <= 1; j++) d('#be6d53', x + j * 7 - 3, y - 27, 5, 24)
    for (const z of [y - 28, y - 7]) {
      d('#30314d', x - 13, z, 27, 6)
      d('#9aa29a', x - 12, z, 24, 2)
    }
    d(peach, x - 7, y - 30, 11, 2)
  }
  for (const s of [-1, 1]) {
    b.line(ink, 260, -67, 260 + s * 52, -7, 7)
    b.line(rose, 262, -67, 262 + s * 52, -4, 4)
  }
  flywheel(b, 263, -66, 55)
  for (const floor of [low, high]) tiles(b, floor, ['#293551', '#457080', '#94dec6'])
  drain(b, 307, high.y)
  drain(b, 18, low.y)
  drain(b, 320, low.y)
}

function spill({ d }, x, top, bottom, t) {
  const h = bottom - top
  d('#238797', x - 6, top, 13, h)
  d('#65cfc2', x - 5, top, 3, h)
  d('#46b9b1', x, top, 4, h)
  for (let i = -2; i <= 2; i++) {
    const dy = (t * 118 + (i + 2) * 13) % h
    d('#b6ffde', x + i * 2, top + dy, 1, Math.min(5, h - dy))
    d('#9ce8d7', x + i * 4 - 2, bottom - Math.abs(S(t * 6 + i)) * 3, 5, 2)
  }
}

export function springLife(b, t, lit) {
  const { d, ctx } = b
  ripples(b, t, '#59b6b0')
  for (const x of [18, 307, 547]) {
    if (x === 307) {
      spill(b, x, -242, lit ? -144 : -221, t)
      continue
    }
    const end = x === 18 ? 0 : 21
    for (let i = 0; i < 13; i++) {
      const y = -248 + ((t * (lit ? 193 : 87) + i * 53) % (end + 248))
      d(lit ? '#b6ffde' : '#61cfc9', x - 12 + i * 2, y, 1, Math.min(end - y, 6 + (i % 5)))
      d(i % 2 ? '#95dace' : '#2a8f99', x - 17 + i * 2, end - 3 - Math.abs(S(t * 5 + i)) * 6, 5, 3)
    }
    if (lit) emit(ctx, x, end - 2, 64, 0x67ffe9)
  }
  spill(b, 18, 16, 21, t)
  const angle = lit ? t * 0.84 : 0
  if (lit) {
    spill(b, 303, -128, -92, t)
    spill(b, 320, 16, 21, t)
    // Each passing bucket pours out on the descending side of the wheel.
    for (let i = 0; i < 7; i++) {
      const p = ((angle * 4) / Math.PI + i / 7) % 1
      d(i % 2 ? '#6ed7cb' : '#b6ffde', 306 + p * 15, -47 + p * p * 42, 2, 2 + p * 3)
    }
    emit(ctx, 263, -66, 78, 0x6ce5cb)
  } else {
    d(ink, 295, -129, 25, 4)
    d(rose, 296, -128, 23, 2)
    d('#83c4b2', 302, -125 + ((t * 31) % 26), 2, 4)
  }
  paddles(b, 263, -66, 55, angle, lit ? '#85ffce' : rose)
}
