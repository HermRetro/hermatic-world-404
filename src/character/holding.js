import { arm, unseen } from './limbs.js'

// What one small hand holds while her feet do something else. A load is not among it: that sits on her head,
// and her arms do what they do without it.

const holds = {
  // Ahead of her, away from her hair.
  stick: ([x, y]) => [null, arm([7 + x, 24 + y], [1 + x, 24 + y])],
  // The handle before her chest.
  umbrella: ([x, y]) => [null, arm([7 + x, 24 + y], [1 + x, 23 + y])],
  look: ([x, y]) => [
    arm([11 + x, 25 + y], [5 + x, 24 + y], 'palm', true),
    arm([7 + x, 25 + y], [1 + x, 23 + y]),
  ],
  // Something small that she has just got.
  gift: ([x, y]) => [null, arm([8 + x, 24 + y], [2 + x, 25 + y])],
  read: ([x, y]) => [arm([12 + x, 25 + y], [6 + x, 25 + y]), arm([7 + x, 25 + y], [1 + x, 25 + y])],
}

/**
 * On a rope her far hand holds on and the near one has a `stick` or the handheld (`look`). What needs both hands
 * or room over her has to wait.
 */
export function clutching(hold, pose) {
  if (hold !== 'stick' && hold !== 'look') return pose
  const [x, y] = pose.chest
  return { ...pose, arms: [pose.arms[0], arm([5 + x, 24 + y], [-1 + x, 24 + y])] }
}

/** The same pose with a `stick`, an `umbrella`, the handheld (`look`), a paper (`read`) or a find (`gift`) in her hands. */
export function holding(hold, pose) {
  const chest = pose.chest ?? [0, 0]
  if (!holds[hold]) return pose
  const [far, near] = holds[hold](chest)
  const arms = [far ?? pose.arms[0] ?? unseen(12, 24), near]
  if (hold === 'look') return { ...pose, arms, face: 'down' }
  if (hold !== 'read') return { ...pose, arms }
  return { ...pose, arms, face: 'down', sheetAt: [0 + chest[0], 19 + chest[1]] }
}
