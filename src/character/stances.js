import { crownOf } from './figure.js'

// How she holds herself, in the cells of her portrait (see figure.js). Every
// pose has two arms and two legs, the far one first, each a path of three
// points: shoulder, elbow, hand and hip, knee, ankle. That way any pose can
// turn into any other through drawings that lie between them.

const S = Math.sin
const C = Math.cos
const turn = Math.PI * 2
const R = Math.round

export const leg = (hip, knee, ankle, boot = 'flat', before = false) => ({
  path: [hip, knee, ankle],
  boot,
  before,
})
export const arm = (shoulder, elbow, wrist, hand = 'fist', behind = false) => ({
  path: [shoulder, elbow, wrist],
  hand,
  behind,
})

const upright = [leg([11, 29], [11, 32], [12, 33]), leg([8, 29], [8, 32], [8, 33])]
// Hanging down they are hidden by her shirt, as in the portrait.
const hidden = [
  arm([12, 24], [12, 25], [12, 26], 'none', true),
  arm([7, 24], [7, 25], [7, 26], 'none', true),
]

/** Both feet on the ground and nothing in her hands: her portrait. */
export const stand = (breath = 0, face = 'open') => ({
  crownAt: [0, breath],
  arms: hidden,
  legs: upright,
  face,
})

// ---- low ----

/** On hands and knees. `u` runs once around for two steps. */
export function crawl(u) {
  // A knee stays down for a little more than half of the way.
  const step = (v) => {
    const w = ((v % 1) + 1) % 1
    return w < 0.56
      ? [1 - (2 * w) / 0.56, 0]
      : [-1 + (2 * (w - 0.56)) / 0.44, S(((w - 0.56) / 0.44) * Math.PI)]
  }
  const knee = (v) => {
    const [x, lift] = step(v)
    return [R(24 - 3 * x), R(34 - 2 * lift)]
  }
  const shin = (v) => {
    const [x, y] = knee(v)
    return [x + 4, y]
  }
  const reach = (v, middle, far) => {
    const [x, lift] = step(v)
    return [R(middle - far * x), R(35 - 2 * lift)]
  }
  const press = S(2 * turn * u) > 0.2 ? 1 : 0
  const sway = R(S(turn * u))
  return {
    trunk: 'flat',
    chest: [10, 2 + press],
    crownAt: [-2, 15],
    low: 4 - press,
    sway,
    arms: [
      arm([14, 30], [5, 33], reach(u + 0.5, -2, 4), 'palm', true),
      arm([20, 29], [20, 31], reach(u, 19, 3), 'palm'),
    ],
    legs: [
      leg([25, 30], knee(u), shin(u), 'back'),
      leg([25, 29], knee(u + 0.5), shin(u + 0.5), 'back', true),
    ],
  }
}

/** Small on the spot: knees bent, a hand on the ground to each side. */
export const duck = () => ({
  chest: [0, 8],
  crownAt: [0, 14],
  low: 2,
  arms: [arm([15, 32], [19, 33], [20, 35], 'palm', true), arm([8, 32], [2, 33], [-1, 35], 'palm', true)],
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
  arms: [arm([12, 33], [2, 34], [-3, 35], 'palm', true), arm([15, 33], [11, 35], [4, 35], 'palm')],
  legs: [
    leg([22, 34], [28, 34], [31, 34 - 5 * Math.max(0, S(turn * u))], 'back'),
    leg([22, 34], [28, 34], [31, 34 - 5 * Math.max(0, -S(turn * u))], 'back'),
  ],
})

// The near arm hangs before her black shirt and is not seen.
const lap = (dx, dy) => arm([10 + dx, 29 + dy], [10 + dx, 31 + dy], [11 + dx, 32 + dy], 'none', true)

/** On the ground, legs out before her. `breath` lets her head sink by a cell, `tap` tips a boot. */
export const sit = ({ breath = 0, face = 'open', slip = 1, tap = 0, tilt = 0 } = {}) => ({
  trunk: 'seated',
  crownAt: [2, 5 + breath],
  chest: [3, 8],
  face,
  slip,
  tilt,
  arms: [arm([15, 29], [20, 31], [22, 35], 'palm', true), lap(0, 0)],
  legs: [leg([9, 33], [4, 33], [-2 - tap, 33], 'ahead'), leg([9, 34], [4, 34], [1, 34], 'ahead', true)],
})

