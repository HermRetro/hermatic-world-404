import { hull, limb, smooth } from '../../lands/kit/behind/marks.js'
import { level, span } from './landforms.js'
import { blend } from './palettes.js'

const { abs, cos, floor, PI, round, sin } = Math
const steps = 5
const pace = 1.65
const stride = 34
const halfTrip = 17

// Both ends of the pool are a half-step beyond the standing foot. Each
// stride belongs to just one foot, even while the chest turns above it.
export function wading(t) {
  const age = t % halfTrip
  const direction = floor(t / halfTrip) % 2 === 0 ? 1 : -1
  const walk = Math.min(steps, age / pace)
  const at = (n) => direction * (n - steps / 2) * stride
  const step = floor(walk)
  const feet = [0, 1].map((i) => {
    const advance = step % 2 === i && step < steps
    const u = advance ? smooth(((walk % 1) - 0.08) / 0.8) : 0
    const position = step + (step % 2 === i ? -0.5 + 2 * u : 0.5)
    return { x: at(position), lift: 26 * sin(PI * u) }
  })
  const turn = smooth((age - 14.7) / 2.3)
  const face = direction * cos(PI * turn)
  const dip = smooth((age - 10.5) / 0.58) - smooth((age - 11.36) / 1.32)
  const bow = smooth((age - 8.3) / 2.1) - smooth((age - 12.4) / 1.85)
  return { x: at(walk), face, feet, walk, age, dip, bow }
}

// A ripple stays behind at the point of contact. The water pass mirrors
// these strokes along with her legs and the bent tip of the bill.
function ripple(b, p, x, u) {
  if (u < 0 || u >= 1) return
  for (const side of [-1, 1]) {
    const at = x + side * (4 + 23 * u)
    b.d(p.haze, at - 4, level - 2, 1 + 8 * (1 - u))
    b.d(p.rim, at - 2, level - 3, 1 + 4 * (1 - u))
  }
}

function legs(b, p, bird, hip) {
  const { x, feet, face, walk } = bird
  for (const [i, toe] of feet.entries()) {
    const tint = i ? p.rim : p.wing
    const joint = x + (toe.x - x) * 0.22
    const foot = level - 2 - toe.lift
    const ankle = (joint + toe.x) / 2 - face * (5 + toe.lift * 0.87)
    const high = (hip + foot) / 2 - toe.lift * 0.39
    const strut = [
      [joint, hip, 2.8],
      [ankle, high, 1.8],
      [toe.x, foot, 1.3],
    ]
    limb(b, p.ink, strut, 1)
    limb(b, tint, strut, -0.36)
    b.disk(p.ink, ankle, high, 3, 4)
    b.disk(tint, ankle - 1, high, 1, 2)
    b.line(p.ink, toe.x - 5 * face, foot, toe.x + 9 * face, foot + toe.lift * 0.19, 2)
    if (walk && toe.lift < 0.5) {
      const step = 2 * floor((walk - i - 0.88) / 2) + i
      if (step >= 0) ripple(b, p, toe.x, (bird.age / pace - step - 0.88) * 1.35)
    }
  }
}

function mantle(b, p, face, t) {
  const side = abs(face)
  const spread = 1 - side
  const wide = 21 + 20 * side
  b.disk(p.ink, 0, 0, wide + 2, 22)
  b.disk(p.shadow, 0, 0, wide, 20)
  b.disk(p.wing, 1, -3, wide - 1, 16)
  b.disk(p.back, face * 9, -12, wide * 0.7, 7)
  b.disk(p.rim, face * 9, -16, wide * 0.49, 3)
  // The long primaries trail the body. As she turns towards us, reveal
  // the pale bib between the two dark folded wings.
  for (let n = 0; n < 6; n++) {
    const base = (n - 22) * face
    const end = (n * 4 - 61) * face
    const v = 4 + n * 3 + sin(2.5 * t + n * 0.4)
    hull(b, n % 2 ? p.shadow : p.ink, [
      [base, -10],
      [end, v],
      [base, v - 1],
    ])
  }
  for (let n = 0; n < 9; n++) {
    const u = n / 8
    const x = face * (u * 47 - 27)
    const y = -12 + (u - 0.6) ** 2 * 16
    b.line(p.wing, x, y + 2, x - 14 * face, y + 13, 3)
    b.line(n % 2 ? p.back : p.rim, x, y, x - 13 * face, y + 8)
  }
  b.disk(p.back, 30 * face, -1, 11 + spread, 15)
  for (const flank of [-1, 1]) {
    const shoulder = face * 12 + flank * 14
    if (spread > 0.1) b.disk(p.wing, shoulder, -4, 6 * spread, 9 * spread)
  }
  for (let n = 0; n < 6; n++) {
    const h = 8 + ((n * 11) % 8) + sin(t * 2 + n)
    const x = 25 * face - 7 + 3 * n
    b.line(n % 2 ? p.rim : p.back, x, 4, x - 5 * face, 4 + h, 2)
  }
}

function fish(b, p, age, side, x) {
  const u = (age - 10.74) / 1.2
  if (u < 0 || u > 1) return
  const y = level - 2 - 15 * sin(PI * u)
  const at = x + side * (u - 0.24) * 31
  b.disk(p.ink, at, y, 6, 3)
  b.disk(p.back, at, y, 5, 2)
  b.d(p.gold, at - 2, y - 1, 6)
  b.d(p.ink, at + side * 3, y)
  b.line(p.back, at - 3 * side, y, at - 7 * side, y + 2 * cos(PI * 6 * u), 2)
  const splash = (age - 11) / 0.67
  if (splash <= 0 || splash >= 1) return
  for (const n of [-2, -1, 1, 2]) {
    const high = (n % 2 ? 16 : 9) * sin(PI * splash)
    b.d(p.rim, x + n * (1 + 12 * splash), level - high, 1, 2)
  }
}

