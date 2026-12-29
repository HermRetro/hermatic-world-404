import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { brush } from '../../art/brush.js'
import { blend } from './palettes.js'

const { sin, cos, PI, round } = Math
const line = 112
const half = 92

// The calves come up in the wake first. The adult breaks the surface
// ahead of the bow, after the wreck has passed. Times run forward on
// either crossing. Offsets are relative to the boat in its own bearing.
const pod = [
  { start: 5.65, duration: 4.7, offset: 186, size: 0.56, lift: 14, beat: 3.1 },
  { start: 3.4, duration: 5.2, offset: 112, size: 0.71, lift: 24, beat: 2.6 },
  { start: 8.9, duration: 7.1, offset: -145, size: 1, lift: 36, beat: 2.1 },
]

// Each section inherits the end of the preceding one. Pitch travels
// back from the shoulders, then the flukes spread as the head submerges.
export function swimming(u, lift, beat) {
  const rise = smooth(u / 0.23)
  const launch = smooth((u - 0.31) / 0.23)
  const plunge = smooth((u - 0.54) / 0.22)
  const dive = smooth((u - 0.62) / 0.25)
  const y = 37 - 42 * rise - lift * launch + (lift + 17) * plunge + 68 * smooth((u - 0.73) / 0.27)
  function pitch(v) {
    return (
      0.58 * (1 - smooth(v / 0.29)) +
      (lift / 46) * smooth((v - 0.3) / 0.17) -
      (lift / 46 + 1.47) * smooth((v - 0.46) / 0.31)
    )
  }
  const spine = []
  let x = 0,
    h = y
  for (let i = 0; i <= 5; i++) {
    const f = i / 5
    const a = pitch(u - f * 0.126) + (0.05 + 0.39 * f) * sin(beat - 3.9 * f) * (1 - dive)
    spine.push({ x, y: h, a })
    x += 11 * cos(a)
    h += 11 * sin(a)
  }
  return { spine, fin: 0.52 + 0.44 * sin(beat - 1) + 0.53 * launch - dive, dive }
}

function whale(b, p, size, dir, age, swimmer) {
  const { spine, fin, dive } = swimming(age / swimmer.duration, swimmer.lift, age * swimmer.beat)
  const dark = blend(p.near, '#0a172f', 0.55)
  const back = blend(p.mid, '#273356', 0.57)
  const silver = blend(p.haze, '#a5edf0', 0.63)
  const belly = blend(silver, back, 0.48)
  const point = (i, along, across) => {
    const { x, y, a } = spine[i]
    return [
      half - dir * size * (x + along * cos(a) - across * sin(a)),
      line + size * (y + along * sin(a) + across * cos(a)),
    ]
  }
  const head = (x, y) => point(0, x, y)
  const fluke = (x, y) => point(5, x, y)
  const side = (widths) => widths.map((w, i) => point(i, 0, w))
  const profile = [
    [-39, -3],
    [-36, -7],
    [-26, -12],
    [-11, -15],
    [0, -15],
  ]
  const crown = profile.map(([x, y]) => head(x, y))
  const top = side([-15, -14, -11, -8, -5, -3])
  const keel = side([15, 12, 8, 5, 3, 2])
  const jaw = [
    [-11, 15],
    [-24, 12],
    [-33, 7],
    [-39, 1],
  ].map(([x, y]) => head(x, y))
  // Notched, paired flukes. The foreshortened lobe opens toward
  // the viewer on the last upstroke.
  for (const s of [-1, 1]) {
    const w = s * (s < 0 ? 12 + 9 * dive : 7 + 15 * dive)
    hull(b, dark, [
      fluke(-5, 0),
      fluke(0, w * 0.62),
      fluke(7, w),
      fluke(13, w * 1.06),
      fluke(10, w * 0.6),
      fluke(13, w * 0.23),
      fluke(9, 0),
      fluke(2, -s * 2),
    ])
    hull(b, back, [fluke(-2, 0), fluke(2, w * 0.62), fluke(11, w), fluke(6, w * 0.42)])
    b.line(belly, ...fluke(3, w * 0.78), ...fluke(11, w))
  }
  hull(b, dark, [
    point(2, -6, -8),
    point(2, 4, -16),
    point(2, 8, -16),
    point(2, 6, -12),
    point(3, 2, -5),
  ])
  hull(b, dark, [...crown, ...top.slice(1), ...keel.reverse(), ...jaw])
  hull(b, back, [...crown, ...top.slice(1), ...side([-5, -6, -5, -4, -3, -2]).reverse(), head(-22, -7)])
  hull(b, belly, [
    head(-38, 0),
    head(-22, 5),
    head(-5, 7),
    point(2, 0, 6),
    point(1, 0, 11),
    head(-10, 14),
    head(-24, 11),
    head(-33, 6),
  ])
  for (let i = 0; i < 3; i++)
    b.line(back, ...head(-31 + i * 2, 4 + i * 2), ...head(-9 + i * 2, 8 + i * 2))
  // A short rim on the sunward shoulder and a constellation of scars.
  b.line(silver, ...head(-30, -10), ...head(-13, -14))
  b.line(belly, ...head(-13, -14), ...head(2, -14))
  for (let i = 0; i < 6; i++) b.d(belly, ...head(i * 3 + 1, -10 + ((i * 7) % 5)), (i % 3) + 1)
  // The brow and eyelid roll with the skull. Calves keep a smaller pupil.
  b.line(dark, ...head(-36, 1), ...head(-21, 4))
  b.line(belly, ...head(-20, -2), ...head(-14, -4))
  b.disk(dark, ...head(-14, 0), 3 * size, 2 * size)
  if (Math.abs(age - swimmer.duration * 0.51) > 0.1) {
    b.disk(silver, ...head(-14, 0), size * 1.5)
    b.d(dark, ...head(-15, 0))
    b.d(p.light, ...head(-14, -1))
  }
  const paddle = (x, y) => head(-4 + x * cos(fin) - y * sin(fin), 6 + x * sin(fin) + y * cos(fin))
  hull(b, dark, [
    paddle(-2, -3),
    paddle(8, -5),
    paddle(25, -4),
    paddle(35, 0),
    paddle(29, 3),
    paddle(14, 5),
    paddle(1, 3),
  ])
  hull(b, back, [paddle(0, -2), paddle(10, -4), paddle(24, -3), paddle(33, 0), paddle(15, 1)])
  b.line(silver, ...paddle(14, 4), ...paddle(31, 1))
  // One exhalation while the blowhole is clear. Droplets fan out,
  // turn over under gravity and separate from the descending head.
  const [x, y] = head(-10, -14)
  const breath = age - 0.19 * swimmer.duration
  if (breath > 0 && breath < 1.57) {
    for (let i = 0; i < 49; i++) {
      const t = (breath - (i % 13) * 0.043) / (0.68 + (i % 5) * 0.095)
      if (t <= 0 || t >= 1) continue
      b.ctx.globalAlpha = 1 - t * t
      b.d(
        i % 2 ? silver : p.light,
        x + size * (20 * sin(i * 14) * t * t - dir * 8 * t),
        y - size * (24 + (i % 13)) * t * (3.55 - 3.1 * t),
        1 + size * (1 - t),
        1 + size * 3 * (1 - t),
      )
    }
    b.ctx.globalAlpha = 1
  }
}