/** Sitting still with a small machine held out, listening with it. */
export const record = (breath = 0) => ({
  ...sit({ breath, face: 'ahead' }),
  arms: [arm([13, 30], [6, 30], [0, 28], 'palm', true), arm([11, 30], [5, 31], [-3, 29], 'palm')],
})

/** On an edge or a bench: the legs hang down and swing. */
export const dangle = ({ breath = 0, face = 'open', slip = 1, swing = 0 } = {}) => ({
  trunk: 'seated',
  crownAt: [2, 5 + breath],
  chest: [3, 8],
  face,
  slip,
  arms: [arm([15, 29], [20, 31], [22, 35], 'palm', true), lap(0, 0)],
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
    ? [arm([13, 27], [5, 27], [-1, 24], 'fist', true), arm([11, 27], [4, 28], [-4, 25])]
    : [arm([13, 27], [8, 27], [6, 27], 'none', true), arm([12, 26], [8, 28], [5, 28], 'palm')],
  legs: [leg([10, 30], [6, 30], [6, 33], 'flat', true), leg([10, 30], [2, 30], [2, 33], 'flat', true)],
})

/** Feet apart, both hands on something before her. */
export const brace = (breath = 0, sway = 0) => ({
  trunk: 'up',
  crownAt: [1, 1 + breath],
  chest: [0, 1],
  sway,
  arms: [arm([13, 24], [5, 25], [-3, 21], 'fist', true), arm([9, 24], [2, 26], [-5, 25])],
  legs: [leg([11, 30], [14, 31], [15, 33]), leg([8, 30], [4, 31], [4, 33])],
})

/** Dragging along what is tied behind her, both hands at the end of it. */
export const haul = (u) => {
  const { bob, legs } = pace(u)
  return { ...brace(0, 1), crownAt: [-1, 1 + bob], chest: [-1, 1 + bob], legs }
}

/** Working a handle: her hands go around with it. */
export function crank(u) {
  const x = C(turn * u)
  const y = S(turn * u)
  const hand = [R(-5 + 4 * x), R(23 + 5 * y)]
  return {
    crownAt: [R(-1 + x), R(1 + y)],
    chest: [0, 1],
    sway: R(-x),
    arms: [
      arm([13, 25], [5, 26], [hand[0] + 3, hand[1] - 1], 'fist', true),
      arm([9, 25], [2, 26], hand),
    ],
    legs: [leg([11, 30], [14, 31], [15, 33]), leg([8, 30], [5, 31], [4, 33])],
  }
}

// ---- on her way, hands busy ----

/** Slow steps: heel, weight, passing, push. `u` runs once around for two of them. */
export function pace(u) {
  const step = (v) => {
    const w = ((v % 1) + 1) % 1
    if (w < 0.5) return [5 - 20 * w, 0, 0]
    const k = (w - 0.5) * 2
    return [-5 + 10 * k, S(k * Math.PI), 1]
  }
  const limb = (hip, v) => {
    const [x, lift, air] = step(v)
    const foot = [R(hip + 1 - x), R(33 - 3 * lift)]
    const knee = [R(hip + 0.5 - x / 2 - 2 * lift), 31]
    return leg([hip, 29], knee, foot, air && x < 0 ? 'toe' : 'flat')
  }
  const drop = Math.abs(C(turn * u)) > 0.7 ? 1 : 0
  return { bob: drop, legs: [limb(11, u + 0.5), limb(8, u)] }
}

const overhead = (dy = 0, dx = 0) => [
  arm([13, 24 + dy], [22 + dx, 13 + dy], [20 + dx, 0 + dy], 'palm', true),
  arm([6, 24 + dy], [-1 + dx, 14 + dy], [3 + dx, 0 + dy], 'palm', true),
]
const burning = (dx = 0, dy = 0) => arm([7, 24 + dy], [1 + dx, 24 + dy], [-3 + dx, 18 + dy])
const lifted = (dx = 0, dy = 0) => [
  arm([12, 24 + dy], [6 + dx, 25 + dy], [4 + dx, 17 + dy], 'palm', true),
  arm([7, 24 + dy], [-1 + dx, 24 + dy], [-4 + dx, 16 + dy], 'palm'),
]
const reading = (dx = 0, dy = 0) => [
  arm([12, 24 + dy], [8 + dx, 27 + dy], [5 + dx, 24 + dy], 'palm'),
  arm([7, 24 + dy], [0 + dx, 27 + dy], [-4 + dx, 24 + dy], 'palm'),
]
const swinging = (u, dy) => [
  arm([12, 24 + dy], [12, 25 + dy], [R(13 - 3 * u), 27 + dy], 'none', true),
  arm([7, 24 + dy], [6, 26 + dy], [R(5 + 3 * u), 28 + dy], 'fist', true),
]

