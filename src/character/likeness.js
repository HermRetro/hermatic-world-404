import { pacing, strideAt, striding, vigourAt } from './gait.js'
import { holding as handed } from './holding.js'
import { aloft } from './leaps.js'
import { arm as limb } from './limbs.js'
import { stand } from './stances.js'

// What lands ask for when they draw somebody who looks like her: a shadow behind paper, a visitor on a hill. They
// name what she does and need not know how she is put together.

const flying = { up: -0.7, top: 0, fall: 0.7 }
const speed = 196
const half = strideAt(speed)

/** An arm by shoulder, elbow and hand. Hers has no elbow and is short, so it only points where the hand would be. */
export const arm = (shoulder, elbow, wrist, hand = 'fist', behind = false) =>
  limb(shoulder, wrist, hand, behind)

/** Standing with a `stick`, an `umbrella`, the handheld (`look`) or a paper (`read`) in her hands. */
export const holding = (hold, breath = 0) => handed(hold, stand(breath))

/** A slow walk, once around for `u` from 0 to 1. */
export const walking = (hold, u) => handed(hold, pacing(u * 48))

/** In the air (`up`, `top`, `fall`), or a run in eight drawings. */
export function moving(hold, kind, n = 0) {
  if (kind !== 'run') return handed(hold, aloft(flying[kind] ?? 0))
  const pose = striding({
    foot: n < 4 ? 0 : 1,
    gone: Math.floor(((n % 4) / 4) * half),
    half,
    vigour: vigourAt(speed),
  })
  return handed(hold, pose)
}
