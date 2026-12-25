import { clamp } from '@hermretro/hermatic-engine/core/math'

// What comes after her: her hair, her skirt and whatever sits on her head follow a moment later and swing a
// little too far. Painting only.

const R = Math.round
const spring = (stiff, soft) => {
  let at = 0
  let speed = 0
  return {
    pull(goal, dt) {
      for (let i = 0; i < 2; i++) {
        speed += ((goal - at) * stiff - speed * soft) * (dt / 2)
        at += (speed * dt) / 2
      }
      return at
    },
    knock: (by) => void (speed += by),
    clear: () => void (at = speed = 0),
    get at() {
      return at
    },
  }
}

export function springs() {
  const back = spring(260, 17)
  const lift = spring(300, 17)
  const hem = spring(420, 20)
  const side = spring(380, 19)
  const hop = spring(520, 26)
  const all = [back, lift, hem, side, hop]
  let vx = 0
  let vy = 0
  return {
    clear() {
      for (const one of all) one.clear()
      vx = vy = 0
    },
    /** `dir` where she looks, `s` which way is down for her, `weight` of what is on her head. */
    step(h, s, weight, dt) {
      const t = Math.min(dt, 1 / 30)
      const ahead = h.vx * h.dir
      back.pull(clamp(ahead / 75, -3, 3), t)
      hem.pull(clamp(ahead / 130, -2, 2), t)
      lift.pull(h.ground ? 0 : clamp((h.vy * s) / 105, -1, 4), t)
      // A sudden start leaves the load behind, a sudden stop sends it on. What is heavy moves less.
      const loose = 1 / Math.max(0.7, weight)
      side.knock(clamp((h.vx - vx) * -h.dir, -200, 200) * -0.42 * loose)
      side.pull(0, t)
      // It comes down a moment after she does.
      hop.knock(clamp(h.vy * s - vy, -420, 0) * 0.17 * loose)
      hop.pull(0, t)
      vx = h.vx
      vy = h.vy * s
    },
    get sway() {
      return clamp(R(back.at), -3, 4)
    },
    get rise() {
      return clamp(R(lift.at), -1, 5)
    },
    get hem() {
      return clamp(R(hem.at), -2, 2)
    },
    /** How far the load is from where it sits, in her cells: back from her face, and up. */
    get load() {
      return [clamp(R(side.at), -3, 3), Math.min(0, clamp(R(hop.at), -3, 0))]
    },
    /** How far its front hangs down. */
    get tilt() {
      return -clamp(R(side.at * 0.8), -2, 2)
    },
  }
}
