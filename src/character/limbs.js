// Arms and legs, in the cells of her portrait (see figure.js). The far one always comes first.
// An arm is one short piece from the shoulder to the hand and has no elbow. A leg has a hip, a knee and an ankle.

/** No hand gets farther from its shoulder than from there to her hip. */
export const armLength = 6

export const R = Math.round
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const mix = (a, b, k) => a + (b - a) * k

/** @returns {[number, number]} */
const within = ([x, y], [u, v], far) => {
  const d = Math.hypot(u - x, v - y)
  return d <= far ? [u, v] : [R(x + ((u - x) * far) / d), R(y + ((v - y) * far) / d)]
}

export const leg = (hip, knee, ankle, boot = 'flat', before = false) => ({
  path: [hip, knee, ankle],
  boot,
  before,
})
/** An arm that points at a place. What is farther away than it is long stays out of its reach. */
export const arm = (shoulder, to, hand = 'palm', behind = false) => ({
  path: [shoulder, within(shoulder, to, armLength)],
  hand,
  behind,
})
/** Hanging from both hands her whole body is stretched, and behind her head the arms go straight up. */
export const stretched = (shoulder, to) => ({ path: [shoulder, to], hand: 'fist', behind: true })
/** An arm that is not seen: before her black shirt, or behind her. */
export const unseen = (x, y) => ({
  path: [
    [x, y],
    [x, y + 3],
  ],
  hand: 'none',
  behind: true,
})

const moved = (path, dx, dy) => path.map(([x, y]) => [x + dx, y + dy])

/** The same pose with her body somewhere else over the same feet. */
export function shifted(pose, dx, dy = 0) {
  const { crownAt = [0, 0], chest = [0, 0], load } = pose
  return {
    ...pose,
    crownAt: [crownAt[0] + dx, crownAt[1] + dy],
    chest: [chest[0] + dx, chest[1] + dy],
    arms: pose.arms.map((one) => ({ ...one, path: moved(one.path, dx, dy) })),
    legs: pose.legs.map((one) => {
      const [hip, knee, ankle] = one.path
      return { ...one, path: [[hip[0] + dx, hip[1] + dy], knee, ankle] }
    }),
    ...(load && { load: [load[0] + dx, load[1] + dy] }),
  }
}

/** Knees that give: her body comes down by `dip` cells and her knees go apart. */
export function sunk(pose, dip) {
  if (!dip) return pose
  const low = shifted(pose, 0, dip)
  const apart = R(dip / 2)
  return {
    ...low,
    legs: low.legs.map((one, i) => {
      const [hip, [x, y], ankle] = one.path
      const knee = [x + (i ? -apart : apart), clamp(y + R(dip / 2), hip[1], ankle[1])]
      return { ...one, path: [hip, knee, ankle] }
    }),
  }
}

/**
 * The same pose on ground that leans: `bank` is how many cells it falls towards where she looks for every four.
 * What is ahead of her comes down and what is behind her goes up, so that all of it lies on the slope.
 */
export function leaning(pose, bank) {
  if (!bank) return pose
  const drop = (x) => clamp(R(((12 - x) * bank) / 4), -6, 4)
  const lay = (one) => ({ ...one, path: one.path.map(([x, y]) => [x, y + drop(x)]) })
  const [x, y] = pose.crownAt
  return {
    ...pose,
    bank,
    crownAt: [x, y + drop(x + 10)],
    arms: pose.arms.map(lay),
    legs: pose.legs.map(lay),
  }
}
