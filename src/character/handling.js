import { touching } from './acts.js'
import { between } from './between.js'
import { arm, clamp, R, shifted, unseen } from './limbs.js'
import { stand } from './stances.js'

// What she does with her hands to something that stands before her. Her arms are short, so where one of them does
// not get there her feet do: a step closer, or a small hop. All of it is in the cells of her picture.

const farthest = 9
const highest = 8
// Ahead of this column a hand is seen beside her cheek and her shirt.
const clear = -1

const placed = (path, dx, dy) => path.map(([x, y]) => [x + dx, y + dy])

/** The whole of her somewhere else, feet and all. */
export const walked = (pose, dx, dy = 0) =>
  !dx && !dy
    ? pose
    : {
        ...pose,
        crownAt: [(pose.crownAt?.[0] ?? 0) + dx, (pose.crownAt?.[1] ?? 0) + dy],
        chest: [(pose.chest?.[0] ?? 0) + dx, (pose.chest?.[1] ?? 0) + dy],
        arms: pose.arms.map((one) => ({ ...one, path: placed(one.path, dx, dy) })),
        legs: pose.legs.map((one) => ({
          ...one,
          boot: dy ? 'down' : one.boot,
          path: placed(one.path, dx, dy),
        })),
        ...(pose.load && { load: [pose.load[0] + dx, pose.load[1] + dy] }),
      }

/**
 * What is missing between her hand and `to`: the step and the hop she makes to it. What is too close to be seen
 * before her body she makes room for, and `room` is what a wide thing wants besides.
 */
export function wanting(to, room = 0) {
  const back = clamp(to[0] - clear + room, 0, 6 + room)
  const [x, y] = touching([to[0] - back, to[1]]).arms[1].path.at(-1)
  return [back || clamp(to[0] - x, -farthest, 0), clamp(to[1] - y, -highest, 0)]
}

/** Her hand on `to`, `gone` being the step she has made for it, and `also` where the other hand is, if it helps. */
export function reaching(to, [dx, dy] = wanting(to), also = null) {
  const near = [to[0] - dx, to[1] - dy]
  // As far as her toes go she stretches; beyond that she hops.
  const pose = dy > -4 ? walked(shifted(touching(near), 0, dy), dx) : walked(touching(near), dx, dy)
  if (!also) return pose
  const [u, v] = pose.chest
  return {
    ...pose,
    arms: [arm([Math.max(also[0] + 1, 11 + u), 24 + v], also, 'palm', true), pose.arms[1]],
  }
}

/**
 * Down on the ground, with one hand on `to`.
 * @param {any} pose
 * @param {number[]} to
 */
export const kneeling = (pose, [x, y]) => ({
  ...pose,
  arms: [pose.arms[0], arm([6, 31], [x, Math.max(26, y)])],
})

/** Something small before her chest, in one hand. */
export const showing = ([x, y]) => [null, arm([8 + x, 24 + y], [2 + x, 25 + y])]

/**
 * One hand goes to a thing and comes back to her. In the first picture it is there already. `over` lays it on
 * whatever she does otherwise, and `to` may move meanwhile.
 */
export const handling = (time, keeps = 0.6) => ({
  time,
  over(pose, u, to, gone) {
    const there = reaching(to, [gone[0], R(gone[1] * (1 - Math.min(1, u / keeps) ** 2))])
    return u < keeps ? there : between(there, pose, (u - keeps) / (1 - keeps))
  },
})

/** What she shakes her head at: her hand stays on it. */
export function refused(pose, u) {
  const way = u < 0.25 ? 0 : u < 0.5 ? -1 : u < 0.75 ? 1 : 0
  const [x, y] = pose.crownAt
  return {
    ...pose,
    crownAt: [x + way, y],
    face: ['back', 'ahead', 'open'][way < 0 ? 1 : way > 0 ? 0 : 2],
  }
}

/** On her way down onto a seat, or off it again. `u` from 0 to 1. */
export const settling = {
  // She is up there in one picture, so she arrives there as low as she can be.
  down: () => ({
    ...stand(),
    crownAt: [1, 9],
    chest: [2, 7],
    arms: [arm([14, 31], [18, 34], 'palm', true), arm([10, 31], [5, 34])],
  }),
  up: () => ({ ...walked(stand(), 0, -6), arms: [unseen(12, 18), arm([8, 18], [3, 22])] }),
}
