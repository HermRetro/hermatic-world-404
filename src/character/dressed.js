import { arm, leg, pace, stand, walking } from './stances.js'
import { garments } from './wardrobe.js'

// Her ordinary frames, her climb and her push are finished pictures. To put something on over them she
// takes a pose of the same kind here.
const S = Math.sin
const R = Math.round
const turn = Math.PI * 2

/** On a rope or a ladder. `u` runs once around for two rungs. */
export function climbing(u) {
  const s = S(turn * u)
  const [far, near] = [Math.max(0, s), Math.max(0, -s)]
  return {
    ...stand(),
    arms: [
      arm([13, 25], [20, R(24 - 2 * s)], [18, R(19 - 4 * s)]),
      arm([7, 25], [-1, R(24 + 2 * s)], [2, R(19 + 4 * s)]),
    ],
    legs: [
      leg([11, 29], [14, R(31 - far)], [13, R(33 - 4 * far)]),
      leg([8, 29], [5, R(31 - near)], [6, R(33 - 4 * near)]),
    ],
  }
}

/** Against something that does not give way. */
export function leaning(u) {
  const { bob, legs } = pace(u)
  return {
    crownAt: [-1, 1 + bob],
    chest: [0, bob],
    arms: [arm([12, 24], [5, 25], [-3, 21], 'palm', true), arm([8, 24], [1, 26], [-4, 25], 'palm')],
    legs,
  }
}

const airborne = {
  up: [leg([11, 29], [15, 31], [15, 33], 'toe'), leg([8, 29], [4, 30], [5, 32])],
  top: [leg([11, 29], [15, 30], [16, 32], 'toe'), leg([8, 29], [4, 30], [5, 32])],
  fall: [leg([11, 29], [14, 31], [16, 32], 'toe'), leg([8, 29], [6, 31], [5, 33])],
}

// Running and jumping are whole drawings with her own boots on. In others she runs on legs that are drawn
// one by one.
function afoot({ stride: [kind, n], arms }) {
  const plain = kind === 'run' ? walking('', n / 8) : stand()
  const { bob, legs } =
    kind === 'run' ? pace(n / 8) : { bob: kind === 'land' ? 2 : 0, legs: airborne[kind] ?? plain.legs }
  // With nothing in her hands the whole drawing has no arms of its own to give.
  const own = arms.length ? arms : plain.arms
  return { ...stand(), crownAt: [-1, bob], chest: [0, bob], arms: own, legs, sway: 1 }
}

/** The same pose with a land's garment over it. */
export function dressed(pose, wears) {
  if (!garments.includes(wears)) return pose
  return { ...(wears === 'boots' && pose.stride ? afoot(pose) : pose), wears }
}
