import { arm, clamp, leg, mix, shifted, R } from './limbs.js'

// On her way. Her steps are counted in cells of the ground she covers and never in time: a foot that is down
// goes back under her by exactly as much as she goes forward, so it stays where it is.

/** So far a foot stays down, from before her to behind her. */
export const tread = 12
const slowest = 14
const longest = 44

/** From one foot to the other at this speed. At a run there is air between them. */
export const strideAt = (speed) => R(clamp(slowest + (speed - 70) * 0.24, slowest, longest))
/** How much of a run it is: 0 at a walk, 1 at full speed. */
export const vigourAt = (speed) => R(clamp((speed - 80) / 100, 0, 1) * 4) / 4

// A foot in the air: so far on its way, how far behind her middle, how high, and how the boot is held.
const running = [
  [0, 6, 0, 'toe'],
  [0.12, 6, 2, 'toe'],
  [0.32, 5, 4, 'back'],
  [0.52, 1, 4, 'toe'],
  [0.72, -5, 4, 'flat'],
  [0.9, -8, 2, 'flat'],
  [1, -6, 0, 'flat'],
]
const walking = [
  [0, 6, 0, 'toe'],
  [0.3, 4, 2, 'toe'],
  [0.65, -3, 2, 'flat'],
  [1, -6, 0, 'flat'],
]
function through(keys, t) {
  const n = Math.max(
    1,
    keys.findIndex(([at]) => at >= t),
  )
  const [a, b] = [keys[n - 1], keys[n]]
  const k = (t - a[0]) / (b[0] - a[0])
  return { x: mix(a[1], b[1], k), up: mix(a[2], b[2], k), boot: k < 0.5 ? a[3] : b[3] }
}

// Where a foot is that came down `gone` cells ago.
function footAt(gone, half, vigour) {
  if (gone <= tread) return { x: gone - 6, up: 0, boot: gone > 9 ? 'toe' : 'flat' }
  const t = clamp((gone - tread) / (2 * half - tread), 0, 1)
  const [slow, fast] = [through(walking, t), through(running, t)]
  return {
    x: mix(slow.x, fast.x, vigour),
    up: mix(slow.up, fast.up, vigour),
    boot: vigour > 0.5 ? fast.boot : slow.boot,
  }
}

// Down over the foot that carries her, up while none does.
function bob(gone, half, vigour) {
  const s = ((gone % half) + half) % half
  if (s <= tread) return R(Math.sin((s / tread) * Math.PI) * 1.4)
  return -R(Math.sin(((s - tread) / (half - tread)) * Math.PI) * 2.2 * vigour)
}

// Her arms hang from here. Nearly down is 0, ahead is above it.
const swung = ([x, y], angle, behind) =>
  arm([x, y], [R(x - 6 * Math.sin(angle)), R(y + 6 * Math.cos(angle))], 'palm', behind)

/**
 * One moment of a step. `foot` came down `gone` cells ago, 0 the near one and 1 the far one; the other one
 * follows after `half` cells. `rise` has the height of the ground under each foot against that under her.
 */
export function striding({ foot, gone, half, vigour, heavy = 0, rise = [0, 0] }) {
  const limb = (n, hip) => {
    const { x, up, boot } = footAt(n === foot ? gone : gone + half, half, vigour)
    const [u, v] = [R(9 + x), 33 - R(up) - rise[n]]
    const knee = [R((hip + u) / 2 - 1 - (up > 1 ? 2 : 0)), Math.min(v, 31)]
    return leg([hip, 29], knee, [u, v], boot)
  }
  const down =
    Math.max(bob(gone, half, vigour * (1 - heavy)), heavy ? -1 : -2) + (gone <= tread ? heavy : 0)
  const late = bob(gone - 4, half, vigour * (1 - heavy)) + (gone <= tread + 4 && gone > 3 ? heavy : 0)
  const angle = Math.cos((Math.PI * gone) / half) * (foot ? 1 : -1)
  const wide = 0.5 + 0.55 * vigour
  const pose = {
    crownAt: [0, late - down],
    chest: [0, 0],
    arms: [swung([12, 24], 0.2 - wide * angle, true), swung([9, 24], 0.2 + wide * angle)],
    legs: [limb(1, 11), limb(0, 8)],
    hem: R(vigour + (gone > tread ? 1 : 0)),
  }
  const lean = shifted(pose, 0, down)
  lean.crownAt = [-R(1 + vigour), lean.crownAt[1]]
  return lean
}

/**
 * Out of a run she stops: one foot is set `ahead` cells before her and holds. Her body leans back over it and
 * comes after, `u` from 0 to 1.
 */
export const braking = (ahead, u = 0) => ({
  crownAt: [u < 0.6 ? 2 : 0, u < 0.6 ? 1 : 2],
  chest: [1, 1],
  hem: -1,
  arms: [swung([13, 25], -0.9, true), swung([9, 25], 1.2)],
  legs: [leg([12, 30], [15, 31], [14, 33]), leg([9, 30], [R(8 - ahead / 2), 31], [9 - ahead, 33])],
})

/** Round to the other side, through one drawing from the front. */
export const turning = {
  face: 'front',
  crownAt: [0, 1],
  chest: [0, 1],
  arms: [arm([13, 25], [18, 28], 'palm', true), arm([7, 25], [2, 28])],
  legs: [leg([11, 30], [13, 31], [13, 33]), leg([8, 30], [6, 31], [7, 33])],
}

/**
 * A wall stops her: her hand is on it, and she looks how high it is. `hit` runs from 1 to 0 after she ran into
 * it, `push` is a foot that tries once more.
 */
export const against = ({ hit = 0, face = 'ahead', push = 0 }) => ({
  crownAt: [hit > 0.5 ? 2 : 4, hit > 0.3 ? 2 : 1],
  chest: [3, 1],
  face: hit > 0.4 ? 'shut' : face,
  arms: [arm([14, 25], [15 + R(3 * hit), 29], 'palm', true), arm([10, 25], [5, 23])],
  legs: [
    leg([14, 30], [17, 31], [18 - push, 33], push ? 'toe' : 'flat'),
    leg([11, 30], [8, 31], [9, 33]),
  ],
})

/** Behind something heavy that gives way: her hands lie on it `ahead` cells before her, and her feet walk on. */
export function shoving(stride, ahead = 7) {
  const lean = shifted({ ...stride, crownAt: [0, 0], chest: [0, 0] }, 1, 1)
  const x = 12 - ahead
  return {
    ...lean,
    crownAt: [2, 1 + (stride.crownAt[1] > 0 ? 1 : 0)],
    face: 'ahead',
    arms: [arm([13, 25], [x + 2, 28], 'palm', true), arm([10, 25], [x, 24])],
  }
}

/** Dragging along what is tied behind her: she leans away from it, with both hands on its end before her chest. */
export const hauling = (stride) => ({
  ...shifted({ ...stride, crownAt: [0, 0], chest: [0, 0] }, -1, 1),
  crownAt: [-3, 2],
  face: 'ahead',
  arms: [arm([12, 25], [15, 22], 'palm'), arm([8, 25], [12, 22])],
})

/** A slow walk by the way she has gone, in cells: through a door, or with `grade` up a stair or down it. */
export function pacing(way, grade = 0) {
  // One foot is always down.
  const half = tread
  const at = Math.floor(way)
  const gone = ((at % half) + half) % half
  const foot = Math.abs(Math.floor(at / half)) % 2
  const rise = [0, 0]
  if (gone <= tread) rise[foot] = clamp(R(grade * (tread / 2 - gone)), -4, 4)
  return striding({ foot, gone, half, vigour: 0, rise })
}