// Stilt has a reach longer than her legs. When the fish slips past her
// bill she holds the pose, then slowly looks back towards the traveller.
function neck(b, p, bird, y, watch, gaze, t) {
  const { face, dip, bow } = bird
  const lower = bow + (1 - bow) * watch * 0.62
  const bend = 1 - 0.72 * lower
  const x = face * (54 + lower * 14 + dip * 6)
  const high = -56 + (39 + 3 * sin(t)) * lower + sin(t * 1.8)
  const h = high + (level - y - 29 - high) * dip
  const path = []
  for (let i = 0; i <= 16; i++) {
    const u = i / 16
    const arch = sin(PI * u)
    const dx = (30 + 12 * bend * sin(2 * PI * u)) * face
    path.push([dx + (x - 30 * face) * smooth(u), h * u - 9 * (1 - u) - 17 * arch * lower, 8 - u * 5])
  }
  limb(b, p.ink, path.slice(3), 1)
  limb(b, p.back, path)
  limb(b, p.rim, path, -2.4, face)
  const angle = 0.1 + 0.37 * lower + dip * 0.74 + watch * 0.14
  const dx = face * cos(angle)
  const dy = sin(angle)
  const bill = (u, v) => [x + dx * u - dy * v * face, h + dy * u + cos(angle) * v]
  for (const i of [0, 1]) {
    b.line(p.ink, ...bill(-3, -4 + 4 * i), ...bill(-33 + 7 * i, -9 + 9 * i + sin(t * 2)), 2)
  }
  b.disk(p.ink, x, h, 12, 9)
  b.disk(p.back, x, h, 10, 7)
  b.disk(p.rim, x - face, h - 4, 7, 3)
  b.line(p.ink, x - 8 * face, h - 4, x + face * 2, h - 2, 2)
  hull(b, p.ink, [bill(6, -4), bill(34, 0), bill(6, 5)])
  hull(b, p.beak, [bill(7, -3), bill(32, 0), bill(7, 2)])
  b.line(p.gold, ...bill(7, -3), ...bill(27, -1))
  b.line(p.shadow, ...bill(10, 1), ...bill(26, 0))
  b.d(p.ink, ...bill(12, -2), 2)
  for (let i = 0; i < 3; i++) b.line(p.shadow, ...bill(-7 + i * 3, 2), ...bill(-10 + i * 3, 4))
  const eye = x + face * 3
  const front = smooth(1 - abs(face) / 0.65)
  if (front > 0) {
    const point = (u, v) => [x + u * front + face * (v + 3), h + v]
    hull(b, p.ink, [point(-4, 0), point(0, 12), point(4, 0)])
    hull(b, p.beak, [point(-3, 0), point(0, 10), point(3, 0)])
  }
  for (const side of [-1, 1]) {
    if (side * face < 0 && front < 0.5) continue
    const at = eye + side * 6 * front
    b.disk(p.ink, at, h - 1, 4, 4)
    if (t % 4.2 < 4.02) {
      b.disk(p.gold, at, h - 1, 3, 3)
      const pupil = at + face * (1 - watch) + gaze * watch
      b.disk(p.ink, pupil, h + lower - 1, 1, 2)
      b.d(p.rim, pupil - 1, h + lower - 2)
    } else b.d(p.rim, at - 3, h - 1, 6, 1)
  }
}

export function stilt(tone, move) {
  const p = {
    ink: blend(tone.near, '#0e182f', 0.52),
    shadow: blend(tone.near, '#373851', 0.52),
    wing: blend(tone.mid, '#586181', 0.66),
    back: blend(tone.mid, '#afb7c1', 0.52),
    rim: blend(tone.haze, '#bac7cc', 0.62),
    beak: blend(tone.far, '#ed9367', 0.71),
    gold: tone.light,
    haze: tone.haze,
  }
  let previous = 0
  let attention = 0
  move((b, time, touch, viewer, bounds) => {
    const t = time + 3.4
    const bird = wading(t)
    const { age, x, face, walk, bow, dip } = bird
    const hip = 106 + 1.5 * sin(t * 1.4) + 2 * cos(2 * PI * walk) + 5 * bow + 5 * dip
    const target = viewer ? (viewer.position - 0.5) * span : 0
    const still = viewer && viewer.hero.ground && abs(viewer.hero.vx) < 4
    const dt = time - previous
    previous = time
    if (dt < 0 || dt > 0.3 || time === 0) attention = 0
    else attention += ((still ? 1 : 0) - attention) * -Math.expm1(-dt * 0.85)
    // Attention still follows the walker while the bird is out of view.
    if (bounds && (x + 200 < bounds.left || x - 200 > bounds.right)) return
    const gaze = Math.tanh((target - x - face * 60) / 45)
    const watch = viewer ? attention * smooth(1 - abs(target - x) / 245) * (1 - bow) : 0
    b.ctx.save()
    legs(b, p, bird, hip)
    const splash = x + face * 84
    fish(b, p, age, face, splash)
    ripple(b, p, splash, (age - 11) * 0.68)
    b.ctx.translate(round(x), round(hip - 15))
    mantle(b, p, face, t)
    neck(b, p, bird, hip - 15, watch, gaze, t)
    b.ctx.restore()
  })
}
