import { loadOf } from './between.js'
import { arm, clamp, leg, mix, R, sunk, unseen } from './limbs.js'

// What she does once with her head and her whole body, laid over whatever her legs are doing: lifting, setting
// down, throwing, reaching. Each moment says how far her head leans and tilts, how far her knees give, and where
// her hands go, counted from her shoulders.

/**
 * @typedef {{ nod: [number, number], dip: number, tilt: number, near: [number, number], far: [number, number],
 *   arms: number, face?: string }} Moment
 */
const calm = { nod: [0, 0], dip: 0, tilt: 0, near: [-1, 5], far: [1, 5], arms: 0 }

function momentOf(keys, u) {
  const n = Math.max(
    1,
    keys.findIndex(([at]) => at >= u),
  )
  const [a, from] = keys[n - 1]
  const [b, to] = keys[n]
  const k = clamp((u - a) / (b - a), 0, 1)
  const both = (x, y) => (Array.isArray(x) ? x.map((one, i) => mix(one, y[i], k)) : mix(x, y, k))
  const now = { face: (k < 0.5 ? from : to).face }
  for (const name of ['nod', 'dip', 'tilt', 'near', 'far', 'arms'])
    now[name] = both(from[name] ?? calm[name], to[name] ?? calm[name])
  return /** @type {Moment} */ (now)
}

/**
 * Lays a moment over a pose.
 * @param {any} pose
 * @param {Moment} moment
 */
function laid(pose, { nod, dip, tilt, near, far, arms, face }) {
  const low = sunk(pose, R(dip))
  const [x, y] = low.crownAt
  const [u, v] = low.chest ?? [0, 0]
  const goals = [far, near]
  const hands = low.arms.map((one, i) => {
    const from = i ? [9 + u, 24 + v] : [12 + u, 24 + v]
    const own = one.path.at(-1)
    const to = [R(mix(own[0], from[0] + goals[i][0], arms)), R(mix(own[1], from[1] + goals[i][1], arms))]
    return arms < 0.3 ? one : arm(from, to, 'palm', !i)
  })
  return {
    ...low,
    crownAt: [x + R(nod[0]), y + R(nod[1])],
    tilt: R(tilt),
    arms: hands,
    face: face ?? low.face,
  }
}

// She is at it already in the picture in which it is hers, and up again under it.
const lift = (deep, heavy) => {
  const down = { tilt: -1, near: [-6, 4], far: [-6, 5], arms: 1, face: 'down' }
  return [
    [0, { ...down, nod: [-2, deep], dip: 3 * deep }],
    [0.16, { ...down, nod: [-3, 3 * deep], dip: 5 * deep }],
    [0.42, { nod: [-1, -1], dip: 1 + deep, near: [-5, 0], far: [-5, 0], arms: 1, face: 'up' }],
    [0.6, { dip: 1, near: [-4, 4], far: [4, 4], arms: 1, face: 'up' }],
    [0.74, { nod: [0, 1], dip: 2 + heavy, near: [-5, 4], far: [5, 4], arms: 1, face: 'shut' }],
    [1, {}],
  ]
}
const drop = [
  [0, { nod: [-2, 1], dip: 1, tilt: -2, near: [4, 4], far: [5, 4], arms: 1, face: 'down' }],
  [0.35, { nod: [-3, 2], dip: 3, tilt: -2, near: [5, 3], far: [6, 3], arms: 1, face: 'down' }],
  [1, {}],
]
const toss = [
  [0, { nod: [-3, 0], dip: 0, tilt: -2, near: [5, 3], far: [6, 2], arms: 1, face: 'ahead' }],
  [0.3, { nod: [-4, 2], dip: 2, tilt: -3, near: [6, 1], far: [6, 1], arms: 1, face: 'ahead' }],
  [0.55, { nod: [-2, 1], dip: 1, tilt: -1, near: [3, 5], far: [4, 5], arms: 1 }],
  [1, {}],
]
const acting = (time, keys) => ({ time, over: (pose, u) => laid(pose, momentOf(keys, u)) })

/** Setting down: she dips her head and it slides off before her. Throwing: head and body toss it. */
export const dropping = acting(0.3, drop)
export const tossing = acting(0.36, toss)

const heft = (weight) => clamp((weight - 0.6) * 2.4, 0, 3)
const liftTime = (weight) => 0.36 + 0.05 * heft(weight)
const there = 0.62

/** Seconds until a load comes down on her hair. */
export const caughtAt = (weight = 1) => liftTime(weight) * there

/**
 * Lifting what stands at `from` in her cells. She stoops to it, it hops up before her and comes down on her
 * hair, and her knees give under it. The picture says where it is as `load`.
 */
export function lifting(from, weight = 1) {
  const deep = clamp((from[1] - 14) / 20, 0, 1)
  const keys = lift(deep, heft(weight))
  const start = 0.2
  return {
    time: liftTime(weight),
    over(pose, u) {
      const now = laid(pose, momentOf(keys, u))
      if (u >= there) return now
      const on = loadOf(now)
      const q = clamp((u - start) / (there - start), 0, 1)
      // Caught out of the air it is over her already.
      const before = from[1] < 4 ? from[0] : Math.min(from[0], -8)
      const over = q < 0.5 ? mix(from[0], before, q * 2) : mix(before, on[0], (q - 0.5) * 2)
      const top = Math.min(on[1] - 5, from[1])
      const high =
        q < 0.6 ? mix(from[1], top, 1 - (1 - q / 0.6) ** 2) : mix(top, on[1], ((q - 0.6) / 0.4) ** 2)
      return { ...now, load: [R(over), R(u < start ? from[1] - (u > start / 2 ? 1 : 0) : high)] }
    },
  }
}

/** Her hand on something at `to` in her cells. What is too far for it she leans, stoops or steps to. */
export function touching(to) {
  const [x, y] = [clamp(to[0], -14, 10), clamp(to[1], 2, 35)]
  const deep = R(clamp((y - 27) / 2, 0, 5))
  const toes = y < 17 ? 1 : 0
  const far = R(clamp(4 - x, 0, 10))
  const lean = Math.min(7, R(far * 0.55))
  const chest = [-R(lean * 0.7), deep - toes]
  const shoulder = [Math.max(x + 1, 8 + chest[0]), 24 + chest[1]]
  const step = lean > 1 ? Math.min(5, lean) : 0
  return {
    crownAt: [-lean, deep - toes + (lean > 3 ? 1 : 0)],
    chest,
    tilt: lean > 3 ? -1 : 0,
    face: y > 28 ? 'down' : y < 15 ? 'up' : 'ahead',
    arms: [unseen(12, 24 + deep), arm(shoulder, [x, y])],
    legs: [
      leg(
        [11 + chest[0], 29 + chest[1]],
        [12, 31 + (deep > 1 ? 1 : 0)],
        [13, 33],
        toes ? 'toe' : 'flat',
      ),
      leg([8 + chest[0], 29 + chest[1]], [R(7 - step), 31 + (deep > 1 ? 1 : 0)], [8 - step, 33], 'flat'),
    ],
  }
}
