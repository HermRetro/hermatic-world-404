import { between } from './between.js'
import { arm, leg, mix, R, unseen } from './limbs.js'
export { arm, holding, moving, walking } from './likeness.js'

// How she holds herself, in the cells of her portrait (see figure.js). Every
// pose has two arms and two legs, the far one first (see limbs.js). That way any
// pose can turn into any other through drawings that lie between them.

const S = Math.sin
const C = Math.cos
const turn = Math.PI * 2

const upright = [leg([11, 29], [11, 32], [12, 33]), leg([8, 29], [8, 32], [8, 33])]
// Hanging down they are hidden by her shirt, as in the portrait.
const hidden = [unseen(12, 24), unseen(7, 24)]

/** Both feet on the ground and nothing in her hands: her portrait. */
export const stand = (breath = 0, face = 'open') => ({
  crownAt: [0, breath],
  arms: hidden,
  legs: upright,
  face,
})

// ---- low ----

/** On hands and knees. `u` runs once around for two steps, which are twenty cells of the way. */
export function crawl(u) {
  // A knee is down for half of the way and stays where it is.
  const step = (v) => {
    const w = ((v % 1) + 1) % 1
    return w < 0.5 ? [1 - 4 * w, 0] : [-1 + 4 * (w - 0.5), S((w - 0.5) * turn)]
  }
  const knee = (v) => {
    const [x, lift] = step(v)
    return [R(22 - 5 * x), R(34 - 2 * lift)]
  }
  const shin = (v) => {
    const [x, y] = knee(v)
    return [x + 4, y]
  }
  const reach = (v, middle, far) => {
    const [x, lift] = step(v)
    return [R(middle - far * x), R(33 - 2 * lift)]
  }
  const press = S(2 * turn * u) > 0.2 ? 1 : 0
  const sway = R(S(turn * u))
  return {
    trunk: 'flat',
    chest: [10, 2 + press],
    crownAt: [-2, 15],
    low: 4 - press,
    sway,
    arms: [arm([6, 31], reach(u + 0.5, 1, 5), 'palm', true), arm([18, 30], reach(u, 18, 5), 'palm')],
    legs: [
      leg([24, 30], knee(u), shin(u), 'back'),
      leg([24, 29], knee(u + 0.5), shin(u + 0.5), 'back', true),
    ],
  }
}

/** Small on the spot: knees bent, a hand on the ground to each side. */
export const duck = () => ({
  chest: [0, 8],
  crownAt: [0, 14],
  low: 2,
  arms: [arm([15, 32], [20, 33], 'palm', true), arm([8, 32], [-1, 33], 'palm', true)],
  legs: [leg([12, 32], [15, 32], [14, 33]), leg([8, 32], [5, 32], [6, 33])],
})

/** Flat on her front, chin on her hands. For low places and for lying down. */
export const lie = (u = 0, face = 'open', slip = 0) => ({
  trunk: 'flat',
  chest: [8, 7],
  crownAt: [-4, 15],
  low: 3,
  face,
  slip,
  arms: [arm([12, 33], [-3, 33], 'palm', true), arm([15, 33], [4, 33], 'palm')],
  legs: [
    leg([22, 34], [28, 34], [31, 34 - 5 * Math.max(0, S(turn * u))], 'back'),
    leg([22, 34], [28, 34], [31, 34 - 5 * Math.max(0, -S(turn * u))], 'back'),
  ],
})

// The near arm hangs before her black shirt and is not seen.
const lap = (dx, dy) => arm([10 + dx, 29 + dy], [11 + dx, 32 + dy], 'none', true)

/** On the ground, legs out before her. `breath` lets her head sink by a cell, `tap` tips a boot. */
export const sit = ({ breath = 0, face = 'open', slip = 1, tap = 0, tilt = 0 } = {}) => ({
  trunk: 'seated',
  crownAt: [2, 5 + breath],
  chest: [3, 8],
  face,
  slip,
  tilt,
  arms: [arm([15, 29], [22, 33], 'palm', true), lap(0, 0)],
  legs: [leg([9, 33], [4, 33], [-2 - tap, 33], 'ahead'), leg([9, 34], [4, 34], [1, 34], 'ahead', true)],
})

/** Down a slope on her seat: knees drawn up, boots before her, a hand behind. */
export const sledge = (wind = 0) => ({
  ...sit({ slip: 0, face: 'ahead' }),
  sway: wind,
  arms: [arm([15, 29], [20, 33], 'palm', true), arm([10, 28], [5, 30])],
  legs: [leg([9, 33], [6, 30], [3, 33], 'ahead'), leg([9, 34], [5, 31], [5, 34], 'ahead', true)],
})