// What her hands do while her feet do something else.
const holds = {
  carry: (dx, dy) => overhead(dy, dx),
  stick: (dx, dy) => [arm([12, 24 + dy], [13, 25 + dy], [14, 26 + dy], 'none', true), burning(dx, dy)],
  umbrella: (dx, dy) => [
    arm([12, 24 + dy], [13, 25 + dy], [14, 26 + dy], 'none', true),
    arm([7, 24 + dy], [0 + dx, 19 + dy], [-3 + dx, 8 + dy], 'fist'),
  ],
  look: lifted,
  read: reading,
}
/** The middle of the underside of what she carries: on her hair, or where a pose has it. */
export const loadOf = ({ load, crownAt }) => load ?? [12 + crownAt[0], 3 + crownAt[1]]
const faceOf = { read: 'down' }
const sheetBy = (hold, dx, dy) => (hold === 'read' ? [-4 + dx, 18 + dy] : null)

/** Standing with something in her hands: `carry`, `stick`, `umbrella`, `look` or `read`. */
export const holding = (hold, breath = 0, face = faceOf[hold] ?? 'open') => ({
  crownAt: [0, breath],
  arms: holds[hold](0, breath),
  legs: upright,
  face,
  sheetAt: sheetBy(hold, 0, breath),
})

/** The same at a slow walk. */
export const walking = (hold, u) => {
  const { bob, legs } = pace(u)
  return {
    crownAt: [-1, bob],
    chest: [0, bob],
    arms: hold ? holds[hold](-1, bob) : swinging(S(turn * u), bob),
    legs,
    face: faceOf[hold] ?? 'open',
    sway: 1,
    sheetAt: sheetBy(hold, -1, bob),
  }
}

/** The same on the run (`run` 0..7), or in the air: `up`, `top`, `fall` 0..1, `land`. */
export const moving = (hold, kind, n = 0) => {
  const [dx, dy] = crownOf(kind, n)
  return { stride: [kind, n], crownAt: [dx, dy], arms: hold ? holds[hold](dx, dy) : [], legs: [] }
}

// ---- lifting, setting down, throwing ----

const stoop = {
  trunk: 'up',
  chest: [-1, 5],
  crownAt: [-4, 7],
  face: 'down',
  sway: -1,
  load: [-3, 38],
  arms: [arm([12, 29], [6, 33], [1, 34], 'palm', true), arm([7, 29], [-3, 31], [-7, 34], 'palm')],
  legs: [leg([11, 32], [15, 32], [13, 33]), leg([7, 32], [2, 32], [5, 33])],
}
const chestHigh = {
  load: [-2, 25],
  crownAt: [0, 2],
  chest: [0, 2],
  arms: [arm([12, 26], [5, 28], [2, 22], 'palm', true), arm([7, 26], [-2, 27], [-6, 22], 'palm')],
  legs: [leg([11, 31], [14, 31], [13, 33]), leg([8, 31], [6, 31], [7, 33])],
}
// Past her ears with it, elbows out, so that no arm ever crosses her face.
const raised = {
  ...stand(1),
  load: [8, 12],
  arms: [arm([13, 25], [23, 19], [21, 9], 'palm', true), arm([6, 25], [-2, 19], [0, 9], 'palm', true)],
}
const swungBack = {
  load: [17, 1],
  crownAt: [2, 1],
  chest: [1, 1],
  sway: 1,
  arms: [arm([13, 25], [24, 16], [24, 3], 'palm', true), arm([7, 25], [2, 10], [9, -1], 'palm', true)],
  legs: [leg([11, 30], [14, 31], [16, 33]), leg([8, 30], [4, 31], [4, 33])],
}
const flung = {
  load: [-8, 14],
  crownAt: [-3, 1],
  chest: [-1, 1],
  sway: 3,
  arms: [arm([12, 24], [2, 22], [-6, 18], 'palm', true), arm([7, 24], [-4, 19], [-9, 14], 'palm')],
  legs: [leg([11, 30], [14, 31], [17, 32], 'toe'), leg([7, 30], [2, 31], [2, 33])],
}
/** @typedef {{ time: number, keys: [number, any][] }} Clip */
/** @type {Record<string, Clip>} */
const clips = {
  lift: {
    time: 0.36,
    keys: [
      [0, { ...stand(), load: stoop.load }],
      [0.28, stoop],
      [0.55, chestHigh],
      [0.76, raised],
      [1, holding('carry')],
    ],
  },
  drop: {
    time: 0.32,
    keys: [
      [0, holding('carry')],
      [0.2, raised],
      [0.4, chestHigh],
      [0.68, stoop],
      [1, { ...stand(), load: stoop.load }],
    ],
  },
  throw: {
    time: 0.32,
    keys: [
      [0, holding('carry')],
      [0.2, swungBack],
      [0.5, flung],
      [0.7, flung],
      [1, stand()],
    ],
  },
}

