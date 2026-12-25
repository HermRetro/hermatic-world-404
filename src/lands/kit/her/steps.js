import { strideAt, tread, vigourAt } from '../../../character/gait.js'

// Her feet on the ground. They count the pixels she really covers on whatever carries her. From one footfall to
// the next the length of a step does not change, so a foot that is down never slides.

export const fast = 120
export const onIce = (w, h) => w?.grip?.(h) < 0.6
const R = Math.round
// Where she stands, one foot is halfway through.
const middle = tread / 2
// So far above or below her the ground under one foot is looked for.
const reach = 4

export function steps() {
  let running = 0
  let slipping = 0
  let foot = 0
  let gone = middle
  let half = strideAt(0)
  let vigour = 0
  let x = null
  let aside = 0

  // How much higher the ground is under a foot than under her.
  function under(w, h, back) {
    if (!w || h.turned || !h.ground || h.ground.kind?.floor) return 0
    const [u, v] = [R(h.x) - h.dir * back, R(h.y)]
    const solid = (y) => w.plane.filled(u, y, y + 1, h.old)
    for (let d = 0; d <= reach; d++) {
      if (solid(v + d) && !solid(v + d - 1)) return -d
      if (d && solid(v - d) && !solid(v - d - 1)) return d
    }
    return 0
  }

  return {
    /** Where the next foot lands, or the one she puts out to stop after a run. */
    watch(h, was, dt, still) {
      const speed = Math.abs(h.vx)
      const straight = h.dir === was.dir
      const stops = h.ground && was.ground && !h.against && straight && !(h.swimming || h.low)
      const slowed = stops && Math.abs(was.vx) > fast && speed < fast
      const brake = slowed && running > 0.3
      const slips = h.ground && speed > 20 && (speed < Math.abs(was.vx) - 0.1 || h.vx * h.dir < 0)
      slipping = slips ? slipping + dt : 0
      running = speed > fast && straight ? running + dt : 0
      const turned = h.ground && !straight && was.dir
      if (turned) this.rest(h)
      const moving = !!h.ground && speed > 1
      const planted = moving && this.go(h, dt, still)
      if (!moving && was.ground && Math.abs(was.vx) > 1) this.rest(h)
      return { slowed, brake, slipping: slipping > 0.05, turned, moving, planted }
    },
    /** She stands: the next step begins with the other foot. */
    rest(h) {
      foot = 1 - foot
      gone = middle
      half = strideAt(0)
      vigour = 0
      x = h.x
      aside = 0
    },
    /** One picture further on her way. */
    go(h, dt, still) {
      x ??= h.x
      const before = R(x - aside)
      const carried = h.x - x - h.vx * dt
      if (Math.abs(carried) > 0.6) aside += carried
      x = h.x
      gone += Math.min(24, Math.abs(R(x - aside) - before))
      const planted = gone >= half
      while (gone >= half) {
        gone -= half
        foot = 1 - foot
        half = strideAt(Math.abs(h.vx))
        vigour = still ? 0 : vigourAt(Math.abs(h.vx))
      }
      return planted
    },
    /** What `striding` wants to know. */
    now(w, h) {
      const down = under(w, h, gone - middle)
      const rise = [0, 0]
      rise[foot] = gone <= tread ? down : 0
      return { foot, gone, half, vigour, rise }
    },
  }
}
