import { clamp } from '@hermretro/hermatic-engine/core/math'
import { against, braking, striding, turning } from '../../../character/gait.js'
import { aloft, balancing, landed, pushing } from '../../../character/leaps.js'
import { shifted } from '../../../character/limbs.js'
import { sense } from '../sense.js'
import { steps } from './steps.js'

// Which drawing her feet ask for: standing, on her way, turning, stopping, at a wall, off the ground and down
// again. Everything here comes after the rules: she has moved already when it is drawn, and never waits.

const R = Math.round
const rising = 370
const falling = 430
// Up to here a jump still shows her pushing off the ground.
const leaving = 16
const turn = 0.066
const brake = 0.13
const fast = 120
// On ground with less hold than this her feet slip.
const slick = 0.6
// So long she has to have run before she needs a foot to stop.
const run = 0.3

export function feet() {
  const way = steps()
  let clock = 0
  let was = { ground: true, dir: 0, vx: 0, vy: 0, y: 0, against: false }
  let leapt = null
  let down = { at: -1, dip: 0, time: 1 }
  let turned = -1
  let stopped = { at: -1, x: 0 }
  let wall = { at: 0, hard: false }
  let moving = false
  let running = 0
  let slipping = 0

  // How far her knees still give after she has come down.
  function dipNow(still) {
    const u = (clock - down.at) / down.time
    if (still || down.at < 0 || u >= 1) return 0
    return R(down.dip * (u < 0.3 ? 1 : 1 - ((u - 0.3) / 0.7) ** 1.5))
  }

  return {
    clear(h) {
      was = { ground: !!h.ground, dir: h.dir, vx: h.vx, vy: h.vy, y: h.y, against: false }
      leapt = null
      down.at = turned = stopped.at = -1
      moving = false
    },
    /** Her knees give for another reason than a jump. */
    dip(cells, time) {
      down = { at: clock, dip: cells, time }
    },
    /** Notices what has changed since the last picture. */
    watch(h, dt, still) {
      clock += dt
      const s = sense(h)
      const ground = !!h.ground
      const speed = Math.abs(h.vx)
      if (ground && !was.ground && !h.swimming) {
        const hard = h.impact ?? Math.abs(was.vy)
        const dip = clamp((hard - 190) / 45, hard > 60 ? 1 : 0, 6)
        down = { at: clock, dip, time: 0.1 + dip * 0.036 }
      }
      // Jumping again as she comes down she is on the ground between two pictures only.
      const again = was.vy * s > 0 && h.vy * s < -250
      if (!ground && (was.ground || again))
        leapt = h.vy * s < -150 ? { y: was.ground ? was.y : h.y + 4 * s } : null
      if (ground && h.dir !== was.dir && was.dir) {
        turned = clock
        way.rest(h)
      }
      const stops = ground && was.ground && !h.against && h.dir === was.dir && !(h.swimming || h.low)
      if (stops && Math.abs(was.vx) > fast && speed < fast) {
        if (running > run) stopped = { at: clock, x: R(h.x) + h.dir * 10 }
        else down = { at: clock, dip: 1, time: 0.12 }
      }
      // She slides on although she has let go or wants the other way.
      const slips = ground && speed > 20 && (speed < Math.abs(was.vx) - 0.1 || h.vx * h.dir < 0)
      slipping = slips ? slipping + dt : 0
      running = speed > fast && h.dir === was.dir ? running + dt : 0
      if (speed > fast) stopped.at = -1
      const stuck = ground && speed <= 1 && h.against === h.dir
      if (stuck && !was.against) wall = { at: clock, hard: Math.abs(was.vx) > fast }
      const goes = ground && speed > 1
      if (goes) way.go(h, dt, still)
      else if (moving) way.rest(h)
      moving = goes
      was = { ground, dir: h.dir, vx: h.vx, vy: h.vy, y: h.y, against: stuck }
    },
    /** The pose, or null where she only stands. */
    pose(w, h, { still, heavy }) {
      const dip = dipNow(still)
      if (!h.ground) {
        const s = sense(h)
        const v = h.vy * s
        const risen = leapt ? (leapt.y - h.y) * s : Infinity
        if (v < 0 && risen < leaving && !still) return { name: 'push', pose: pushing(R(risen)) }
        const beat = still ? 1 : 6
        return { name: 'air', pose: aloft(R((v / (v < 0 ? rising : falling)) * beat) / beat) }
      }
      if (slipping > 0.05 && w && w.grip(h) < slick) return { name: 'slip', pose: slithering(h, still) }
      if (!still && turned >= 0 && clock - turned < turn) return { name: 'turn', pose: turning }
      if (h.against === h.dir && Math.abs(h.vx) <= 1) return { name: 'wall', pose: leaning(still) }
      if (!still && stopped.at >= 0 && clock - stopped.at < brake) {
        const ahead = clamp((stopped.x - R(h.x)) * h.dir, 2, 10)
        return {
          name: 'brake',
          pose: landed(braking(ahead, (clock - stopped.at) / brake), Math.min(dip, 3)),
        }
      }
      if (moving) {
        const now = way.now(w, h)
        const pose = striding({ ...now, heavy: still ? 0 : heavy })
        return { name: 'run', pose: landed(pose, Math.min(dip, 3)) }
      }
      return dip ? { name: 'down', pose: landed(balancing(dip), dip) } : null
    },
  }

  // Ice under her: her feet stay where they are on it and her arms look for something to hold on to.
  function slithering(h, still) {
    const sway = still ? 0 : R(Math.sin(clock * 9))
    if (h.vx * h.dir < 0) return shifted(braking(5, 0.4), sway > 0 ? 1 : 0)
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
