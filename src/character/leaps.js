import { between } from './between.js'
import { arm, clamp, leg, shifted, sunk, R } from './limbs.js'

// Off the ground, through the air and down again.

const up = {
  crownAt: [-1, 0],
  chest: [0, 0],
  tilt: -1,
  arms: [arm([12, 24], [17, 27], 'palm', true), arm([8, 24], [3, 21])],
  legs: [leg([11, 29], [13, 32], [15, 35], 'down'), leg([8, 29], [3, 29], [4, 31])],
}
const top = {
  crownAt: [-1, 0],
  chest: [0, 0],
  arms: [arm([12, 24], [18, 24], 'palm', true), arm([8, 24], [2, 24])],
  legs: [leg([11, 29], [13, 31], [16, 30], 'back'), leg([8, 29], [4, 30], [5, 32])],
}
const down = {
  trunk: 'full',
  crownAt: [0, 0],
  chest: [0, 0],
  face: 'open',
  arms: [arm([12, 23], [17, 19], 'palm', true), arm([8, 23], [3, 19])],
  legs: [leg([11, 29], [13, 31], [14, 33], 'down'), leg([8, 29], [6, 31], [5, 33], 'flat')],
}

/** In the air: -1 as fast as she jumps up, 0 at the top, 1 as fast down again. */
export const aloft = (v) =>
  v < 0 ? between(up, top, clamp(1 + v, 0, 1)) : between(top, down, clamp(v, 0, 1))

/** The push: she has risen by so many cells, and her feet are still on the ground she leaves. */
export function pushing(risen) {
  const legs = [leg([11, 29], [13, 31], [12, 33]), leg([8, 29], [6, 31], [8, 33])]
  const low = R(clamp(8 - risen * 0.7, 0, 6))
  const pose = sunk(
    {
      crownAt: [-1, 0],
      chest: [0, 0],
      arms: [arm([12, 24], [17, 28], 'palm', true), arm([9, 24], [low > 2 ? 14 : 4, low > 2 ? 29 : 22])],
      legs,
    },
    low,
  )
  const reach = Math.min(3, R(risen))
  return {
    ...pose,
    legs: pose.legs.map((one) => {
      const [hip, knee, [x, y]] = one.path
      return {
        ...one,
        boot: risen > 6 ? 'down' : 'flat',
        path: [hip, [knee[0], knee[1] + R(reach / 2)], [x, y + reach]],
      }
    }),
  }
}

/** Down again: her knees give by `dip` and her hands come out to her sides. */
export function landed(pose, dip) {
  if (dip <= 0) return pose
  const low = sunk(pose, Math.min(dip, 5))
  low.crownAt = [
    low.crownAt[0] - (dip > 2 ? 1 : 0),
    low.crownAt[1] + (dip > 3 ? 1 : 0) + (dip > 5 ? 1 : 0),
  ]
  return low
}
/** The arms of somebody who has just come down. */
export const balancing = (dip) => {
  const out = Math.min(5, dip + 1)
  return shifted(
    {
      crownAt: [0, 0],
      arms: [
        arm([12, 24], [12 + out, 28 - R(out / 2)], 'palm', true),
        arm([8, 24], [8 - out, 28 - R(out / 2)]),
      ],
      legs: [leg([11, 29], [11, 32], [12, 33]), leg([8, 29], [8, 32], [8, 33])],
    },
    0,
  )
}