/** Sitting still with a small machine held out, listening with it. */
export const record = (breath = 0) => ({
  ...sit({ breath, face: 'ahead' }),
  arms: [arm([13, 30], [0, 28], 'palm', true), arm([11, 30], [-3, 29], 'palm')],
})

/** On an edge or a bench: the legs hang down and swing. */
export const dangle = ({ breath = 0, face = 'open', slip = 1, swing = 0 } = {}) => ({
  trunk: 'seated',
  crownAt: [2, 5 + breath],
  chest: [3, 8],
  face,
  slip,
  arms: [arm([15, 29], [22, 33], 'palm', true), lap(0, 0)],
  legs: [
    leg([9, 34], [4, 34], [4 + swing, 36], 'down', true),
    leg([9, 34], [0, 34], [0 - swing, 36], 'down', true),
  ],
})

/** On a seat: knees bent before her, hands on them or on a rail. */
export const ride = ({
  breath = 0,
  face = 'open',
  slip = 0,
  lean = 0,
  grip = false,
  sway = 0,
} = {}) => ({
  trunk: 'seated',
  crownAt: [3 + lean, 2 + breath],
  chest: [4, 4],
  face,
  slip,
  sway,
  arms: grip
    ? [arm([13, 27], [-1, 24], 'fist', true), arm([11, 27], [-4, 25])]
    : [arm([13, 27], [6, 27], 'none', true), arm([12, 26], [5, 28], 'palm')],
  legs: [leg([10, 30], [6, 30], [6, 33], 'flat', true), leg([10, 30], [2, 30], [2, 33], 'flat', true)],
})

/** Feet apart, both hands on something before her. */
export const brace = (breath = 0, sway = 0) => ({
  trunk: 'up',
  crownAt: [1, 1 + breath],
  chest: [0, 1],
  sway,
  arms: [arm([13, 24], [-3, 21], 'fist', true), arm([9, 24], [-5, 25])],
  legs: [leg([11, 30], [14, 31], [15, 33]), leg([8, 30], [4, 31], [4, 33])],
})

/** At an oar: her hands go around with it, her body leans into the pull and her knees give. */
export function crank(u) {
  const x = C(turn * u)
  const y = S(turn * u)
  const lean = R(-1 - 2 * x)
  const low = y > 0.3 ? 1 : 0
  const hand = [R(1 - 3 * x) + (lean >> 1), R(26 + 2 * y)]
  return {
    crownAt: [lean, 1 + low],
    chest: [lean >> 1, 1 + low],
    sway: R(2 * x),
    arms: [
      arm([12 + (lean >> 1), 25 + low], [hand[0] + 4, hand[1] - 1], 'fist', true),
      arm([8 + (lean >> 1), 25 + low], hand),
    ],
    legs: [leg([11, 30 + low], [14, 31 + low], [15, 33]), leg([8, 30 + low], [4, 31 + low], [4, 33])],
  }
}

// ---- hanging ----

const pendulum = (sway) => [
  leg([11, 29], [R(11 + sway * 0.8), 31], [R(12 + sway * 1.8), 33], 'down'),
  leg([8, 29], [R(8 + sway), 31], [R(8 + sway * 2.2), 32], 'down'),
]
/** Hanging by both hands from a bar before her chin. `sway` from -4 (legs swung ahead) to 4 (behind). */
export const hang = (sway = 0) => ({
  trunk: 'full',
  crownAt: [R(-sway / 4), 1],
  chest: [R(sway / 4), 1],
  sway: R(sway / 2),
  arms: [arm([14, 25], [18, 21], 'palm'), arm([7, 25], [4, 21], 'palm')],
  legs: pendulum(sway),
})

// The cable or rope she swings on, in the middle of her feet: she is close behind it, both hands on it before her
// chin. `slope` is how far it leans back for every row it goes up.
const swung = (pose, slope) => {
  const { crownAt, chest = [0, 0], legs } = pose
  const off = 8
  const along = (row) => R(12 - slope * (22 - row))
  return {
    ...pose,
    crownAt: [crownAt[0] + off + 2, crownAt[1]],
    chest: [chest[0] + off + 1, chest[1]],
    arms: [arm([15, 24], [along(24), 24], 'palm', true), arm([15, 24], [along(20), 20], 'palm')],
    legs: legs.map((one) => ({ ...one, path: one.path.map(([x, y]) => [x + off, y]) })),
  }
}
const loose = (sway) => ({ ...hang(sway), crownAt: [R(-sway / 4), 0], chest: [R(sway / 4), 0] })