// A small region of the existing reflection buffer doubles as a mask.
// The water covers every submerged pixel, even when only a fluke remains.
export function whales(b, mirror, p, W, level, seconds, dir) {
  for (const swimmer of pod) {
    const { start, duration, offset, size } = swimmer
    const age = seconds - start
    if (age < 0 || age > duration + 0.9) continue
    const u = age / duration
    const x = round(W / 2 - dir * (offset - 14 * (age - duration / 2)))
    const y = level + round(size * 28 + sin(age * 2.2))
    if (u < 1) {
      mirror.clearRect(0, 0, 2 * half, line)
      whale(brush(mirror), p, size, dir, age, swimmer)
      b.ctx.drawImage(mirror.canvas, 0, 0, 2 * half, line, x - half, y - line, 2 * half, line)
      for (let v = 0; v < 37 * size; v += 2) {
        b.ctx.globalAlpha = 0.42 * (1 - v / (37 * size))
        const dx = round(sin(v * 0.79 + seconds * 2.1) * (1 + v / 6))
        b.ctx.drawImage(
          mirror.canvas,
          0,
          line - 2 - v * 2,
          2 * half,
          2,
          x - half + dx,
          y + v,
          2 * half,
          2,
        )
      }
      b.ctx.globalAlpha = 1
    }
    // The disturbed water falls behind the swimmer. Spray peaks at
    // the re-entry, leaving longer, low rings after the last tail beat.
    for (const [phase, along, strength] of [
      [0.08, -29, 0.46],
      [0.41, 18, 0.65],
      [0.66, -19, 1],
      [0.88, 21, 0.5],
    ]) {
      const a = age - phase * duration
      if (a < 0 || a > 1.45) continue
      const center = x - dir * (size * along + a * 31)
      const radius = size * (5 + 39 * a)
      b.ctx.globalAlpha = sin((PI * a) / 1.45) ** 0.6
      for (let j = 0; j < 19; j++) {
        const v = a * (1.04 + (j % 5) * 0.23)
        const k = sin(j * 13.7)
        if (v < 1)
          b.d(
            p.light,
            center + k * radius * 1.3,
            y - 4 * v * (1 - v) * size * strength * (13 + (j % 12)),
            2,
            2,
          )
        b.d(p.light + 'ab', center + radius * cos(j), y + radius * sin(j) * 0.12, 3 + (j % 5))
      }
      b.ctx.globalAlpha = 1
    }
  }
}
