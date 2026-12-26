import { against, skidding } from '../../../character/gait.js'
import { balancing, landed } from '../../../character/leaps.js'
import { shifted } from '../../../character/limbs.js'
import { landing, leaping, running } from '../../../character/movement.js'
import { sense } from '../sense.js'
import { fast, onIce, steps } from './steps.js'

// Which drawing her feet ask for: standing, running, at a wall, off the ground and down again. Everything here
// comes after the rules: she has moved already when it is drawn, and never waits.

const R = Math.round
// Falling, her drawings change so often in a second.
const flutter = 8

export function feet() {
  const way = steps()
  let clock = 0
  let was = { ground: true, dir: 0, vx: 0, against: false }
  let wall = { at: 0, hard: false }
  let moving = false
  let slipping = false

  return {
    clear(h) {
      was = { ground: !!h.ground, dir: h.dir, vx: h.vx, against: false }
      moving = false
    },
    /** Notices what has changed since the last picture. */
    watch(h, dt) {
      clock += dt
      const ground = !!h.ground
      const step = way.watch(h, was, dt)
      slipping = step.slipping
      moving = step.moving
      const stuck = ground && Math.abs(h.vx) <= 1 && h.against === h.dir
      if (stuck && !was.against) wall = { at: clock, hard: Math.abs(was.vx) > fast }
      was = { ground, dir: h.dir, vx: h.vx, against: stuck }
    },
    /** The pose, or null where she only stands. */
    pose(w, h, still) {
      if (!h.ground)
        return { name: 'air', pose: leaping(h.vy * sense(h), still ? 0 : Math.floor(clock * flutter)) }
      if (slipping && onIce(w, h)) return { name: 'slip', pose: slithering(h, still) }
      if (h.against === h.dir && Math.abs(h.vx) <= 1) return { name: 'wall', pose: leaning(still) }
      if (moving) return { name: 'run', pose: running(way.stride) }
      return h.landing > 0.001 ? { name: 'down', pose: landing } : null
    },
  }

  // Ice under her: her feet stay where they are on it and her arms look for something to hold on to.
  function slithering(h, still) {
    const sway = still ? 0 : R(Math.sin(clock * 9))
    if (h.vx * h.dir < 0) return shifted(skidding, sway > 0 ? 1 : 0)
    const pose = landed(balancing(4 + sway), 2)
    return { ...pose, crownAt: [pose.crownAt[0] + sway, pose.crownAt[1]] }
  }

  // She looks up, down again, and tries it once more with her foot.
  function leaning(still) {
    const since = clock - wall.at
    const hit = still || !wall.hard ? 0 : 1 - since / 0.2
    const up = since > 0.45 && since % 3 < 1.6
    const push = !still && since > 0.6 && since % 1.5 < 0.18 ? 2 : 0
    const pose = against({ hit, face: up ? 'up' : 'ahead', push })
    return push ? shifted(pose, -1, 1) : pose
  }
}
