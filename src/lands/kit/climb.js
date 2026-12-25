import { clamp } from '@hermretro/hermatic-engine/core/math'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { wayOf } from './keys.js'
import { crouch, fits, footingAt, shiftX, shiftY } from './body.js'
import { sense } from './sense.js'
import { size, leftOf, colOf } from './tiles.js'

const climbing = 155
// How far from the middle of a hanging rope she can still take hold of it.
const grasp = 8
// How far above her feet her hands and the middle of her body are.
const palms = 26
const chest = 18

/**
 * The rope, vine or ladder at a place: `{ x, thing, top, bottom }`, or null. `thing` is null for one that
 * is drawn into the map. A kind hangs one up with `rope(it, w) => [x, top, bottom] | null`.
 */
export function ropeAt(w, x, y, old = false) {
  if (w.plane.rope(x, y, old)) return { x: leftOf(colOf(x)) + size / 2, thing: null, top: 0, bottom: 0 }
  for (const it of w.ropes) {
    if (it.gone || !w.here(it)) continue
    const rope = it.kind.rope(it, w)
    if (!rope || Math.abs(x - rope[0]) > grasp || y < rope[1] || y >= rope[2]) continue
    return { x: rope[0], thing: it, top: rope[1], bottom: rope[2] }
  }
  return null
}

const holdOf = ({ x, thing, top, bottom }) => ({ kind: 'rope', travel: 0, thing, x, top, bottom })

// Whatever a rope hangs from may take it along. Growing or being pulled in does not move her.
function carried(w, h) {
  const { hold } = h
  const { thing } = hold
  if (!thing) return true
  const rope = thing.gone || !w.here(thing) ? null : thing.kind.rope(thing, w)
  if (!rope) return false
  const [x, top, bottom] = rope
  const down = top - hold.top
  // On a rope boards and boughs let her pass.
  h.dropping = 0.05
  if (Math.abs(down - (bottom - hold.bottom)) < 0.01 && down) shiftY(w, h, down)
  if (x !== hold.x) shiftX(w, h, x - hold.x)
  Object.assign(hold, { x, top, bottom })
  return Math.abs(h.x - x) <= grasp
}

// A rope may go on where another ends, in the next land too. What her hands have reached knows that she hangs on it.
function handOver(w, h) {
  const { hold } = h
  const y = h.y - sense(h) * palms
  const x = Math.round(h.x)
  if (hold.thing ? y >= hold.top && y < hold.bottom : w.plane.rope(x, y, h.old)) return
  const rope = ropeAt(w, x, y, h.old)
  if (rope) Object.assign(hold, rope)
}

/** Both hands busy until she jumps or steps off its end. */
export function hang(w, h, input, dt) {
  const s = sense(h)
  const ropeBy = (up) => ropeAt(w, Math.round(h.x), h.y - s * up, h.old)
  const letGo = () => {
    h.hold = null
    h.grip = 0.22
  }
  // One that is drawn into the map may be gone when the page turns.
  const hands = h.hold.thing ? [palms, 1] : [palms, chest, 1, -2]
  if (!carried(w, h) || !hands.some(ropeBy)) return letGo()
  handOver(w, h)
  h.vx = 0
  h.x += clamp(h.hold.x - h.x, -3, 3)
  if (input.jump) {
    const direction = wayOf(input)
    h.vy = -s * (input.down ? 0 : defaultMovement.jumpSpeed * 0.9)
    h.vx = direction * 150
    if (direction) h.dir = direction
    return letGo()
  }
  const way = Number(!!(input.down || input.drop)) - Number(!!(input.up || input.upTap))
  h.vy = 0
  if (!way) return
  const x = Math.round(h.x)
  if (way < 0 && !ropeBy(palms + 2) && !ropeBy(1)) return stepOff(w, h, x, 3)
  if (way > 0 && !ropeBy(palms - 2) && !ropeBy(-2)) return
  h.vy = way * s * climbing
  h.dropping = way > 0 ? 0.05 : 0
  const before = h.y
  shiftY(w, h, h.vy * dt)
  h.hold.travel += way * climbing * dt
  // Under a low roof her head stops her just below the top: the rest of the way she goes on her knees.
  if (way > 0 || !ropeBy(12)) stepOff(w, h, x, way < 0 && h.y === before ? 3 : 0)
}

// Off the bottom onto the ground, or over the top onto whatever is there.
function stepOff(w, h, x, reach) {
  const s = sense(h)
  for (let n = 0; n <= reach; n++) {
    const y = Math.round(h.y) - s * n
    const support = footingAt(w, h, x, y)
    if (!support) continue
    if (!fits(w, h, x, y)) {
      if (!n || !fits(w, h, x, y, crouch)) continue
      h.low = true
    }
    h.y = y
    h.hold = null
    h.ground = support
    h.vy = 0
    return
  }
}

/** Takes hold of a rope: with Up, with Down in the air, and with Down where one begins under her feet. */
export function grab(w, h, input) {
  if (h.grip > 0 || h.carry || h.low) return false
  const s = sense(h)
  const up = input.up || input.upTap
  const below = !up && !!h.ground
  if (below ? !input.drop : !up && !input.down && !input.drop) return false
  const rope = ropeAt(w, Math.round(h.x), h.y + (below ? s * 4 : -s * chest), h.old)
  if (!rope) return false
  h.hold = holdOf(rope)
  h.ground = null
  h.vx = h.vy = h.buffer = 0
  if (below) {
    h.dropping = 0.2
    h.y += s * 2
  }
  return true
}
