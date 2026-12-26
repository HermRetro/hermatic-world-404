import { pacing } from './gait.js'
import { holding as handed } from './holding.js'
import { arm as limb } from './limbs.js'
import { leaping, running } from './movement.js'
import { stand } from './stances.js'

// What lands ask for when they draw somebody who looks like her: a shadow behind paper, a visitor on a hill. They
// name what she does and need not know how she is put together.

const flying = { up: leaping(-1000), top: leaping(0), fall: leaping(1000) }

/** An arm by shoulder, elbow and hand. Hers has no elbow and is short, so it only points where the hand would be. */
export const arm = (shoulder, elbow, wrist, hand = 'fist', behind = false) =>
  limb(shoulder, wrist, hand, behind)

/** Standing with a `stick`, an `umbrella`, the handheld (`look`) or a paper (`read`) in her hands. */
export const holding = (hold, breath = 0) => handed(hold, stand(breath))

/** A slow walk, once around for `u` from 0 to 1. */
export const walking = (hold, u) => handed(hold, pacing(u * 48))

/** In the air (`up`, `top`, `fall`), or a `run` in eight drawings. */
export const moving = (hold, kind, n = 0) => handed(hold, kind === 'run' ? running(n) : flying[kind])