/** On the end of a cable or a rope that swings. */
export const swing = (sway = 0, slope = 0) => swung(loose(sway), slope)

/** Driving the swing: 1 throws her legs ahead, -1 tucks them behind her. */
export const pump = (u, slope = 0) =>
  swung(
    {
      ...loose(R(-2 * u)),
      crownAt: [R(2 * u), R(Math.abs(u))],
      face: u > 0.5 ? 'up' : 'open',
      legs:
        u > 0
          ? [
              leg(
                [11, 30],
                [R(9 - 4 * u), R(31 - u)],
                [R(9 - 10 * u), R(33 - 3 * u)],
                u > 0.5 ? 'ahead' : 'down',
              ),
              leg(
                [8, 30],
                [R(6 - 5 * u), R(31 - u)],
                [R(6 - 10 * u), R(33 - u)],
                u > 0.5 ? 'ahead' : 'down',
              ),
            ]
          : [
              leg([11, 30], [R(11 + u), 32], [R(12 - 4 * u), R(33 + 2 * u)], u < -0.5 ? 'back' : 'down'),
              leg([8, 30], [R(8 + u), 32], [R(8 - 5 * u), 33], u < -0.5 ? 'back' : 'down'),
            ],
    },
    slope,
  )

/** Under an open umbrella: its handle before her chest, the other arm out, air under her skirt. */
export const glide = (sway = 0, flap = 0) => ({
  trunk: 'full',
  crownAt: [R(sway / 4), 0],
  sway: R(sway / 2),
  rise: 1 + flap,
  arms: [arm([13, 24], [19, R(24 - sway / 3) + flap], 'palm'), arm([7, 24], [1, 23])],
  legs: pendulum(sway),
})

/** Under a bar that is before her chest, her legs trailing. */
export const underBar = (sway = 0, wind = 0) => ({
  trunk: 'full',
  crownAt: [-1, 0],
  chest: [0, 0],
  sway: wind,
  hem: Math.min(2, wind),
  arms: [arm([13, 23], [18, 21], 'fist', true), arm([9, 23], [3, 20], 'fist')],
  legs: pendulum(sway),
})

// ---- reaching, talking ----

const nodding = (dy, tilt = 0, face = 'open', dx = 0) => ({ ...stand(0, face), crownAt: [dx, dy], tilt })
export const startled = {
  crownAt: [1, -1],
  chest: [0, -1],
  face: 'wide',
  rise: 1,
  arms: [arm([13, 23], [23, 19], 'palm'), arm([7, 23], [-3, 19], 'palm')],
  legs: [leg([11, 28], [12, 31], [14, 33]), leg([8, 28], [6, 31], [6, 33])],
}
const shaking = (side) => ({
  ...nodding(1, side * 2, 'shut', side),
  sway: side * 4,
  arms: [arm([12, 24], [17, 27], 'palm', true), arm([8, 24], [3, 27])],
})
const once = (time, ...keys) => ({ time, keys: [[0, stand()], ...keys, [1, stand()]] })
/** @typedef {{ time: number, keys: [number, any][] }} Clip */
/** @type {Record<string, Clip>} */
const clips = {
  nod: once(
    0.7,
    [0.2, nodding(2, 0, 'down')],
    [0.4, nodding(0)],
    [0.6, nodding(2, 0, 'shut')],
    [0.8, nodding(0)],
  ),
  // A word with one hand.
  tell: once(
    0.8,
    [0.2, { ...nodding(1), arms: [hidden[0], arm([8, 24], [2, 22])] }],
    [0.7, { ...nodding(0), arms: [hidden[0], arm([8, 24], [3, 24])] }],
  ),
  tilt: once(1, [0.18, nodding(1, -3, 'ahead')], [0.8, nodding(1, -3, 'ahead')]),
  no: once(
    0.7,
    [0.18, nodding(0, 0, 'ahead', -1)],
    [0.38, nodding(0, 0, 'back', 1)],
    [0.58, nodding(0, 0, 'ahead', -1)],
    [0.78, nodding(0, 0, 'back', 1)],
  ),
  // Out of the water: it flies from her hair, to one side and the other.
  shake: once(
    0.6,
    [0.14, shaking(-1)],
    [0.3, shaking(1)],
    [0.46, shaking(-1)],
    [0.62, shaking(1)],
    [0.8, nodding(1, 0, 'shut')],
  ),
  startle: once(0.9, [0.08, startled], [0.7, startled]),
  turn: {
    time: 0.4,
    keys: [
      [0, { ...startled, rise: 4 }],
      [0.6, { ...startled, rise: 2 }],
      [1, stand()],
    ],
  },
}
export const clipNamed = (name) => clips[name]

