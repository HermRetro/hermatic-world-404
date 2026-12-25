import { halo, hull } from '../../kit/behind/marks.js'
import { passing } from '../../kit/behind/index.js'

// Those who are on their way up there, each as if there were a floor.
const R = Math.round
const S = Math.sin
const [ink, dark, face, pale, glow] = ['#524d6d', '#7c6a8a', '#94799a', '#f1d8d0', '#ffcc87']

/** Somebody rows home. If she sits down he takes his oars in and lets down a line. */
function boat(b, s, it) {
  const { d, line, disk } = b
  const rests = 1 - it.speed
  const stroke = s.w.reduced ? 0.6 : it.gone / 15
  const y = s.w.reduced ? 0 : R(1.4 * S(s.t * 0.9))
  const pull = S(stroke) * it.speed
  // The oar goes through what he takes for water, and leaves rings in it.
  const [ox, oy] = [
    -4 + 17 * Math.cos(stroke) * it.speed + 9 * rests,
    7 - 6 * Math.max(0, S(stroke)) - 9 * rests,
  ]
  if (S(stroke) < 0 && it.speed > 0.4) d(pale, ox - 7, 9, 14, 1)
  hull(b, dark, [
    [-27, y - 4],
    [27, y - 5],
    [19, y + 6],
    [-20, y + 6],
  ])
  d(pale, -27, y - 5, 54, 1)
  d(face, -22, y - 1, 42, 1)
  line(ink, 1 - pull * 2, y - 9, ox, y + oy, 1)
  d(ink, ox - 2, y + oy - 1, 5, 3)
  d(ink, -3 - R(pull * 3), y - 15, 6, 11)
  disk(ink, -R(pull * 4), y - 18, 3)
  d(ink, -4 - R(pull * 4), y - 21, 8, 1)
  d(ink, 22, y - 17, 1, 13)
  halo(b.ctx, 23, y - 18, 9, glow)
  d(glow, 21, y - 20, 4, 4)
  s.shine(it.x + 23, it.y - 18, 22, glow, 0.5)
  const long = R(120 * rests * rests)
  if (long < 4) return
  // Something is on it.
  const tug = !s.w.reduced && s.t % 7 > 6 ? R(3 * S(s.t * 14)) : 0
  for (let v = 0; v < long; v += 4) d(pale, -26 - (v > long * 0.7 ? tug : 0), y - 3 + v, 1, 3)
  d(glow, -27 - tug, y - 3 + long, 3, 3)
}
export const rower = (rest) =>
  passing({ paint: boat, wide: 60, pace: 15, sits: 'stops', large: false, ...rest })

// Under the umbrella he sinks; in between he has a stretch where he can walk.
const [walks, ends] = [0.4, 0.6]
const level = (u) => 170 * (u < walks ? u : u < ends ? walks : u - (ends - walks)) - 60
function walker({ d, line, disk }, s, it) {
  const u = it.gone / 860
  const onFoot = u > walks && u < ends
  const swing = onFoot && !s.w.reduced ? 4 * S(it.gone * 0.34) : 0
  const sway = onFoot || s.w.reduced ? 0 : R(2 * S(s.t * 1.1))
  line(ink, sway, -12, R(swing), 0, 2)
  line(ink, sway, -12, R(-swing), onFoot ? 0 : -2, 2)
  d(ink, sway - 3, -23, 7, 12)
  disk(ink, sway, -26, 3)
  d(ink, sway - 4, -30, 9, 2)
  d(ink, sway - 2, -33, 5, 3)
  // A case, as everybody has who means it.
  d(dark, sway - 9, -13, 6, 5)
  if (onFoot) {
    line(ink, 2, -19, 13, -31, 2)
    line('#a45658', 5, -22, 12, -30, 2)
    return
  }
  line(ink, sway + 3, -19, sway + 5, -46)
  hull({ d }, '#a45658', [
    [sway - 14, -41],
    [sway - 8, -50],
    [sway + 5, -54],
    [sway + 18, -50],
    [sway + 24, -41],
  ])
  for (const n of [-14, -4, 6, 16]) d('#e2915f', sway + n, -42, 7, 2)
}
export const sinking = (rest) =>
  passing({ paint: walker, wide: 60, pace: 17, path: level, sits: 'slows', large: false, ...rest })

// As much of the road as he needs: the stones come up before him and fall away behind.
const [stone, stands] = [14, 34]
function paving({ d }, gone, reduced) {
  for (let u = -70 - (gone % stone); u < 66; u += stone) {
    const off = Math.max(0, Math.abs(u + stone / 2) - stands)
    if (off && reduced) continue
    const y = R(off ** 2 * (u < 0 ? 0.11 : 0.05))
    d(dark, R(u), y, stone - 1, 5)
    d(pale, R(u), y, stone - 1, 1)
  }
}

/** Somebody pulls a handcart with everything he has. His lamp hangs at the back. */
function cart({ d, line, disk, ctx }, s, it) {
  paving({ d }, it.gone, s.w.reduced)
  const turn = it.gone * 0.14
  const step = s.w.reduced ? 2 : 4 * S(it.gone * 0.3)
  line(ink, 20, -11, 20 + step, 0, 2)
  line(ink, 20, -11, 20 - step, 0, 2)
  hull({ d }, ink, [
    [16, -10],
    [21, -24],
    [27, -23],
    [23, -10],
  ])
  disk(ink, 27, -27, 3)
  line(ink, 20, -17, 2, -11)
  d(ink, -26, -13, 30, 5)
  d(face, -25, -12, 28, 1)
  // A chair on top, legs up, and a clock.
  d(dark, -22, -22, 13, 9)
  d(pale, -22, -22, 13, 1)
  d(ink, -20, -30, 1, 8)
  d(ink, -11, -30, 1, 8)
  disk(dark, -3, -18, 5)
  disk(pale, -3, -18, 3)
  d(ink, -3, -20, 1, 3)
  for (const u of [-18, -2]) {
    disk(ink, u, -5, 5)
    disk(dark, u, -5, 3)
    d(ink, u + R(3 * Math.cos(turn)), -5 + R(3 * S(turn)), 1, 1)
  }
  const v = s.w.reduced ? 0 : R(1.5 * S(it.gone * 0.3))
  halo(ctx, -29 + v, -5, 8, glow)
  d(ink, -28, -12, 1, 5)
  d(glow, -30 + v, -7, 3, 4)
}
export const mover = (rest) =>
  passing({
    paint: cart,
    wide: 80,
    pace: 20,
    way: -1,
    sits: 'stops',
    large: false,
    calls: 'behind:creak',
    calling: 90,
    ...rest,
  })