// ---- hanging ----

const pendulum = (sway) => [
  leg([11, 29], [R(11 + sway * 0.8), 31], [R(12 + sway * 1.8), 33], 'down'),
  leg([8, 29], [R(8 + sway), 31], [R(8 + sway * 2.2), 32], 'down'),
]
/**
 * Both hands above her. `sway` from -4 (legs swung ahead) to 4 (behind), `slope` how far what
 * she hangs from leans to one side for every row.
 */
export const hang = (sway = 0, slope = 0) => ({
  trunk: 'full',
  crownAt: [R(-sway / 4), 0],
  chest: [R(sway / 4), 0],
  sway: R(sway / 2),
  arms: [
    arm([15, 23], [23, 10], [R(14 - 2 * slope), -3], 'fist', true),
    arm([8, 23], [0, 10], [R(11 - 4 * slope), -5], 'fist', true),
  ],
  legs: pendulum(sway),
})
/** Pumping on a swing: 1 throws her legs ahead, -1 tucks them behind her. */
export const pump = (u, slope = 0) => ({
  ...hang(R(-2 * u), slope),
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
})
/** One hand above her on the handle of an umbrella, air under her skirt. */
export const glide = (sway = 0, flap = 0) => ({
  trunk: 'full',
  crownAt: [0, 0],
  sway: R(sway / 2),
  rise: 2 + flap,
  arms: [
    arm([13, 24], [19, 25], [R(23 + sway / 3), 22 + flap], 'palm'),
    arm([8, 23], [5, 12], [6, -1], 'fist', true),
  ],
  legs: pendulum(sway),
})

// ---- reaching, talking ----

/** One hand stretched out to a height, in rows from her crown (0) to her soles (38). */
export function reach(row) {
  const low = Math.max(0, Math.min(6, R((row - 24) / 2)))
  const toes = row < 4 ? 1 : 0
  const near = Math.max(-6, Math.min(35, row))
  return {
    crownAt: [-1 - R(low / 2), low - toes],
    chest: [0, low - toes],
    face: row > 26 ? 'down' : row < 10 ? 'up' : 'ahead',
    arms: [
      arm([12, 24 + low], [13, 26 + low], [14, 27 + low], 'none', true),
      near < 14
        ? arm([5, 24 - toes], [-2, 22 - toes], [-5, near])
        : arm([7, 24 + low], [R(1 - low / 3), R((24 + low + near) / 2)], [-5, near]),
    ],
    legs: low
      ? [leg([11, 29 + low], [15, 31], [13, 33]), leg([8, 29 + low], [4, 31], [6, 33])]
      : [
          leg([11, 29], [11, 31], [12, 33 - toes], toes ? 'toe' : 'flat'),
          leg([8, 29], [8, 31], [8, 33 - toes]),
        ],
  }
}

