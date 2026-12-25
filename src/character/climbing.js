import { arm, clamp, leg, mix, R } from './limbs.js'

// On a rope, a vine or a ladder, on a chain, on the cable. It hangs down before her face and stays in the middle
// of her feet, and she is close behind it: her hands and her boots are on it, one hand always holds.

/** So many pixels she comes from one pull of a hand to the next pull of the same hand: six rungs of a ladder. */
export const pull = 48
const rope = 12
const beside = 9
// The rows in which her hands and her boots take hold, and for how much of the way each of them holds.
const top = 18
const pulls = 0.25
const foot = 26
const steps = 0.2

const part = (u) => ((u % 1) + 1) % 1
const along = (v, k) => (v < k ? v / k : (1 - v) / (1 - k))
// Something that holds for a while and stays where it is on the rope, then goes on to its next place.
const grip = (u, first, held) => {
  const v = part(u)
  return { row: first + held * pull * along(v, held), on: v < held }
}

// What is above the end of the rope is out of reach: her hands go to its end and then lean on it.
const within = (row, ends) => clamp(row, ends[0], ends[1])

const body = (dy, lean = 0) => ({ crownAt: [beside + 1 + lean, dy], chest: [beside, dy] })
const reach = (row, behind, dy = 0, off = 0) =>
  arm([rope + 2, 24 + dy], [rope + off, R(row)], 'palm', behind)
const boot = (row, near, dy = 0, off = 0) => {
  const y = R(row)
  return leg(
    [near ? 17 : 20, 29 + dy],
    [near ? 14 : 16, clamp(y - 3, 26, 31)],
    [rope + off, y],
    'flat',
    true,
  )
}

/**
 * Hand over hand: a hand pulls, a boot pushes, then the other hand and the other boot. `u` runs once around for
 * `pull` pixels upwards, `ends` are the rows in which the rope begins and ends.
 */
export function climbing(u, ends = [-99, 99], face = 'up') {
  const [far, near] = [grip(u + 0.5, top, pulls), grip(u, top, pulls)]
  const [left, right] = [grip(u + 0.73, foot, steps), grip(u + 0.23, foot, steps)]
  const dy = R(Math.cos(4 * Math.PI * u))
  const out = (one) => (one.on ? 0 : 1)
  return {
    ...body(dy),
    face,
    arms: [
      reach(within(far.row, ends), true, dy, out(far)),
      reach(within(near.row, ends), false, dy, out(near)),
    ],
    legs: [boot(left.row, false, dy, out(left)), boot(right.row, true, dy, out(right))],
  }
}

/** Holding on with both hands and both boots, where they last had hold. */
export function clinging(u, ends = [-99, 99], breath = 0) {
  const hold = top + 6 * part(2 * u)
  return {
    ...body(breath),
    arms: [reach(within(hold + 5, ends), true, breath), reach(within(hold, ends), false, breath)],
    legs: [boot(30, false, breath), boot(33, true, breath)],
  }
}

/** Down a rope or a pole: it runs through her hands and between her boots. */
export const sliding = (shake = 0) => ({
  ...body(0, 1),
  face: 'down',
  tilt: 1,
  arms: [reach(25, true), reach(21, false)],
  legs: [boot(31 + shake, false), boot(33, true)],
})