/** A pose from the middle of a clip, `u` from 0 to 1. */
export function during(clip, u) {
  const { keys } = clip
  const n = Math.max(
    1,
    keys.findIndex(([at]) => at >= u),
  )
  const [a, from] = keys[n - 1]
  const [b, to] = keys[n]
  return between(from, to, (u - a) / (b - a))
}

// ---- in the water ----

/** Upright in the water, hands and feet keeping her there. */
export const tread = (u) => {
  const a = S(turn * u)
  return {
    trunk: 'full',
    crownAt: [0, 0],
    rise: 1,
    arms: [
      arm([13, 24], [R(21 + 2 * a), R(24 - a)], 'palm'),
      arm([7, 24], [R(-3 - 2 * a), R(24 - a)], 'palm'),
    ],
    legs: [
      leg([11, 29], [R(13 + a), 31], [R(13 + 3 * a), 33], 'down'),
      leg([8, 29], [R(6 - a), 31], [R(7 - 3 * a), 33], 'down'),
    ],
  }
}
// How far one hand is around her shoulder (0 ahead of her, a quarter under it), how far it is stretched, and how
// far her knees are drawn up. She glides, pulls, gathers herself and kicks off again.
const strokes = [
  [0, 0, 6, 0],
  [0.24, 0, 6, 0],
  [0.48, 0.36, 6, 0.1],
  [0.6, 0.3, 3, 0.7],
  [0.76, 0.06, 3, 1],
  [0.86, 0, 5, 0.3],
  [1, 0, 6, 0],
]
/** A slow breast stroke. */
export function stroke(u) {
  const n = Math.max(
    1,
    strokes.findIndex(([at]) => at >= u),
  )
  const [a, b] = [strokes[n - 1], strokes[n]]
  const [, around, far, knees] = a.map((one, i) => mix(one, b[i], (u - a[0]) / (b[0] - a[0])))
  const hand = ([x, y]) => [R(x - far * C(turn * around)), R(y + far * S(turn * around))]
  // Her head comes up with the pull and goes down between her hands as she glides.
  const lift = R(1.6 * around * 3)
  const drawn = (x, y) => [R(18 + x - 4 * knees), R(30 + y + 2 * knees)]
  const ankle = (x, y) => [R(24 + x - 6 * knees), R(30 + y + knees)]
  return {
    trunk: 'bent',
    chest: [2, 1],
    crownAt: [-3, 2 - lift],
    sway: 3 - lift,
    rise: 1,
    arms: [arm([9, 27], hand([8, 26]), 'palm', true), arm([7, 27], hand([6, 28]))],
    legs: [
      leg([14, 29], drawn(1, 0), ankle(1, -1), 'back'),
      leg([12, 29], drawn(-1, 2), ankle(0, 3), 'back'),
    ],
  }
}

/** Head first into the deep, or with `up` slowly back towards the light. */
export function dive(u, up = false) {
  const kick = R(2 * S(turn * u))
  if (up) {
    const pull = 0.5 + 0.5 * C(turn * u)
    return {
      trunk: 'full',
      crownAt: [0, 0],
      face: 'up',
      arms: [
        arm([13, 22], [R(24 - 7 * pull), R(24 - 26 * pull)], 'palm', true),
        arm([7, 22], [R(-5 + 9 * pull), R(24 - 26 * pull)], 'palm', true),
      ],
      legs: [
        leg([11, 29], [11 + kick, 31], [12 + kick, 33], 'down'),
        leg([8, 29], [8 - kick, 31], [8 - kick, 33], 'down'),
      ],
    }
  }
  return {
    trunk: 'flat',
    chest: [7, -7],
    crownAt: [-3, 9],
    face: 'down',
    sway: 3,
    rise: 2,
    arms: [arm([-1, 28], [-6, 32], 'palm', true), arm([4, 31], [0, 36], 'palm')],
    legs: [
      leg([24, 17], [28, 14 + kick], [31, 10 + kick], 'back'),
      leg([22, 16], [27, 12 - kick], [29, 8 - kick], 'back'),
    ],
  }
}
