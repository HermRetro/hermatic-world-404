import { arm, clamp, leg, mix, R } from './limbs.js'

// On a rope, a vine or a ladder. It hangs down before her face: her hands and her boots are on it.

/** So far she comes while each hand holds on once. */
export const pull = 32
const rope = 12
// Her body leans a little away from it, so that her hands are seen on it, and her head farther.
const beside = 6
const back = 9

// One hand holds and comes down past her while the other goes up again.
const gripAt = (u) => {
  const v = ((u % 1) + 1) % 1
  return v < 0.5 ? { row: mix(17, 29, v * 2), on: true } : { row: mix(29, 17, (v - 0.5) * 2), on: false }
}

/** `u` runs once around for `pull` cells. */
export function climbing(u) {
  const [far, near] = [gripAt(u + 0.5), gripAt(u)]
  // Between two pulls she comes after her hands.
  const surge = R(2 * Math.cos(4 * Math.PI * u))
  const tuck = Math.sin(2 * Math.PI * u)
  const shoulder = 24 + surge
  const reach = ({ row, on }, from, behind) => {
    const y = clamp(R(row), shoulder - 6, shoulder + 5)
    return arm([from, shoulder], [rope + (on ? 0 : 1), y], 'palm', behind)
  }
  return {
    crownAt: [back, surge],
    chest: [beside, surge],
    face: 'up',
    arms: [reach(far, 16, true), reach(near, 14, false)],
    legs: [
      leg([11 + beside, 29 + surge], [14, R(31 - tuck)], [12, R(33 - 1.5 * tuck)], 'flat', true),
      leg([8 + beside, 29 + surge], [12, R(31 + tuck)], [11, R(33 + 1.5 * tuck)], 'flat', true),
    ],
  }
}