const nodding = (dy, tilt = 0, face = 'open', dx = 0) => ({ ...stand(0, face), crownAt: [dx, dy], tilt })
export const startled = {
  crownAt: [1, -1],
  chest: [0, -1],
  face: 'wide',
  rise: 1,
  arms: [arm([13, 23], [20, 24], [23, 19], 'palm'), arm([7, 23], [0, 24], [-3, 19], 'palm')],
  legs: [leg([11, 28], [12, 31], [14, 33]), leg([8, 28], [6, 31], [6, 33])],
}
const once = (time, ...keys) => ({ time, keys: [[0, stand()], ...keys, [1, stand()]] })
Object.assign(clips, {
  nod: once(
    0.7,
    [0.2, nodding(2, 0, 'down')],
    [0.4, nodding(0)],
    [0.6, nodding(2, 0, 'shut')],
    [0.8, nodding(0)],
  ),
  tilt: once(1, [0.18, nodding(1, -3, 'ahead')], [0.8, nodding(1, -3, 'ahead')]),
  no: once(
    0.7,
    [0.18, nodding(0, 0, 'ahead', -1)],
    [0.38, nodding(0, 0, 'back', 1)],
    [0.58, nodding(0, 0, 'ahead', -1)],
    [0.78, nodding(0, 0, 'back', 1)],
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
})
/** A hand goes out to something at a height (see `reach`) and comes back. */
export const reaching = (row, dip = 0) => once(0.36, [0.3, reach(row + dip)], [0.7, reach(row)])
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

const by = (path, dx, dy) => path.map(([x, y]) => [x + dx, y + dy])

/** What her arms do in a clip while her legs are busy running or falling. */
export const onTheRun = (pose, kind, n = 0) => {
  const [dx, dy] = crownOf(kind, n)
  const [x, y] = [dx - pose.crownAt[0], dy - pose.crownAt[1]]
  const arms = pose.arms.map((one) => ({ ...one, path: by(one.path, x, y) }))
  const load = pose.load && [pose.load[0] + x, pose.load[1] + y]
  return { stride: [kind, n], crownAt: [dx, dy], arms, legs: [], load }
}

const mix = (a, b, k) => a + (b - a) * k
const mixAll = (a, b, k) => a.map((one, i) => R(mix(one, b[i], k)))
const numbers = ['slip', 'tilt', 'sway', 'rise', 'low']

/** The drawing between two poses, `k` of the way from one to the other. */
export function between(from, to, k) {
  if (k >= 1 || to.stride) return to
  if (k <= 0) return from
  if (from.stride) return between(stand(), to, k)
  const near = k < 0.5 ? from : to
  const pose = { ...near }
  for (const name of numbers) pose[name] = R(mix(from[name] ?? 0, to[name] ?? 0, k))
  for (const name of ['crownAt', 'chest'])
    pose[name] = mixAll(from[name] ?? [0, 0], to[name] ?? [0, 0], k)
  for (const name of ['arms', 'legs'])
    pose[name] = near[name].map((one, i) => ({
      ...one,
      path: from[name][i].path.map((point, j) => mixAll(point, to[name][i].path[j], k)),
    }))
  if (from.load || to.load) pose.load = mixAll(loadOf(from), loadOf(to), k)
  return pose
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
      arm([13, 24], [18, 25], [R(21 + 2 * a), R(24 - a)], 'palm'),
      arm([7, 24], [1, 25], [R(-3 - 2 * a), R(24 - a)], 'palm'),
    ],
    legs: [
      leg([11, 29], [R(13 + a), 31], [R(13 + 3 * a), 33], 'down'),
      leg([8, 29], [R(6 - a), 31], [R(7 - 3 * a), 33], 'down'),
    ],
  }
}
/** A slow breast stroke: hands ahead, out and back, then the legs push. */
export function stroke(u, dive = 0) {
  const pull = u < 0.45 ? u / 0.45 : 1 - (u - 0.45) / 0.55
  const kick = u > 0.55 ? S(((u - 0.55) / 0.45) * Math.PI) : 0
  const near = [R(-9 + 14 * pull), R(24 + dive + 5 * S(pull * Math.PI))]
  return {
    trunk: 'bent',
    chest: [2, 1],
    crownAt: [-3, u > 0.2 && u < 0.6 ? 0 : 1],
    face: dive ? 'down' : 'open',
    sway: 2,
    rise: 1,
    arms: [
      arm([12, 24], [R(4 + 4 * pull), 26], [near[0] + 3, near[1] - 2], 'palm', true),
      arm([9, 25], [R(1 + 6 * pull), 27], near, 'palm'),
    ],
    legs: [
      leg([14, 29], [R(18 - 2 * kick), R(31 + kick)], [R(24 - 4 * kick), R(31 - 2 * kick)], 'back'),
      leg([12, 29], [R(16 - 3 * kick), R(32 + kick)], [R(22 - 3 * kick), R(33 + kick)], 'back'),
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
        arm(
          [13, 22],
          [R(21 - 3 * pull), R(20 - 8 * pull)],
          [R(24 - 7 * pull), R(24 - 26 * pull)],
          'palm',
          true,
        ),
        arm(
          [7, 22],
          [R(-1 + 3 * pull), R(20 - 8 * pull)],
          [R(-5 + 9 * pull), R(24 - 26 * pull)],
          'palm',
          true,
        ),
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
    arms: [arm([10, 26], [2, 32], [-4, 35], 'palm', true), arm([13, 28], [8, 33], [1, 37], 'palm')],
    legs: [
      leg([24, 17], [28, 14 + kick], [31, 10 + kick], 'back'),
      leg([22, 16], [27, 12 - kick], [29, 8 - kick], 'back'),
    ],
  }
}
