import { R, mix } from './limbs.js'

// Any pose can turn into any other through drawings that lie between them.

const all = (a, b, k) => a.map((one, i) => R(mix(one, b[i], k)))
const numbers = ['slip', 'tilt', 'sway', 'rise', 'low', 'hem', 'bank']

/** The middle of the underside of what she carries: on her hair, or where a pose has it. */
export const loadOf = ({ load, crownAt, low = 0 }) => load ?? [12 + crownAt[0], 4 + low + crownAt[1]]

/** The drawing between two poses, `k` of the way from one to the other. */
export function between(from, to, k) {
  if (k >= 1) return to
  if (k <= 0) return from
  const near = k < 0.5 ? from : to
  const pose = { ...near }
  for (const name of numbers) pose[name] = R(mix(from[name] ?? 0, to[name] ?? 0, k))
  for (const name of ['crownAt', 'chest']) pose[name] = all(from[name] ?? [0, 0], to[name] ?? [0, 0], k)
  for (const name of ['arms', 'legs'])
    pose[name] = near[name].map((one, i) => ({
      ...one,
      path: from[name][i].path.map((point, j) => all(point, to[name][i].path[j], k)),
    }))
  if (from.load || to.load) pose.load = all(loadOf(from), loadOf(to), k)
  return pose
}
